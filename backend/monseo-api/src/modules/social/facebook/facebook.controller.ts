import { Controller, Get, Query, Post, Body, Redirect } from '@nestjs/common';
import { FacebookService } from './facebook.service';
import { PublishDto } from './publish.dto';

@Controller('social/facebook')
export class FacebookController {
  constructor(private readonly fb: FacebookService) {}

  @Get('oauth/start')
  @Redirect(undefined, 302)
  oauthStart() {
    return { url: this.fb.getOAuthUrl() };
  }

  @Get('oauth/callback')
  @Redirect(undefined, 302)
  async oauthCallback(@Query('code') code: string) {
    await this.fb.exchangeCodeForTokens(code);
    const url = (process.env.FRONTEND_URL ?? 'http://localhost:3000') + '/social?fb=connected';
    return { url };
  }

  @Get('status')
  status() {
    return this.fb.getStatus(/* userId de sesión si lo tienes */);
  }

  @Post('publish')
  publish(@Body() dto: PublishDto) {
    return this.fb.publish(dto);
  }
}
