import { IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChangePasswordDto {
  @ApiProperty()
  @IsString()
  currentPassword: string;

  @ApiProperty({ description: 'Min 8, Max 16 chars, 1 uppercase, 1 special char' })
  @IsString()
  @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/, {
    message: 'New password must be 8-16 chars, include at least one uppercase letter and one special character (!@#$%^&*)',
  })
  newPassword: string;
}
