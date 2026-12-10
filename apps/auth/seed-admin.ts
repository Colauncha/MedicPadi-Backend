/**
 * Creates (or promotes) an admin account directly in the auth database.
 *
 * Public registration refuses the `admin` role, so the first admin has to be
 * created here. Further admins can then be added from the admin portal
 * (POST /api/admin/accounts).
 *
 *   ADMIN_EMAIL=ops@medicpadi.com ADMIN_PASSWORD='…' npx nx run auth:seed:admin
 *
 * DB_* variables come from apps/auth/.env.<NODE_ENV>, as for migrations, and
 * can be overridden on the command line.
 */
import * as bcrypt from 'bcryptjs';
import { AuthRole } from '@medicpadi-backend/contracts';
import { AppDataSource } from './data-source';
import { Auth } from './src/app/auth/entities/auth.entity';

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD.');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters.');
  }

  await AppDataSource.initialize();
  try {
    const repo = AppDataSource.getRepository(Auth);
    const passwordhash = await bcrypt.hash(password, 10);
    const existing = await repo.findOne({ where: { email } });

    if (existing) {
      const previousRole = existing.role;
      await repo.update(
        { id: existing.id },
        { role: AuthRole.ADMIN, passwordhash, isVerified: true },
      );
      console.log(
        `Updated ${email} (${existing.id}): role ${previousRole} -> admin, password reset.`,
      );
    } else {
      const created = await repo.save(
        repo.create({
          email,
          passwordhash,
          role: AuthRole.ADMIN,
          isVerified: true,
        }),
      );
      console.log(`Created admin ${email} (${created.id}).`);
    }
  } finally {
    await AppDataSource.destroy();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
