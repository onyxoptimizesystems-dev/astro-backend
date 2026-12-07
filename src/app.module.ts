import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { randomUUID } from 'crypto';

import {
  appConfig,
  configLoaders,
  databaseConfig,
  envValidationSchema,
  jwtConfig,
  redisConfig,
} from './config';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { TransformResponseInterceptor } from './common/interceptors/transform-response.interceptor';
import { RuleEngineModule } from './shared/rule-engine/rule-engine.module';
import { AiModule } from './shared/ai/ai.module';
import { StorageModule } from './shared/storage/storage.module';
import { HealthModule } from './modules/health/health.module';
import { RulesModule } from './modules/rules/rules.module';
import { VastuModule } from './modules/vastu/vastu.module';
import { AstrologyModule } from './modules/astrology/astrology.module';
import { PrashnaModule } from './modules/prashna/prashna.module';

@Module({
  imports: [
    // ── Configuration ─────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env'],
      load: configLoaders,
      validationSchema: envValidationSchema,
      validationOptions: { abortEarly: false },
    }),

    // ── Logging (structured JSON in prod, pretty in dev) ──
    LoggerModule.forRootAsync({
      inject: [appConfig.KEY],
      useFactory: (app: ConfigType<typeof appConfig>) => ({
        pinoHttp: {
          level: app.logLevel,
          genReqId: (req, res) => {
            const id = (req.headers['x-request-id'] as string) ?? randomUUID();
            res.setHeader('x-request-id', id);
            return id;
          },
          redact: ['req.headers.authorization', 'req.headers.cookie'],
          transport: app.isProduction
            ? undefined
            : { target: 'pino-pretty', options: { singleLine: true, colorize: true } },
          autoLogging: { ignore: (req) => req.url?.includes('/health') ?? false },
        },
      }),
    }),

    // ── Database ──────────────────────────────────────────
    TypeOrmModule.forRootAsync({
      inject: [databaseConfig.KEY],
      useFactory: (db: ConfigType<typeof databaseConfig>) => ({ ...db, autoLoadEntities: true }),
    }),

    // ── Queues ────────────────────────────────────────────
    BullModule.forRootAsync({
      inject: [redisConfig.KEY],
      useFactory: (redis: ConfigType<typeof redisConfig>) => ({
        connection: redis,
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: 'exponential', delay: 5000 },
          removeOnComplete: 1000,
          removeOnFail: 5000,
        },
      }),
    }),

    // ── Auth (token verification; issuing lives in the auth module) ──
    JwtModule.registerAsync({
      global: true,
      inject: [jwtConfig.KEY],
      useFactory: (jwt: ConfigType<typeof jwtConfig>) => ({
        secret: jwt.accessSecret,
        signOptions: { expiresIn: jwt.accessExpiresIn as never, issuer: jwt.issuer },
        verifyOptions: { issuer: jwt.issuer },
      }),
    }),

    // ── Rate limiting ─────────────────────────────────────
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: Number(process.env.THROTTLE_TTL_MS ?? 60000),
          limit: Number(process.env.THROTTLE_LIMIT ?? 120),
        },
      ],
    }),

    // ── Shared ────────────────────────────────────────────
    RuleEngineModule,
    StorageModule,
    AiModule,

    // ── Feature modules ───────────────────────────────────
    HealthModule,
    RulesModule,
    VastuModule,
    AstrologyModule,
    PrashnaModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: TransformResponseInterceptor },
  ],
})
export class AppModule {}
