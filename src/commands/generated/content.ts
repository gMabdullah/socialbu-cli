/** Generated from OpenAPI - do not edit manually */
import { Command } from 'commander';
import { printJson } from '../_base';
import * as api from '../../api/generated/content';

export function registerContentSubcommands(cmd: Command): void {

  cmd.command('generate-content')
    .description('Generate AI content')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}
      const result = await api.generateContent(args);
      printJson(result);
    });

  cmd.command('generate-content-by-post')
    .description('Generate content by post')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}
      const result = await api.generateContentByPost(args);
      printJson(result);
    });

  cmd.command('autocomplete-post')
    .description('Autocomplete post content')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}
      const result = await api.autocompletePost(args);
      printJson(result);
    });

}

export function registerContentCommands(program: Command): void {
  const cmd = program.command('content').description('Content Generation');
  registerContentSubcommands(cmd);
}