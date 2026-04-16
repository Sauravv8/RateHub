import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import { User, UserRole } from './entities/user.entity';
import { Store } from './entities/store.entity';
import { Rating } from './entities/rating.entity';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'storerater',
  password: process.env.DB_PASSWORD || 'storerater_pass',
  database: process.env.DB_NAME || 'storerater',
  entities: [User, Store, Rating],
  synchronize: true,
});

async function seed() {
  await AppDataSource.initialize();
  console.log('🌱 Seeding database...');

  const userRepo = AppDataSource.getRepository(User);
  const storeRepo = AppDataSource.getRepository(Store);
  const ratingRepo = AppDataSource.getRepository(Rating);

  // Clear existing data (ratings first due to FK)
  try {
    await AppDataSource.query('TRUNCATE TABLE rating CASCADE;');
    await AppDataSource.query('TRUNCATE TABLE store CASCADE;');
    await AppDataSource.query('TRUNCATE TABLE "user" CASCADE;');
  } catch (err) {
    // Ignore errors if tables don't exist yet
  }

  // ── Users ──────────────────────────────────────────────────────────────
  const hash = (pw: string) => bcrypt.hash(pw, 10);

  const admin = userRepo.create({
    name: 'StoreRater Platform Administrator',
    email: 'admin@storeRater.com',
    password: await hash('Admin@123'),
    address: '123 Admin Street, Tech City, TC 10001',
    role: UserRole.ADMIN,
  });

  const owner = userRepo.create({
    name: 'Mega Store Electronics Hub Owner',
    email: 'owner@store.com',
    password: await hash('Owner@123'),
    address: '456 Market Avenue, Commerce City, CC 20002',
    role: UserRole.STORE_OWNER,
  });

  const user1 = userRepo.create({
    name: 'Regular Platform User One Test',
    email: 'user1@test.com',
    password: await hash('User@1234'),
    address: '789 Residential Lane, Home Town, HT 30003',
    role: UserRole.NORMAL_USER,
  });

  const user2 = userRepo.create({
    name: 'Regular Platform User Two Test',
    email: 'user2@test.com',
    password: await hash('User@1234'),
    address: '321 Suburb Road, Quiet Village, QV 40004',
    role: UserRole.NORMAL_USER,
  });

  await userRepo.save([admin, owner, user1, user2]);
  console.log('✅ Users seeded');

  // ── Stores ─────────────────────────────────────────────────────────────
  const store1 = storeRepo.create({
    name: 'Mega Store Electronics Hub',
    email: 'contact@megastore.com',
    address: '456 Market Avenue, Commerce City, CC 20002',
    ownerId: owner.id,
  });

  const store2 = storeRepo.create({
    name: 'Fresh Groceries Daily Market',
    email: 'hello@freshgroceries.com',
    address: '789 Green Street, Fresh Valley, FV 50005',
  });

  await storeRepo.save([store1, store2]);
  console.log('✅ Stores seeded');

  // ── Ratings ────────────────────────────────────────────────────────────
  const ratings = [
    ratingRepo.create({ userId: user1.id, storeId: store1.id, value: 4 }),
    ratingRepo.create({ userId: user2.id, storeId: store1.id, value: 5 }),
    ratingRepo.create({ userId: user1.id, storeId: store2.id, value: 3 }),
    ratingRepo.create({ userId: user2.id, storeId: store2.id, value: 4 }),
  ];

  await ratingRepo.save(ratings);
  console.log('✅ Ratings seeded');

  await AppDataSource.destroy();
  console.log('\n🎉 Seed complete!');
  console.log('───────────────────────────────────────');
  console.log('Admin:       admin@storeRater.com / Admin@123');
  console.log('Store Owner: owner@store.com     / Owner@123');
  console.log('User 1:      user1@test.com      / User@1234');
  console.log('User 2:      user2@test.com      / User@1234');
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
