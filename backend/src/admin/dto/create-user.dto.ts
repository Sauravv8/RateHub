import {
  IsEmail,
  IsEnum,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  IsOptional,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../entities/user.entity';

export class AdminCreateUserDto {
  @ApiProperty({ minLength: 5, maxLength: 60 })
  @IsString()
  @MinLength(5, { message: 'Name must be at least 5 characters' })
  @MaxLength(60, { message: 'Name must be at most 60 characters' })
  name: string;

  @ApiProperty()
  @IsEmail({}, { message: 'Invalid email address' })
  email: string;

  @ApiPropertyOptional({ maxLength: 400 })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  address?: string;

  @ApiProperty()
  @IsString()
  @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/, {
    message:
      'Password must be 8-16 chars, include at least one uppercase letter and one special character (!@#$%^&*)',
  })
  password: string;

  @ApiProperty({ enum: UserRole })
  @IsEnum(UserRole)
  role: UserRole;
}

export class AdminUpdateUserDto {
  @ApiPropertyOptional({ minLength: 5, maxLength: 60 })
  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(60)
  name?: string;

  @ApiPropertyOptional({ maxLength: 400 })
  @IsOptional()
  @IsString()
  @MaxLength(400)
  address?: string;

  @ApiPropertyOptional({ enum: UserRole })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
