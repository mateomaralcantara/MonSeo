import axios from "axios";
import dayjs from "dayjs";

export class FacebookService {
  private base = `https://graph.facebook.com/${process.env.FB_GRAPH_VERSION}`;

  getOAuthUrl() {
    const scopes = [
      "pages_show_list",
      "pages_manage_posts",
      "pages_read_engagement",
      // si necesitas imágenes: "pages_manage_metadata"
    ].join(",");
    const params = new URLSearchParams({
      client_id: process.env.FB_APP_ID!,
      redirect_uri: process.env.FB_REDIRECT_URI!,
      scope: scopes,
      response_type: "code",
    });
    return `https://www.facebook.com/${process.env.FB_GRAPH_VERSION}/dialog/oauth?${params}`;
  }

  async exchangeCodeForTokens(code: string) {
    // 1) Intercambiar code por user access token
    const { data } = await axios.get(`${this.base}/oauth/access_token`, {
      params: {
        client_id: process.env.FB_APP_ID,
        client_secret: process.env.FB_APP_SECRET,
        redirect_uri: process.env.FB_REDIRECT_URI,
        code,
      },
    });
    const userAccessToken = data.access_token;

    // 2) Listar páginas y obtener Page Access Tokens
    const pages = await axios.get(`${this.base}/me/accounts`, {
      params: { access_token: userAccessToken, fields: "id,name,access_token" },
    });

    // Guarda de forma segura (DB) tokens por userId
    // ...
    return pages.data;
  }

  async getStatus(/* userId: string */) {
    // Devuelve { connected: true, pages: [{id, name}] } si hay tokens
    return { connected: true, pages: [{ id: "123", name: "Mi Página" }] };
  }

  async publish(dto: { pageId: string; message: string; imageUrl?: string; scheduledAt?: string }) {
    // Recupera el Page Access Token de DB según pageId
    const pageAccessToken = "PAGE_ACCESS_TOKEN";

    // Programación (timestamp UNIX futuro) — FB necesita segundos desde epoch
    const scheduled = dto.scheduledAt ? Math.floor(new Date(dto.scheduledAt).getTime() / 1000) : undefined;

    if (dto.imageUrl) {
      // Publicar foto con mensaje
      const params: any = { caption: dto.message, url: dto.imageUrl, access_token: pageAccessToken };
      if (scheduled && scheduled > Math.floor(Date.now() / 1000) + 600) { // 10 min regla FB
        params.published = "false";
        params.scheduled_publish_time = scheduled.toString();
      }
      const { data } = await axios.post(`${this.base}/${dto.pageId}/photos`, null, { params });
      return data;
    } else {
      // Post de texto (feed)
      const params: any = { message: dto.message, access_token: pageAccessToken };
      if (scheduled && scheduled > Math.floor(Date.now() / 1000) + 600) {
        params.published = "false";
        params.scheduled_publish_time = scheduled.toString();
      }
      const { data } = await axios.post(`${this.base}/${dto.pageId}/feed`, null, { params });
      return data;
    }
  }
}
