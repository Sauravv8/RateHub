import { IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class RateStoreDto {
  @ApiProperty({ minimum: 1, maximum: 5, description: 'Integer rating 1-5' })
  @Type(() => Number)
  @IsInt({ message: 'Rating value must be an integer' })
  @Min(1, { message: 'Rating must be at least 1' })
  @Max(5, { message: 'Rating must be at most 5' })
  value: number;
}
