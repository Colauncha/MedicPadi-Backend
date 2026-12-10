import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { of } from 'rxjs';
import cookieParser from 'cookie-parser';
import { RpcExceptionFilter } from '@medicpadi-backend/contracts';
import AdminModule from '../src/admin/admin.module';
import {
  testConfigModule,
  createMockAuthProxy,
  createMockProfileProxy,
  createMockNotificationProxy,
  ADMIN_TOKEN,
  CONSULTANT_TOKEN,
} from './test-helpers';

describe('AdminController (e2e)', () => {
  let app: INestApplication;
  let mockAuthProxy: ReturnType<typeof createMockAuthProxy>;
  let mockProfileProxy: ReturnType<typeof createMockProfileProxy>;

  beforeAll(async () => {
    mockAuthProxy = createMockAuthProxy();
    mockProfileProxy = createMockProfileProxy();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [testConfigModule, AdminModule],
    })
      .overrideProvider('AUTH_SERVICE')
      .useValue(mockAuthProxy)
      .overrideProvider('PROFILE_SERVICE')
      .useValue(mockProfileProxy)
      .overrideProvider('NOTIFICATION_SERVICE')
      .useValue(createMockNotificationProxy())
      // Account creation fires a wallet-create call at the transactions service.
      .overrideProvider('TRANSACTIONS_SERVICE')
      .useValue({ send: jest.fn(() => of({})), emit: jest.fn(() => of(undefined)) })
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new RpcExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/admin/accounts', () => {
    const body = {
      email: 'newadmin@test.com',
      password: 'longenough123',
      fullName: 'Ada Obi',
    };

    it('lets an admin create a verified admin account', async () => {
      mockAuthProxy.send.mockClear();

      const res = await request(app.getHttpServer())
        .post('/api/admin/accounts')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send(body)
        .expect(201);

      expect(res.body).toMatchObject({ email: 'newadmin@test.com' });
      expect(res.body).not.toHaveProperty('passwordhash');
      expect(mockAuthProxy.send).toHaveBeenCalledWith(
        'auth.create',
        expect.objectContaining({
          data: expect.objectContaining({
            email: 'newadmin@test.com',
            role: 'admin',
            isVerified: true,
          }),
        }),
      );
    });

    it('ignores a role sent by the client', async () => {
      mockAuthProxy.send.mockClear();

      await request(app.getHttpServer())
        .post('/api/admin/accounts')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send({ ...body, role: 'patient' })
        .expect(201);

      expect(mockAuthProxy.send).toHaveBeenCalledWith(
        'auth.create',
        expect.objectContaining({
          data: expect.objectContaining({ role: 'admin' }),
        }),
      );
    });

    it('returns 400 for a short password', () => {
      return request(app.getHttpServer())
        .post('/api/admin/accounts')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send({ ...body, password: 'short' })
        .expect(400);
    });

    it('returns 403 for a non-admin token', () => {
      return request(app.getHttpServer())
        .post('/api/admin/accounts')
        .set('Authorization', `Bearer ${CONSULTANT_TOKEN}`)
        .send(body)
        .expect(403);
    });

    it('returns 403 with no token', () => {
      return request(app.getHttpServer())
        .post('/api/admin/accounts')
        .send(body)
        .expect(403);
    });
  });

  describe('PATCH /api/admin/users/:userId/profile', () => {
    const userId = '0b6f9c1e-2d4a-4c8e-9f3b-7a1d2e5c6b90';
    let baseAuthImpl: any;

    // Make auth.findById return `user` for this test; other auth calls
    // (the guard's auth.verify) keep their default behaviour.
    const stubTargetUser = (user: unknown) => {
      mockAuthProxy.send.mockImplementation((pattern: string, payload: any) =>
        pattern === 'auth.findById' ? of(user) : baseAuthImpl(pattern, payload),
      );
    };

    beforeAll(() => {
      baseAuthImpl = mockAuthProxy.send.getMockImplementation();
    });

    beforeEach(() => {
      mockProfileProxy.send.mockClear();
    });

    afterEach(() => {
      mockAuthProxy.send.mockImplementation(baseAuthImpl);
    });

    it("updates a patient's profile with the patient update pattern", async () => {
      stubTargetUser({ id: userId, role: 'patient' });

      await request(app.getHttpServer())
        .patch(`/api/admin/users/${userId}/profile`)
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send({ firstName: 'Ada', genotype: 'AA' })
        .expect(200);

      expect(mockProfileProxy.send).toHaveBeenCalledWith(
        'profile.patient.update',
        expect.objectContaining({
          data: expect.objectContaining({
            id: userId,
            firstName: 'Ada',
            genotype: 'AA',
          }),
        }),
      );
    });

    it("validates against the target user's role", async () => {
      stubTargetUser({ id: userId, role: 'consultant' });

      await request(app.getHttpServer())
        .patch(`/api/admin/users/${userId}/profile`)
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send({ costPerSession: 15000 })
        .expect(200);

      expect(mockProfileProxy.send).toHaveBeenCalledWith(
        'profile.doctors.update',
        expect.objectContaining({
          data: expect.objectContaining({ id: userId, costPerSession: 15000 }),
        }),
      );
    });

    it("rejects fields outside the role's update DTO", async () => {
      stubTargetUser({ id: userId, role: 'patient' });

      await request(app.getHttpServer())
        .patch(`/api/admin/users/${userId}/profile`)
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send({ firstName: 'Ada', costPerSession: 15000 })
        .expect(400);

      expect(mockProfileProxy.send).not.toHaveBeenCalled();
    });

    it('rejects fields the profile service manages itself', async () => {
      stubTargetUser({ id: userId, role: 'patient' });

      await request(app.getHttpServer())
        .patch(`/api/admin/users/${userId}/profile`)
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send({ isProfileComplete: true })
        .expect(400);

      expect(mockProfileProxy.send).not.toHaveBeenCalled();
    });

    it('uses the user id from the path, not the body', async () => {
      stubTargetUser({ id: userId, role: 'patient' });

      await request(app.getHttpServer())
        .patch(`/api/admin/users/${userId}/profile`)
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send({ id: 'someone-else', firstName: 'Ada' })
        .expect(200);

      expect(mockProfileProxy.send).toHaveBeenCalledWith(
        'profile.patient.update',
        expect.objectContaining({
          data: expect.objectContaining({ id: userId }),
        }),
      );
    });

    it('returns 404 when the user does not exist', async () => {
      stubTargetUser(null);

      await request(app.getHttpServer())
        .patch(`/api/admin/users/${userId}/profile`)
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send({ firstName: 'Ada' })
        .expect(404);

      expect(mockProfileProxy.send).not.toHaveBeenCalled();
    });

    it('returns 400 for a user id that is not a UUID', () => {
      return request(app.getHttpServer())
        .patch('/api/admin/users/not-a-uuid/profile')
        .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
        .send({ firstName: 'Ada' })
        .expect(400);
    });

    it('returns 403 for a non-admin token', () => {
      return request(app.getHttpServer())
        .patch(`/api/admin/users/${userId}/profile`)
        .set('Authorization', `Bearer ${CONSULTANT_TOKEN}`)
        .send({ firstName: 'Ada' })
        .expect(403);
    });
  });
});
