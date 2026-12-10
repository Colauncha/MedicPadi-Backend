import { LoggingModule } from '@medicpadi-backend/utils';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { appConfig, paystackConfig } from '@medicpadi-backend/config';
import { AuthModule } from '../auth/auth.module';
import { ProfileModule } from '../profile/profile.module';
import KeyvRedis from '@keyv/redis';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ServicesModule } from '../services/services.module';
import { OrderModule } from '../order/order.module';
import { EhrModule } from '../ehr/ehr.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { AiAgentModule } from '../ai-agent/ai-agent.module';
import { NotificationModule } from '../notification/notification.module';
import { SearchModule } from '../search/search.module';
import AdminModule from '../admin/admin.module';

@Module({
  imports: [
    LoggingModule.forRoot('gateway'),
    AuthModule,
    ProfileModule,
    ServicesModule,
    OrderModule,
    EhrModule,
    TransactionsModule,
    AiAgentModule,
    NotificationModule,
    SearchModule,
    AdminModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `medicpadi-backend/apps/gateway/.env.${process.env.NODE_ENV || 'development'}`,
      load: [appConfig, paystackConfig],
    }),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        return {
          stores: [
            new KeyvRedis(
              `redis://${configService.get('appConfig.redisHost')}:${configService.get('appConfig.redisPort')}`,
            ),
          ],
          ttl: configService.get<number>('appConfig.cacheTTL') || 60,
        };
      },
      inject: [ConfigService],
    }),
    ClientsModule.registerAsync([
      {
        name: 'AUTH_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('appConfig.authServiceHost'),
            port: configService.get<number>('appConfig.authServicePort'),
          },
        }),
        inject: [ConfigService],
      },
      {
        name: 'PROFILE_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('appConfig.profileServiceHost'),
            port: configService.get<number>('appConfig.profileServicePort'),
          },
        }),
        inject: [ConfigService],
      },
      {
        name: 'NOTIFICATION_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('appConfig.notificationServiceHost'),
            port: configService.get<number>(
              'appConfig.notificationServicePort',
            ),
          },
        }),
        inject: [ConfigService],
      },
      {
        name: 'SERVICES_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('appConfig.servicesServiceHost'),
            port: configService.get<number>('appConfig.servicesServicePort'),
          },
        }),
        inject: [ConfigService],
      },
      {
        name: 'ORDER_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('appConfig.ordersServiceHost'),
            port: configService.get<number>('appConfig.ordersServicePort'),
          },
        }),
        inject: [ConfigService],
      },
      {
        name: 'EHR_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('appConfig.ehrServiceHost'),
            port: configService.get<number>('appConfig.ehrServicePort'),
          },
        }),
        inject: [ConfigService],
      },
      {
        name: 'TRANSACTIONS_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('appConfig.transactionsServiceHost'),
            port: configService.get<number>('appConfig.transactionsServicePort'),
          },
        }),
        inject: [ConfigService],
      },
      {
        name: 'AI_AGENT_SERVICE',
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get('appConfig.aiAgentServiceHost'),
            port: configService.get<number>('appConfig.aiAgentServicePort'),
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
