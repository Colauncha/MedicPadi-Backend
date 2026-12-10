import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiExtraModels,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import {
  AuthRole,
  CreateAdminAccountDto,
  CreateAuthDto,
  UpdateAdminDto,
  UpdateDoctorDto,
  UpdateLaboratoryDto,
  UpdatePatientDto,
  UpdatePharmacyDto,
} from '@medicpadi-backend/contracts';
import { AdminAuthGuard } from '../guards/auth/auth.guard';
import { AuthService } from '../auth/auth.service';
import { AdminService } from './admin.service';

// The gateway has no global ValidationPipe, so validate at the edge.
const validate = new ValidationPipe({ whitelist: true, transform: true });

@ApiTags('Admin')
@ApiBearerAuth('access-token')
@Controller('admin')
@UseGuards(AdminAuthGuard)
@ApiExtraModels(
  UpdateAdminDto,
  UpdateDoctorDto,
  UpdatePatientDto,
  UpdatePharmacyDto,
  UpdateLaboratoryDto,
)
export class AdminController {
  constructor(
    private readonly authService: AuthService,
    private readonly adminService: AdminService,
  ) {}

  @Post('accounts')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Admin: create another admin account',
    description:
      'Creates a verified account with the `admin` role and its admin profile. Public registration cannot create admins. Requires the `admin` role.',
  })
  @ApiResponse({ status: 201, description: 'Admin account created.' })
  @ApiResponse({
    status: 400,
    description: 'Validation error or email already in use.',
  })
  @ApiResponse({ status: 401, description: 'Missing or invalid token.' })
  @ApiResponse({
    status: 403,
    description: 'Insufficient permissions — admin role required.',
  })
  async createAccount(@Body(validate) dto: CreateAdminAccountDto) {
    const createAuthDto = Object.assign(new CreateAuthDto(), {
      email: dto.email,
      password: dto.password,
      fullName: dto.fullName,
      role: AuthRole.ADMIN,
      isVerified: true,
    });
    const { passwordhash: _, ...account } =
      await this.authService.create(createAuthDto);
    return account;
  }

  @Patch('users/:userId/profile')
  @ApiOperation({
    summary: "Admin: update a user's profile",
    description:
      "Updates the profile of any user. The body is validated against the target user's role: `UpdatePatientDto`, `UpdateDoctorDto` (consultant), `UpdatePharmacyDto`, `UpdateLaboratoryDto` or `UpdateAdminDto`. Fields outside that DTO are rejected. Requires the `admin` role.",
  })
  @ApiParam({ name: 'userId', description: 'Auth user ID (UUID) of the user.' })
  @ApiBody({
    schema: {
      oneOf: [
        { $ref: getSchemaPath(UpdatePatientDto) },
        { $ref: getSchemaPath(UpdateDoctorDto) },
        { $ref: getSchemaPath(UpdatePharmacyDto) },
        { $ref: getSchemaPath(UpdateLaboratoryDto) },
        { $ref: getSchemaPath(UpdateAdminDto) },
      ],
    },
  })
  @ApiResponse({ status: 200, description: 'Profile updated.' })
  @ApiResponse({
    status: 400,
    description:
      "Invalid user ID, or a body that does not match the user's role.",
  })
  @ApiResponse({ status: 401, description: 'Missing or invalid token.' })
  @ApiResponse({
    status: 403,
    description: 'Insufficient permissions — admin role required.',
  })
  @ApiResponse({ status: 404, description: 'User not found.' })
  updateUserProfile(
    @Param('userId', new ParseUUIDPipe()) userId: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.adminService.updateUserProfile(userId, body);
  }
}
