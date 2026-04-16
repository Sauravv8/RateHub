import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from '../entities/store.entity';
import { Rating } from '../entities/rating.entity';
import { PaginationDto } from '../common/dto/pagination.dto';
import { RateStoreDto } from './dto/rate-store.dto';
import { UserRole } from '../entities/user.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store) private readonly storeRepo: Repository<Store>,
    @InjectRepository(Rating) private readonly ratingRepo: Repository<Rating>,
  ) {}

  async findAll(pagination: PaginationDto, userId?: string) {
    const { page = 1, limit = 10, sortBy = 'name', sortOrder = 'ASC', search } = pagination;

    const allowedSort = ['name', 'email', 'address', 'createdAt'];
    const orderField = allowedSort.includes(sortBy) ? sortBy : 'name';

    const qb = this.storeRepo
      .createQueryBuilder('store')
      .leftJoinAndSelect('store.owner', 'owner')
      .leftJoin(
        (qb) =>
          qb
            .select('r."storeId"', 'storeId')
            .addSelect('AVG(r.value)', 'avgRating')
            .addSelect('COUNT(r.id)', 'ratingCount')
            .from(Rating, 'r')
            .groupBy('r."storeId"'),
        'stats',
        'stats."storeId" = store.id',
      )
      .addSelect('COALESCE(stats."avgRating", 0)', 'avgRating')
      .addSelect('COALESCE(stats."ratingCount", 0)', 'ratingCount');

    if (search) {
      qb.where(
        'store.name ILIKE :search OR store.address ILIKE :search OR store.email ILIKE :search',
        { search: `%${search}%` },
      );
    }

    qb.orderBy(`store.${orderField}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [rawStores, total] = await Promise.all([
      qb.getRawAndEntities(),
      qb.getCount(),
    ]);

    // Attach user's own rating if userId provided
    let userRatings: Record<string, number> = {};
    if (userId) {
      const urs = await this.ratingRepo.find({ where: { userId } });
      userRatings = Object.fromEntries(urs.map((r) => [r.storeId, r.value]));
    }

    const data = rawStores.entities.map((store, i) => {
      const raw = rawStores.raw[i];
      return {
        ...store,
        avgRating: parseFloat(raw?.avgRating ?? '0') || 0,
        ratingCount: parseInt(raw?.ratingCount ?? '0', 10) || 0,
        myRating: userRatings[store.id] ?? null,
      };
    });

    return {
      data: { items: data, total, page, limit, totalPages: Math.ceil(total / limit) },
      message: 'Stores fetched',
    };
  }

  async rateStore(storeId: string, userId: string, userRole: UserRole, dto: RateStoreDto) {
    if (userRole !== UserRole.NORMAL_USER) {
      throw new ForbiddenException('Only normal users can rate stores');
    }

    // Upsert: update existing or insert new
    const existing = await this.ratingRepo.findOne({ where: { userId, storeId } });
    if (existing) {
      existing.value = dto.value;
      await this.ratingRepo.save(existing);
      return { data: existing, message: 'Rating updated' };
    }

    const rating = this.ratingRepo.create({ userId, storeId, value: dto.value });
    await this.ratingRepo.save(rating);
    return { data: rating, message: 'Rating submitted' };
  }
}
