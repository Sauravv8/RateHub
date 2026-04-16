import { Controller, Get, Post, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { StoresService } from './stores.service';
import { RateStoreDto } from './dto/rate-store.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../entities/user.entity';

@ApiTags('Stores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('stores')
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Get()
  findAll(@Query() pagination: PaginationDto, @Request() req) {
    return this.storesService.findAll(pagination, req.user.id);
  }

  @Roles(UserRole.NORMAL_USER)
  @Post(':id/rate')
  rate(@Param('id') storeId: string, @Request() req, @Body() dto: RateStoreDto) {
    return this.storesService.rateStore(storeId, req.user.id, req.user.role, dto);
  }
}
