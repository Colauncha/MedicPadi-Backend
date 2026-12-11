import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * Body for POST /api/admin/accounts. The role is not accepted from the
 * client: the endpoint always creates an `admin` account.
 */
export class CreateAdminAccountDto {
  @ApiProperty()
  @IsEmail()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(50)
  email!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(100)
  password!: string;

  @ApiPropertyOptional({ example: 'Ada Obi' })
  @IsString()
  @IsOptional()
  fullName?: string;
}
