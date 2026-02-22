/** Generated from OpenAPI - do not edit manually */
import { Command } from 'commander';
import { printJson } from '../_base';
import * as api from '../../api/generated/insights';

export function registerInsightsSubcommands(cmd: Command): void {

  cmd.command('get-posts-counts')
    .description('Get posts count.')
    .option('--post_type <value>', 'post_type')
    .option('--accounts <value>', 'accounts')
    .option('--team <value>', 'team')
    .option('--start <value>', 'start')
    .option('--end <value>', 'end')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { post_type: (opts as any).post_type, accounts: (opts as any).accounts, team: (opts as any).team, start: (opts as any).start, end: (opts as any).end };
      const result = await api.getPostsCounts(args);
      printJson(result);
    });

  cmd.command('get-posts-metrics')
    .description('Get various metrics for posts within a specified time frame.')
    .option('--post_type <value>', 'post_type')
    .option('--start <value>', 'start')
    .option('--end <value>', 'end')
    .option('--metrics <value>', 'metrics')
    .option('--accounts <value>', 'accounts')
    .option('--team <value>', 'team')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { post_type: (opts as any).post_type, start: (opts as any).start, end: (opts as any).end, metrics: (opts as any).metrics, accounts: (opts as any).accounts, team: (opts as any).team };
      const result = await api.getPostsMetrics(args);
      printJson(result);
    });

  cmd.command('get-top-posts')
    .description('Get the top posts')
    .option('--start <value>', 'start')
    .option('--end <value>', 'end')
    .option('--metrics <value>', 'metrics')
    .option('--accounts <value>', 'accounts')
    .option('--team <value>', 'team')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { start: (opts as any).start, end: (opts as any).end, metrics: (opts as any).metrics, accounts: (opts as any).accounts, team: (opts as any).team };
      const result = await api.getTopPosts(args);
      printJson(result);
    });

  cmd.command('get-accounts-metrics')
    .description('Get various metrics for accounts within a specified time frame.')
    .option('--start <value>', 'start')
    .option('--end <value>', 'end')
    .option('--metrics <value>', 'metrics')
    .option('--calculate_growth <value>', 'calculate_growth')
    .option('--accounts <value>', 'accounts')
    .option('--team <value>', 'team')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { start: (opts as any).start, end: (opts as any).end, metrics: (opts as any).metrics, calculate_growth: (opts as any).calculate_growth, accounts: (opts as any).accounts, team: (opts as any).team };
      const result = await api.getAccountsMetrics(args);
      printJson(result);
    });

  cmd.command('get-user-stats')
    .description('Get stats for the user.')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      const result = await api.getUserStats(args);
      printJson(result);
    });

  cmd.command('get-teams-metrics')
    .description('Get the team metrics')
    .option('--start <value>', 'start')
    .option('--end <value>', 'end')
    .option('--metrics <value>', 'metrics')
    .option('--accounts <value>', 'accounts')
    .option('--team <value>', 'team')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { start: (opts as any).start, end: (opts as any).end, metrics: (opts as any).metrics, accounts: (opts as any).accounts, team: (opts as any).team };
      const result = await api.getTeamsMetrics(args);
      printJson(result);
    });

}

export function registerInsightsCommands(program: Command): void {
  const cmd = program.command('insights').description('Insights');
  registerInsightsSubcommands(cmd);
}