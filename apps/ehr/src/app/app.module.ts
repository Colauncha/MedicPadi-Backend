import { LoggingModule } from '@medicpadi-backend/utils';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { appConfig, serviceConfig, dbConfig } from '@medicpadi-backend/config';
import { EhrRecordsModule } from './ehr-records/ehr-records.module';
import { ConsentModule } from './consent/consent.module';
import { EhrRecord } from '../entities/ehr-record.entity';
import { ConsentGrant } from '../entities/consent-grant.entity';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { migrations } from '../database/migrations';

@Module({
  imports: [
    LoggingModule.forRoot('ehr'),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `medicpadi-backend/apps/ehr/.env.${process.env.NODE_ENV || 'development'}`,
      load: [appConfig, serviceConfig, dbConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        type: 'postgres',
        entities: [EhrRecord, ConsentGrant],
        migrations,
        host: configService.get<string>('dbConfig.host'),
        port: configService.get<number>('dbConfig.port'),
        username: configService.get<string>('dbConfig.username'),
        password: configService.get<string>('dbConfig.password'),
        database: configService.get<string>('dbConfig.database'),
        synchronize: configService.get<boolean>('dbConfig.synchronize'),
        migrationsRun: configService.get<boolean>('dbConfig.migrationsRun'),
        autoLoadEntities: configService.get<boolean>(
          'dbConfig.autoLoadEntities',
        ),
      }),
    }),
    ClientsModule.registerAsync([
      {
        name: 'NOTIFICATION_SERVICE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: async (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>(
              'serviceConfig.notificationServiceHost',
            ),
            port: configService.get<number>(
              'appConfig.notificationServicePort',
            ),
          },
        }),
      },
    ]),
    EhrRecordsModule,
    ConsentModule,
  ],
})
export class AppModule {}