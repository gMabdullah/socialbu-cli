/**
 * Hand-written post commands: human-friendly output and interactive create.
 */

import { Command } from 'commander';
import prompts from 'prompts';
import * as api from '../api/generated/posts';
import * as accountsApi from '../api/generated/accounts';
import {
  printOutput,
  printJson,
  printSuccess,
  formatTable,
  formatSummary,
  runWithErrorHandling,
} from './_base';
import { getOutputFormat } from '../context';
import { isInteractive } from '../prompt';

const POST_LIST_COLUMNS = [
  { key: 'id', label: 'ID', width: 10 },
  { key: 'publish_at', label: 'Publish at', width: 20 },
  { key: 'content', label: 'Content', width: 40 },
];

function formatPostList(data: unknown): string {
  const obj = data as { items?: Record<string, unknown>[]; total?: number };
  const items = obj.items ?? [];
  const total = obj.total ?? items.length;
  const table = formatTable(items as Record<string, unknown>[], POST_LIST_COLUMNS);
  return `${table}\n\nTotal: ${total}`;
}

export function registerPostCommands(cmd: Command): void {
  cmd
    .command('list')
    .description('List posts (scheduled, draft, published, awaiting_approval)')
    .option('-t, --type <type>', 'Filter: scheduled, draft, published, awaiting_approval', 'scheduled')
    .option('--page <n>', 'Page number', '1')
    .action(async (opts: { type?: string; page?: string }) => {
      await runWithErrorHandling(async () => {
        const result = await api.getPosts({
          params: { type: opts.type ?? 'scheduled', page: opts.page ?? '1' },
        });
        printOutput(result, formatPostList);
        return result;
      });
    });

  cmd
    .command('get <id>')
    .description('Show post details')
    .action(async (id: string) => {
      await runWithErrorHandling(async () => {
        const result = await api.getPost({ postId: id });
        if (getOutputFormat() === 'json') printJson(result);
        else console.log(formatSummary(result, ['id', 'publish_at', 'content', 'draft', 'accounts']));
        return result;
      });
    });

  cmd
    .command('create')
    .description('Create or schedule a post (interactive prompts if options omitted)')
    .option('-a, --accounts <ids>', 'Comma-separated account IDs')
    .option('-p, --publish-at <datetime>', 'Publish at (UTC, Y-m-d H:i:s)')
    .option('-c, --content <text>', 'Post content')
    .option('-d, --draft', 'Save as draft')
    .option('--data <json>', 'Full request body (JSON); skips prompts')
    .option('--no-interactive', 'Fail if required options missing')
    .action(async (opts: {
      accounts?: string;
      publishAt?: string;
      content?: string;
      draft?: boolean;
      data?: string;
      interactive?: boolean;
    }) => {
      await runWithErrorHandling(async () => {
        let body: Record<string, unknown>;

        if (opts.data) {
          try {
            body = JSON.parse(opts.data) as Record<string, unknown>;
          } catch {
            throw new Error('Invalid --data JSON');
          }
        } else {
          body = await resolveCreateBody(opts);
        }

        const result = await api.createPost({ data: body });
        printSuccess('Post created successfully.');
        if (getOutputFormat() === 'json') printJson(result);
        return result;
      });
    });

  cmd
    .command('update <id>')
    .description('Update a post (interactive prompts if options omitted)')
    .option('-c, --content <text>', 'Post content')
    .option('-p, --publish-at <datetime>', 'Publish at (UTC)')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'Fail if required options missing')
    .action(async (id: string, opts: { content?: string; publishAt?: string; data?: string; interactive?: boolean }) => {
      await runWithErrorHandling(async () => {
        let data: Record<string, unknown> = {};
        if (opts.data) {
          try {
            data = JSON.parse(opts.data) as Record<string, unknown>;
          } catch {
            throw new Error('Invalid --data JSON');
          }
        } else {
          data = await resolveUpdatePostBody(id, opts);
        }
        const result = await api.updatePost({ postId: id, data });
        printSuccess('Post updated.');
        if (getOutputFormat() === 'json') printJson(result);
        return result;
      });
    });

  cmd
    .command('delete <id>')
    .description('Delete a post')
    .action(async (id: string) => {
      await runWithErrorHandling(async () => {
        await api.deletePost({ postId: id });
        printSuccess(`Post ${id} deleted.`);
      });
    });
}

