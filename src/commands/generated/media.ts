/** Generated from OpenAPI - do not edit manually */
import { Command } from 'commander';
import { printJson } from '../_base';
import * as api from '../../api/generated/media';

export function registerMediaSubcommands(cmd: Command): void {

  cmd.command('create')
    .description('Initiate media upload')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}
      const result = await api.uploadMediaFile(args);
      printJson(result);
    });

  cmd.command('list')
    .description('Check media upload status')
    .option('--key <value>', 'key')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { key: (opts as any).key };
      const result = await api.checkMediaStatus(args);
      printJson(result);
    });

}

export function registerMediaCommands(program: Command): void {
  const cmd = program.command('media').description('Media Upload');
  registerMediaSubcommands(cmd);
}