import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { appConfig } from './config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get<ConfigType<typeof appConfig>>(appConfig.KEY);
  const logger = app.get(Logger);
  app.useLogger(logger);

  // Security & transport
  app.use(helmet());
  app.use(compression());
  app.enableCors({
    origin: config.corsOrigins.length ? config.corsOrigins : !config.isProduction,
    credentials: true,
  });

  // Routing: /api/v1/...
  app.setGlobalPrefix(config.apiPrefix);
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: config.apiVersion });

  // Validation: strip unknown fields, reject extras, auto-transform types
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );

  // OpenAPI docs at /docs
  if (config.swaggerEnabled) {
    const doc = new DocumentBuilder()
      .setTitle('Jyotish & Vastu Super-App API')
      .setDescription('Core API — Vastu Shastra module')
      .setVersion(`v${config.apiVersion}`)
      .addBearerAuth()
      .build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, doc), {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  app.enableShutdownHooks();
  await app.listen(config.port);
  logger.log(`🚀 ${config.name} listening on :${config.port} (${config.env})`, 'Bootstrap');
  if (config.swaggerEnabled)
    logger.log(`📘 Docs: http://localhost:${config.port}/docs`, 'Bootstrap');
}

void bootstrap();
