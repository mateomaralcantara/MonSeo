import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Habilitar CORS para permitir conexión desde el frontend
  app.enableCors();

  const PORT = 4000;
  await app.listen(PORT);
  Logger.log(`🚀 Backend MonSeo corriendo en http://localhost:${PORT}`, 'Bootstrap');
}
bootstrap();
