import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { AdminCreateUserDto, AdminUpdateUserDto } from './dto/create-user.dto';
import { AdminCreateStoreDto, AdminUpdateStoreDto } from './dto/create-store.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../entities/user.entity';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ─── Dashboard ───────────────────────────────────────────────────────────
  @Roles(UserRole.ADMIN)
  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  // ─── Owner Dashboard ──────────────────────────────────────────────────────
  @Roles(UserRole.STORE_OWNER)
  @Get('owner/dashboard')
  getOwnerDashboard(@Request() req) {
    return this.adminService.getOwnerDashboard(req.user.id);
  }

  // ─── Users ───────────────────────────────────────────────────────────────
  @Roles(UserRole.ADMIN)
  @Get('users')
  getUsers(@Query() pagination: PaginationDto) {
    return this.adminService.getUsers(pagination);
  }

  @Roles(UserRole.ADMIN)
  @Post('users')
  createUser(@Body() dto: AdminCreateUserDto) {
    return this.adminService.createUser(dto);
  }

  @Roles(UserRole.ADMIN)
  @Get('users/:id')
  getUserDetail(@Param('id') id: string) {
    return this.adminService.getUserDetail(id);
  }

  @Roles(UserRole.ADMIN)
  @Patch('users/:id')
  updateUser(@Param('id') id: string, @Body() dto: AdminUpdateUserDto) {
    return this.adminService.updateUser(id, dto);
  }

  @Roles(UserRole.ADMIN)
  @Delete('users/:id')
  deleteUser(@Param('id') id: string) {
    return this.adminService.deleteUser(id);
  }

  // ─── Stores ──────────────────────────────────────────────────────────────
  @Roles(UserRole.ADMIN)
  @Get('stores')
  getStores(@Query() pagination: PaginationDto) {
    return this.adminService.getStores(pagination);
  }

  @Roles(UserRole.ADMIN)
  @Post('stores')
  createStore(@Body() dto: AdminCreateStoreDto) {
    return this.adminService.createStore(dto);
  }

  @Roles(UserRole.ADMIN)
  @Get('stores/:id')
  getStoreDetail(@Param('id') id: string) {
    return this.adminService.getStoreDetail(id);
  }

  @Roles(UserRole.ADMIN)
  @Patch('stores/:id')
  updateStore(@Param('id') id: string, @Body() dto: AdminUpdateStoreDto) {
    return this.adminService.updateStore(id, dto);
  }

  @Roles(UserRole.ADMIN)
  @Delete('stores/:id')
  deleteStore(@Param('id') id: string) {
    return this.adminService.deleteStore(id);
  }
}
