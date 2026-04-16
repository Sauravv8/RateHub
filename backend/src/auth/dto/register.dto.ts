import { IsEmail, IsString, Matches, MinLength, MaxLength, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ minLength: 20, maxLength: 60 })
  @IsString()
  @MinLength(20, { message: 'Name must be at least 20 characters' })
  @MaxLength(60, { message: 'Name must be at most 60 characters' })
  name: string;

  @ApiProperty()
  @IsEmail({}, { message: 'Invalid email address' })
  email: string;

  @ApiPropertyOptional({ maxLength: 400 })
  @IsOptional()
  @IsString()
  @MaxLength(400, { message: 'Address must be at most 400 characters' })
  address?: string;

  @ApiProperty({ description: 'Min 8, Max 16 chars, 1 uppercase, 1 special char' })
  @IsString()
  @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/, {
    message: 'Password must be 8-16 chars, include at least one uppercase letter and one special character (!@#$%^&*)',
  })
  password: string;
}
