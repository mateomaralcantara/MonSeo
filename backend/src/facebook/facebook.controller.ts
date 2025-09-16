// src/facebook/facebook.controller.ts
import { Controller, Post, Get, Body } from '@nestjs/common';
import { FacebookService } from './facebook.service';
import { ScheduledPost } from './entities/scheduled-post.entity';

@Controller('facebook')
export class FacebookController {
  constructor(private readonly facebookService: FacebookService) {}

  @Post('schedule')
  schedule(@Body() body: ScheduledPost) {
    this.facebookService.schedulePost(body);
    return { message: '✅ Publicación programada guardada.' };
  }

  @Get('scheduled')
  getScheduled() {
    return this.facebookService.getScheduledPosts();
  }
}
