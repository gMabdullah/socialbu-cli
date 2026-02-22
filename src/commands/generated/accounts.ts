/** Generated from OpenAPI - do not edit manually */
import { Command } from 'commander';
import { printJson } from '../_base';
import * as api from '../../api/generated/accounts';

export function registerAccountsSubcommands(cmd: Command): void {

  cmd.command('list')
    .description('Get social accounts')
    .option('--type <value>', 'type')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { type: (opts as any).type };
      const result = await api.getAccounts(args);
      printJson(result);
    });

  cmd.command('connect')
    .description('Connect a new social account')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}
      const result = await api.connectAccount(args);
      printJson(result);
    });

  cmd.command('get')
    .description('Get social account by ID')
    .argument('<accountId>', 'accountId')
    .option('--no-interactive', 'No prompts')
    .action(async (accountId, opts) => {
      const args: any = {};
      args.accountId = accountId;
      const result = await api.getAccount(args);
      printJson(result);
    });

  cmd.command('update')
    .description('Update the social account')
    .argument('<accountId>', 'accountId')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'No prompts')
    .action(async (accountId, opts) => {
      const args: any = {};
      args.accountId = accountId;
      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}
      const result = await api.updateAccount(args);
      printJson(result);
    });

  cmd.command('delete')
    .description('Deletes the social account')
    .argument('<accountId>', 'accountId')
    .option('--no-interactive', 'No prompts')
    .action(async (accountId, opts) => {
      const args: any = {};
      args.accountId = accountId;
      const result = await api.deleteAccount(args);
      printJson(result);
    });

}

export function registerAccountsCommands(program: Command): void {
  const cmd = program.command('accounts').description('Accounts');
  registerAccountsSubcommands(cmd);
}