import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Type,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  AuthPatterns,
  AuthRole,
  UpdateAdminDto,
  UpdateDoctorDto,
  UpdateLaboratoryDto,
  UpdatePatientDto,
  UpdatePharmacyDto,
} from '@medicpadi-backend/contracts';
import { getPatternFromRole, withServiceAuth } from '@medicpadi-backend/utils';

// The body's shape depends on the target user's role, which is only known
// after the auth lookup, so the DTO is chosen and validated here, not by a
// pipe on the route.
const UPDATE_DTO_BY_ROLE: Record<AuthRole, Type<object>> = {
  [AuthRole.ADMIN]: UpdateAdminDto,
  [AuthRole.CONSULTANT]: UpdateDoctorDto,
  [AuthRole.PATIENT]: UpdatePatientDto,
  [AuthRole.PHARMACY]: UpdatePharmacyDto,
  [AuthRole.LAB]: UpdateLaboratoryDto,
};

// Unknown fields are rejected rather than stripped, so a field the admin
// cannot set (role, rating, isProfileComplete, ...) fails loudly instead of
// looking like a successful update.
const validateUpdate = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
});

@Injectable()
export class AdminService {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authClient: ClientProxy,
    @Inject('PROFILE_SERVICE') private readonly profileClient: ClientProxy,
    private readonly configService: ConfigService,
  ) {}

  private get serviceToken(): string {
    return this.configService.getOrThrow<string>(
      'appConfig.internalServiceToken',
    );
  }

  async updateUserProfile(userId: string, body: unknown) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new BadRequestException('Request body must be a JSON object');
    }

    const user = await firstValueFrom(
      this.authClient.send(
        AuthPatterns.FIND_BY_ID,
        withServiceAuth(userId, this.serviceToken),
      ),
    );
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const dtoClass = UPDATE_DTO_BY_ROLE[user.role as AuthRole];
    if (!dtoClass) {
      throw new BadRequestException(`Unsupported role: ${user.role}`);
    }

    // The profile service keys updates on `id` (the auth user id). Take it
    // from the path so the body can never redirect the update to someone else.
    const dto = await validateUpdate.transform(
      { ...body, id: userId },
      { type: 'body', metatype: dtoClass },
    );

    const { pattern: Pattern } = await getPatternFromRole(user.role);
    return firstValueFrom(
      this.profileClient.send(
        Pattern.UPDATE,
        withServiceAuth(dto, this.serviceToken),
      ),
    );
  }
}
