/** Generated from OpenAPI - do not edit manually */
import { Command } from 'commander';
import { printJson } from '../_base';
import * as api from '../../api/generated/posts';

export function registerPostSubcommands(cmd: Command): void {

  cmd.command('list')
    .description('Get scheduled or published posts')
    .option('--type <value>', 'type')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { type: (opts as any).type };
      const result = await api.getPosts(args);
      printJson(result);
    });

  cmd.command('create')
    .description('Create a new post.')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}
      const result = await api.createPost(args);
      printJson(result);
    });

  cmd.command('get')
    .description('Find post by ID')
    .argument('<postId>', 'postId')
    .option('--no-interactive', 'No prompts')
    .action(async (postId, opts) => {
      const args: any = {};
      args.postId = postId;
      const result = await api.getPost(args);
      printJson(result);
    });

  cmd.command('update')
    .description('Update the post')
    .argument('<postId>', 'postId')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'No prompts')
    .action(async (postId, opts) => {
      const args: any = {};
      args.postId = postId;
      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}
      const result = await api.updatePost(args);
      printJson(result);
    });

  cmd.command('delete')
    .description('Deletes the post')
    .argument('<postId>', 'postId')
    .option('--no-interactive', 'No prompts')
    .action(async (postId, opts) => {
      const args: any = {};
      args.postId = postId;
      const result = await api.deletePost(args);
      printJson(result);
    });

}

export function registerPostCommands(program: Command): void {
  const cmd = program.command('post').description('Posts');
  registerPostSubcommands(cmd);
}