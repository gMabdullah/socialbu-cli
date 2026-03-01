/**
 * Hand-written teams commands: tabular output and interactive create/update.
 */

import { Command } from 'commander';
import prompts from 'prompts';
import * as api from '../api/generated/teams';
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

const TEAM_LIST_COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name' },
];

function formatTeamList(data: unknown): string {
  return formatItemsTable(data, TEAM_LIST_COLUMNS, { totalLabel: 'Teams' });
}

export function registerTeamsCommands(program: Command): void {
  const cmd = program.command('teams').description('Manage teams');

  cmd
    .command('list')
    .description('List teams')
    .option('--page <n>', 'Page number', '1')
    .action(async (opts: { page?: string }) => {
      await runWithErrorHandling(async () => {
        const result = await api.getTeams({ params: { page: opts.page ?? '1' } });
        printOutput(result, formatTeamList);
        return result;
      });
    });

  cmd
    .command('get <id>')
    .description('Show team details (from list)')
    .action(async (id: string) => {
      await runWithErrorHandling(async () => {
        const result = await api.getTeams({ params: {} });
        const list = (result as { items?: Record<string, unknown>[] }).items ?? [];
        const team = list.find((t) => String(t?.id) === id);
        if (getOutputFormat() === 'json') printJson(team ?? result);
        else if (team) console.log(formatSummary(team, ['id', 'name']));
        else console.log('Team not found. Run `socialbu teams list` to see IDs.');
        return team ?? result;
      });
    });

  cmd
    .command('create')
    .description('Create a team (interactive prompts if options omitted)')
    .option('-n, --name <name>', 'Team name')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'Fail if required options missing')
    .action(async (opts: { name?: string; data?: string; interactive?: boolean }) => {
      await runWithErrorHandling(async () => {
        let data: Record<string, unknown>;
        if (opts.data) {
          try {
            data = JSON.parse(opts.data) as Record<string, unknown>;
          } catch {
            throw new Error('Invalid --data JSON');
          }
        } else {
          if (opts.name != null) data = { name: opts.name };
          else if (opts.interactive !== false && isInteractive()) {
            const res = await prompts({ type: 'text', name: 'value', message: 'Team name' });
            if (res.value == null || !String(res.value).trim()) throw new Error('Team name is required.');
            data = { name: String(res.value).trim() };
          } else throw new Error('Provide --name or run interactively.');
        }
        const result = await api.createTeam({ data });
        printSuccess('Team created.');
        if (getOutputFormat() === 'json') printJson(result);
        return result;
      });
    });

  cmd
    .command('update <id>')
    .description('Update team name (interactive if options omitted)')
    .option('-n, --name <name>', 'Team name')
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
            const res = await prompts({ type: 'text', name: 'value', message: 'New team name' });
            if (res.value != null) data.name = String(res.value).trim();
          }
        }
        if (Object.keys(data).length === 0) throw new Error('Nothing to update. Use --name or run interactively.');
        const result = await api.updateTeam({ teamId: id, data });
        printSuccess('Team updated.');
        if (getOutputFormat() === 'json') printJson(result);
        return result;
      });
    });

  cmd
    .command('delete <id>')
    .description('Delete a team')
    .action(async (id: string) => {
      await runWithErrorHandling(async () => {
        await api.deleteTeam({ teamId: id });
        printSuccess(`Team ${id} deleted.`);
      });
    });
}