async function resolveCreateBody(opts: {
  accounts?: string;
  publishAt?: string;
  content?: string;
  draft?: boolean;
  interactive?: boolean;
}): Promise<Record<string, unknown>> {
  const interactive = opts.interactive !== false && isInteractive();

  let accounts: number[] = [];
  if (opts.accounts) {
    accounts = opts.accounts.split(',').map((s) => parseInt(s.trim(), 10)).filter((n) => !isNaN(n));
  }
  if (accounts.length === 0 && interactive) {
    const list = (await accountsApi.getAccounts({})) as { items?: { id: number; name?: string; platform?: string }[] };
    const items = list.items ?? [];
    if (items.length === 0) throw new Error('No accounts found. Connect accounts in SocialBu first.');
    const chosen = await prompts({
      type: 'multiselect',
      name: 'value',
      message: 'Which account(s) to post to?',
      choices: items.map((a) => ({ title: `${a.name ?? 'Account'} (${a.platform ?? ''}) #${a.id}`, value: a.id })),
      min: 1,
    });
    accounts = (chosen.value as number[]) ?? [];
  }
  if (accounts.length === 0) throw new Error('At least one account is required. Use --accounts or run interactively.');

  let publish_at: string;
  if (opts.publishAt) {
    publish_at = opts.publishAt;
  } else if (interactive) {
    const when = await prompts({
      type: 'select',
      name: 'value',
      message: 'Publish now or schedule for later?',
      choices: [
        { title: 'Publish now', value: 'now' },
        { title: 'Schedule for later', value: 'later' },
      ],
    });
    if (when.value === 'now') {
      const now = new Date();
      publish_at = now.toISOString().slice(0, 19).replace('T', ' ');
    } else {
      const res = await prompts({
        type: 'text',
        name: 'value',
        message: 'Publish at (UTC, format: YYYY-MM-DD HH:mm:ss)',
        initial: new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' '),
      });
      publish_at = (res.value as string) ?? '';
    }
  } else {
    throw new Error('publish_at is required. Use --publish-at or run interactively.');
  }

  let content = opts.content ?? '';
  if (content === '' && interactive) {
    const res = await prompts({
      type: 'text',
      name: 'value',
      message: 'Post content (optional)',
    });
    content = (res.value as string) ?? '';
  }

  const draft = opts.draft ?? false;

  return {
    accounts,
    publish_at,
    content,
    draft,
  };
}

async function resolveUpdatePostBody(
  _id: string,
  opts: { content?: string; publishAt?: string; interactive?: boolean }
): Promise<Record<string, unknown>> {
  const interactive = opts.interactive !== false && isInteractive();
  const data: Record<string, unknown> = {};

  if (opts.content != null) data.content = opts.content;
  else if (interactive) {
    const res = await prompts({ type: 'text', name: 'value', message: 'New content (optional)' });
    if (res.value != null && String(res.value).trim()) data.content = String(res.value).trim();
  }

  if (opts.publishAt != null) data.publish_at = opts.publishAt;
  else if (interactive) {
    const when = await prompts({
      type: 'select',
      name: 'value',
      message: 'Change publish time?',
      choices: [
        { title: 'Keep current', value: 'keep' },
        { title: 'Publish now', value: 'now' },
        { title: 'Schedule for later', value: 'later' },
      ],
    });
    if (when.value === 'now') {
      const now = new Date();
      data.publish_at = now.toISOString().slice(0, 19).replace('T', ' ');
    } else if (when.value === 'later') {
      const res = await prompts({
        type: 'text',
        name: 'value',
        message: 'Publish at (UTC: YYYY-MM-DD HH:mm:ss)',
        initial: new Date(Date.now() + 3600000).toISOString().slice(0, 19).replace('T', ' '),
      });
      if (res.value) data.publish_at = String(res.value);
    }
  }

  return data;
}
