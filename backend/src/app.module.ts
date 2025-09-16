import { Module } from '@nestjs/common'
import { ScheduleModule } from '@nestjs/schedule'
import { GatewayModule } from './gateway/gateway.module'
import { FacebookModule } from './facebook/facebook.module'
import { AppController } from './app.controller'

@Module({
  imports: [
    ScheduleModule.forRoot(),
    GatewayModule,
    FacebookModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
