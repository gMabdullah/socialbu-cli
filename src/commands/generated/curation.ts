/** Generated from OpenAPI - do not edit manually */
import { Command } from 'commander';
import { printJson } from '../_base';
import * as api from '../../api/generated/curation';

export function registerCurationSubcommands(cmd: Command): void {

  cmd.command('get-topics')
    .description('Get the curation topics.')
    .option('-q <value>', 'q')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { q: (opts as any).q };
      const result = await api.getTopics(args);
      printJson(result);
    });

  cmd.command('get-items')
    .description('Get curation items')
    .option('--page <value>', 'page')
    .option('--per_page <value>', 'per_page')
    .option('--authors <value>', 'authors')
    .option('--feed_id <value>', 'feed_id')
    .option('--topics <value>', 'topics')
    .option('--search <value>', 'search')
    .option('--from <value>', 'from')
    .option('--to <value>', 'to')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { page: (opts as any).page, per_page: (opts as any).per_page, authors: (opts as any).authors, feed_id: (opts as any).feed_id, topics: (opts as any).topics, search: (opts as any).search, from: (opts as any).from, to: (opts as any).to };
      const result = await api.getItems(args);
      printJson(result);
    });

  cmd.command('get')
    .description('Find curation item by ID')
    .argument('<id>', 'id')
    .option('--no-interactive', 'No prompts')
    .action(async (id, opts) => {
      const args: any = {};
      args.id = id;
      const result = await api.getItem(args);
      printJson(result);
    });

}

export function registerCurationCommands(program: Command): void {
  const cmd = program.command('curation').description('Curation');
  registerCurationSubcommands(cmd);
}