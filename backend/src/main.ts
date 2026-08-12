import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ActivityLogInterceptor } from './interceptors/activity-log.interceptor';
import { AppModule } from './app.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { join } from 'path';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalInterceptors(app.get(ActivityLogInterceptor));
  app.useGlobalGuards(app.get(JwtAuthGuard));

  app.enableCors({
    origin: ['http://localhost:3000'],
    credentials: true,
  });

  app.use('/uploads', express.static(join(process.cwd(), 'uploads')));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}
bootstrap();
