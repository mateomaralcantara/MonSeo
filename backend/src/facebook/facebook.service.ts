import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as fs from 'fs';
import * as path from 'path';
import { postToGroup } from '../scrapers/groupPoster';
import { searchGroups } from '../scrapers/groupScraper';

interface ScheduledPost {
  groupUrl: string;
  message: string;
  date: string; // formato ISO
}

const DATA_PATH = path.join(__dirname, '../../../data/scheduled-posts.json');

@Injectable()
export class FacebookService {
  private readonly logger = new Logger(FacebookService.name);

  async searchGroups(keyword: string) {
    return await searchGroups(keyword);
  }

  async postNow(groupUrl: string, message: string) {
    return await postToGroup(groupUrl, message);
  }

  async schedulePost(post: ScheduledPost) {
    const posts = this.loadScheduledPosts();
    posts.push(post);
    this.saveScheduledPosts(posts);
    this.logger.log(`📅 Publicación programada para ${post.date}`);
    return { success: true, scheduled: post };
  }

  getScheduledPosts(): ScheduledPost[] {
    return this.loadScheduledPosts();
  }

  // 🔄 Ejecuta cada minuto y revisa si hay algo que publicar
  @Cron(CronExpression.EVERY_MINUTE)
  async runScheduledPosts() {
    const posts = this.loadScheduledPosts();
    const now = new Date().toISOString();
    const remaining: ScheduledPost[] = [];

    for (const post of posts) {
      if (post.date <= now) {
        try {
          await this.postNow(post.groupUrl, post.message);
          this.logger.log(`✅ Publicado en ${post.groupUrl}`);
        } catch (e) {
          this.logger.error(`❌ Error al publicar en ${post.groupUrl}`, e);
        }
      } else {
        remaining.push(post);
      }
    }

    this.saveScheduledPosts(remaining);
  }

  private loadScheduledPosts(): ScheduledPost[] {
    try {
      if (!fs.existsSync(DATA_PATH)) return [];
      const raw = fs.readFileSync(DATA_PATH, 'utf8');
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  private saveScheduledPosts(posts: ScheduledPost[]) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(posts, null, 2));
  }
}
