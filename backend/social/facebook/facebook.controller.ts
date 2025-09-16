import { Controller, Get, Query, Res, Post, Body, Req } from "@nestjs/common";
import { Response, Request } from "express";
import { FacebookService } from "./facebook.service";

@Controller("social/facebook")
export class FacebookController {
  constructor(private readonly fb: FacebookService) {}

  @Get("oauth/start")
  oauthStart(@Res() res: Response) {
    const url = this.fb.getOAuthUrl();
    return res.redirect(url);
  }

  @Get("oauth/callback")
  async oauthCallback(@Query("code") code: string, @Res() res: Response) {
    await this.fb.exchangeCodeForTokens(code);
    return res.redirect(process.env.FRONTEND_URL + "/social?fb=connected");
  }

  @Get("status")
  async status(@Req() req: Request) {
    // Recupera del user el stored account + pages
    return this.fb.getStatus(/* userId from session */);
  }

  @Post("publish")
  async publish(@Body() dto: { pageId: string; message: string; imageUrl?: string; scheduledAt?: string }) {
    return this.fb.publish(dto);
  }
}
