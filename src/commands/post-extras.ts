/**
 * Hand-written post subcommands: calendar, publish (not in OpenAPI or implemented via existing endpoints).
 */

import { Command } from 'commander';
import { request } from '../api/client';
import { runWithErrorHandling, printSuccess } from './_base';

export function registerPostExtras(cmd: Command): void {
  cmd
    .command('calendar')
    .description('Calendar view of scheduled/published posts for a date range')
    .option('--from <date>', 'Start date (YYYY-MM-DD)')
    .option('--to <date>', 'End date (YYYY-MM-DD)')
    .option('--type <type>', 'Post type: scheduled, published', 'scheduled')
    .action(async (opts: { from?: string; to?: string; type?: string }) => {
      await runWithErrorHandling(async () => {
        const type = opts.type ?? 'scheduled';
        const data = await request({
          method: 'get',
          path: '/posts',
          params: { type, page: 1, per_page: 100 },
        }) as { items?: Array<{ id: number; publish_at?: string; content?: string }> };
        const items = data.items ?? [];
        const from = opts.from ? new Date(opts.from) : new Date();
        const to = opts.to ? new Date(opts.to) : new Date(from.getTime() + 7 * 24 * 60 * 60 * 1000);
        const inRange = items.filter((p) => {
          const d = p.publish_at ? new Date(p.publish_at) : null;
          return d && d >= from && d <= to;
        });
        const byDay: Record<string, typeof items> = {};
        for (const p of inRange) {
          const day = p.publish_at ? p.publish_at.slice(0, 10) : '';
          if (!byDay[day]) byDay[day] = [];
          byDay[day].push(p);
        }
        const days = Object.keys(byDay).sort();
        if (days.length === 0) {
          console.log('No posts in range.');
          return;
        }
        for (const day of days) {
          console.log(`\n${day}`);
          for (const p of byDay[day]) {
            console.log(`  - #${p.id} ${(p.publish_at ?? '').slice(11, 16)} ${(p.content ?? '').slice(0, 50)}...`);
          }
        }
      });
    });

  cmd
    .command('publish <id>')
    .description('Publish a draft/scheduled post immediately')
    .action(async (id: string) => {
      await runWithErrorHandling(async () => {
        const now = new Date();
        const publish_at = now.toISOString().slice(0, 19).replace('T', ' ');
        await request({
          method: 'patch',
          path: `/posts/${id}`,
          data: { publish_at },
        });
        printSuccess(`Post ${id} scheduled to publish now.`);
      });
    });
}
