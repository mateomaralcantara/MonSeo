import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { PublishDto } from './publish.dto';

type FBPage = { id: string; name: string; access_token?: string };
type FBStatus = { connected: boolean; pages?: { id: string; name: string }[] };

@Injectable()
export class FacebookService {
  private graph = `https://graph.facebook.com/${process.env.FB_GRAPH_VERSION || 'v19.0'}`;

  getOAuthUrl() {
    const scopes = [
      'pages_show_list',
      'pages_manage_posts',
      'pages_read_engagement',
      // agrega según necesidad: 'pages_manage_metadata'
    ].join(',');

    const params = new URLSearchParams({
      client_id: process.env.FB_APP_ID || '',
      redirect_uri: process.env.FB_REDIRECT_URI || '',
      scope: scopes,
      response_type: 'code',
    });

    return `https://www.facebook.com/${process.env.FB_GRAPH_VERSION || 'v19.0'}/dialog/oauth?${params.toString()}`;
  }

  async exchangeCodeForTokens(code: string) {
    const { data } = await axios.get(`${this.graph}/oauth/access_token`, {
      params: {
        client_id: process.env.FB_APP_ID,
        client_secret: process.env.FB_APP_SECRET,
        redirect_uri: process.env.FB_REDIRECT_URI,
        code,
      },
    });
    const userAccessToken: string = data.access_token;

    const pagesRes = await axios.get(`${this.graph}/me/accounts`, {
      params: { access_token: userAccessToken, fields: 'id,name,access_token' },
    });

    const pages: FBPage[] = pagesRes.data?.data ?? [];

    // TODO: guarda userAccessToken + pages en DB por userId
    //       en producción encripta tokens.
    return pages.map(p => ({ id: p.id, name: p.name }));
  }

  async getStatus(/* userId?: string */): Promise<FBStatus> {
    // TODO: consulta DB; demo:
    return { connected: true, pages: [{ id: '123', name: 'Mi Página' }] };
  }

  async publish(dto: PublishDto) {
    // TODO: recuperar de DB el pageAccessToken según dto.pageId
    const pageAccessToken = process.env.DEMO_PAGE_ACCESS_TOKEN || ''; // reemplaza con token real de DB

    const nowSec = Math.floor(Date.now() / 1000);
    const scheduled = dto.scheduledAt
      ? Math.floor(new Date(dto.scheduledAt).getTime() / 1000)
      : undefined;

    // Regla de FB: para programar, al menos ~10 min al futuro
    const canSchedule = !!scheduled && scheduled > nowSec + 600;

    if (dto.imageUrl) {
      const params: Record<string, string> = {
        caption: dto.message,
        url: dto.imageUrl,
        access_token: pageAccessToken,
      };
      if (canSchedule) {
        params.published = 'false';
        params.scheduled_publish_time = String(scheduled);
      }
      const { data } = await axios.post(`${this.graph}/${dto.pageId}/photos`, null, { params });
      return data;
    } else {
      const params: Record<string, string> = {
        message: dto.message,
        access_token: pageAccessToken,
      };
      if (canSchedule) {
        params.published = 'false';
        params.scheduled_publish_time = String(scheduled);
      }
      const { data } = await axios.post(`${this.graph}/${dto.pageId}/feed`, null, { params });
      return data;
    }
  }
}
