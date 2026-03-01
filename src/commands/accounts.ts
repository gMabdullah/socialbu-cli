/**
 * Hand-written accounts commands: tabular output and interactive create/update.
 */

import { Command } from 'commander';
import prompts from 'prompts';
import * as api from '../api/generated/accounts';
import {
  printOutput,
  printJson,
  printSuccess,
  formatItemsTable,
  formatSummary,
  runWithErrorHandling,
} from './_base';
import { getOutputFormat } from '../context';
import { isInteractive } from '../prompt';

const ACCOUNT_LIST_COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name' },
  { key: 'platform', label: 'Platform' },
  { key: 'username', label: 'Username' },
];

function formatAccountList(data: unknown): string {
  return formatItemsTable(data, ACCOUNT_LIST_COLUMNS, { totalLabel: 'Accounts' });
}

export function registerAccountsCommands(program: Command): void {
  const cmd = program.command('accounts').description('Manage connected social accounts');

  cmd
    .command('list')
    .description('List connected accounts')
    .option('--type <type>', 'Filter by platform type')
    .option('--page <n>', 'Page number', '1')
    .action(async (opts: { type?: string; page?: string }) => {
      await runWithErrorHandling(async () => {
        const result = await api.getAccounts({
          params: { type: opts.type ?? 'all', page: opts.page ?? '1' },
        });
        printOutput(result, formatAccountList);
        return result;
      });
    });

  cmd
    .command('get <id>')
    .description('Show account details')
    .action(async (id: string) => {
      await runWithErrorHandling(async () => {
        const result = await api.getAccount({ accountId: id });
        if (getOutputFormat() === 'json') printJson(result);
        else console.log(formatSummary(result, ['id', 'name', 'platform', 'username', 'status']));
        return result;
      });
    });

  cmd
    .command('update <id>')
    .description('Update account (e.g. name); interactive if options omitted')
    .option('-n, --name <name>', 'Display name')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'Fail if required options missing')
    .action(async (id: string, opts: { name?: string; data?: string; interactive?: boolean }) => {
      await runWithErrorHandling(async () => {
        let data: Record<string, unknown> = {};
        if (opts.data) {
          try {
            data = JSON.parse(opts.data) as Record<string, unknown>;
          } catch {
            throw new Error('Invalid --data JSON');
          }
        } else {
          if (opts.name != null) data.name = opts.name;
          else if (opts.interactive !== false && isInteractive()) {
            const res = await prompts({ type: 'text', name: 'value', message: 'New display name' });
            if (res.value != null) data.name = String(res.value).trim();
          }
        }
        if (Object.keys(data).length === 0) throw new Error('Nothing to update. Use --name or run interactively.');
        const result = await api.updateAccount({ accountId: id, data });
        printSuccess('Account updated.');
        if (getOutputFormat() === 'json') printJson(result);
        return result;
      });
    });

  cmd
    .command('connect')
    .description('Connect a new social account (interactive or --data)')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'Fail if required options missing')
    .action(async (opts: { data?: string; interactive?: boolean }) => {
      await runWithErrorHandling(async () => {
        let data: Record<string, unknown>;
        if (opts.data) {
          try {
            data = JSON.parse(opts.data) as Record<string, unknown>;
          } catch {
            throw new Error('Invalid --data JSON');
          }
        } else if (opts.interactive !== false && isInteractive()) {
          const res = await prompts([
            { type: 'text', name: 'platform', message: 'Platform (e.g. facebook, instagram)' },
            { type: 'text', name: 'redirect_uri', message: 'Redirect URI (if required)' },
          ]);
          data = { platform: res.platform };
          if (res.redirect_uri) data.redirect_uri = res.redirect_uri;
        } else {
          throw new Error('Provide --data or run interactively.');
        }
        const result = await api.connectAccount({ data });
        printSuccess('Account connection initiated. Complete any browser/OAuth steps as shown.');
        if (getOutputFormat() === 'json') printJson(result);
        return result;
      });
    });

  cmd
    .command('delete <id>')
    .description('Disconnect an account')
    .action(async (id: string) => {
      await runWithErrorHandling(async () => {
        await api.deleteAccount({ accountId: id });
        printSuccess(`Account ${id} disconnected.`);
      });
    });
}
