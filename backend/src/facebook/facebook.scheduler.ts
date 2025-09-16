// src/facebook/facebook.scheduler.ts
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { FacebookService } from './facebook.service';

@Injectable()
export class FacebookScheduler {
  constructor(private readonly facebookService: FacebookService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  handleCron() {
    this.facebookService.runScheduledPosts();
  }
}
