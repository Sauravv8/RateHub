import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../entities/user.entity';
import { Store } from '../entities/store.entity';
import { Rating } from '../entities/rating.entity';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AdminCreateUserDto, AdminUpdateUserDto } from './dto/create-user.dto';
import { AdminCreateStoreDto, AdminUpdateStoreDto } from './dto/create-store.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Store) private readonly storeRepo: Repository<Store>,
    @InjectRepository(Rating) private readonly ratingRepo: Repository<Rating>,
  ) {}

  // ─── Dashboard ───────────────────────────────────────────────────────────
  async getDashboard() {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      this.userRepo.count(),
      this.storeRepo.count(),
      this.ratingRepo.count(),
    ]);
    return { data: { totalUsers, totalStores, totalRatings }, message: 'Dashboard stats' };
  }

  // ─── Users ───────────────────────────────────────────────────────────────
  async getUsers(pagination: PaginationDto) {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'DESC', search } = pagination;

    const allowedSort = ['name', 'email', 'address', 'role', 'createdAt'];
    const orderField = allowedSort.includes(sortBy) ? sortBy : 'createdAt';

    const qb = this.userRepo.createQueryBuilder('user');

    if (search) {
      qb.where(
        'user.name ILIKE :s OR user.email ILIKE :s OR user.address ILIKE :s',
        { s: `%${search}%` },
      );
    }

    qb.orderBy(`user.${orderField}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    const safe = items.map(({ password, ...u }) => u);
    return {
      data: { items: safe, total, page, limit, totalPages: Math.ceil(total / limit) },
      message: 'Users fetched',
    };
  }

  async createUser(dto: AdminCreateUserDto) {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already in use');

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({ ...dto, password: hashed });
    await this.userRepo.save(user);
    const { password, ...result } = user;
    return { data: result, message: 'User created' };
  }

  async getUserDetail(id: string) {
    const user = await this.userRepo.findOne({ where: { id }, relations: ['stores'] });
    if (!user) throw new NotFoundException('User not found');

    const { password, ...userData } = user;
    let storeAvgRating: number | null = null;

    if (user.role === UserRole.STORE_OWNER && user.stores?.length) {
      const storeId = user.stores[0].id;
      const result = await this.ratingRepo
        .createQueryBuilder('r')
        .select('AVG(r.value)', 'avg')
        .where('r."storeId" = :storeId', { storeId })
        .getRawOne();
      storeAvgRating = result?.avg ? parseFloat(result.avg) : 0;
    }

    return {
      data: { ...userData, storeAvgRating },
      message: 'User detail fetched',
    };
  }

  async updateUser(id: string, dto: AdminUpdateUserDto) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    Object.assign(user, dto);
    await this.userRepo.save(user);
    const { password, ...result } = user;
    return { data: result, message: 'User updated' };
  }

  async deleteUser(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.userRepo.softDelete(id);
    return { data: null, message: 'User deactivated' };
  }

  // ─── Stores ──────────────────────────────────────────────────────────────
  async getStores(pagination: PaginationDto) {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'DESC', search } = pagination;

    const allowedSort = ['name', 'email', 'address', 'createdAt'];
    const orderField = allowedSort.includes(sortBy) ? sortBy : 'createdAt';

    const qb = this.storeRepo
      .createQueryBuilder('store')
      .leftJoinAndSelect('store.owner', 'owner')
      .leftJoin(
        (sub) =>
          sub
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
        'store.name ILIKE :s OR store.email ILIKE :s OR store.address ILIKE :s',
        { s: `%${search}%` },
      );
    }

    qb.orderBy(`store.${orderField}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [rawAndEntities, total] = await Promise.all([
      qb.getRawAndEntities(),
      qb.getCount(),
    ]);

    const items = rawAndEntities.entities.map((store, i) => {
      const raw = rawAndEntities.raw[i];
      return {
        ...store,
        avgRating: parseFloat(raw?.avgRating ?? '0') || 0,
        ratingCount: parseInt(raw?.ratingCount ?? '0', 10) || 0,
      };
    });

    return {
      data: { items, total, page, limit, totalPages: Math.ceil(total / limit) },
      message: 'Stores fetched',
    };
  }

  async createStore(dto: AdminCreateStoreDto) {
    const store = this.storeRepo.create(dto);
    await this.storeRepo.save(store);
    return { data: store, message: 'Store created' };
  }

  async getStoreDetail(id: string) {
    const store = await this.storeRepo.findOne({
      where: { id },
      relations: ['owner', 'ratings', 'ratings.user'],
    });
    if (!store) throw new NotFoundException('Store not found');

    const avgRating =
      store.ratings.length > 0
        ? store.ratings.reduce((sum, r) => sum + r.value, 0) / store.ratings.length
        : 0;

    const ratings = store.ratings.map((r) => ({
      id: r.id,
      value: r.value,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      user: r.user ? { id: r.user.id, name: r.user.name, email: r.user.email } : null,
    }));

    return {
      data: { ...store, avgRating, ratings },
      message: 'Store detail fetched',
    };
  }

  async updateStore(id: string, dto: AdminUpdateStoreDto) {
    const store = await this.storeRepo.findOne({ where: { id } });
    if (!store) throw new NotFoundException('Store not found');
    Object.assign(store, dto);
    await this.storeRepo.save(store);
    return { data: store, message: 'Store updated' };
  }

  async deleteStore(id: string) {
    const store = await this.storeRepo.findOne({ where: { id } });
    if (!store) throw new NotFoundException('Store not found');
    await this.storeRepo.softDelete(id);
    return { data: null, message: 'Store deactivated' };
  }

  // ─── Owner dashboard ─────────────────────────────────────────────────────
  async getOwnerDashboard(ownerId: string) {
    const store = await this.storeRepo.findOne({ where: { ownerId } });

    if (!store) {
      return { data: { store: null, ratings: [], avgRating: 0 }, message: 'No store assigned' };
    }

    const ratings = await this.ratingRepo.find({
      where: { storeId: store.id },
      relations: ['user'],
      order: { updatedAt: 'DESC' },
    });

    const avgRating = ratings.length
      ? ratings.reduce((s, r) => s + r.value, 0) / ratings.length
      : 0;

    const ratingList = ratings.map((r) => ({
      id: r.id,
      value: r.value,
      updatedAt: r.updatedAt,
      raterName: r.user?.name ?? 'Unknown',
      raterEmail: r.user?.email ?? '',
    }));

    return {
      data: { store, ratings: ratingList, avgRating },
      message: 'Owner dashboard fetched',
    };
  }
}
