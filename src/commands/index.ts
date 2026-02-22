/**
 * Register all CLI commands: hand-written auth, post (generated + extras), and other generated tags.
 */

import { Command } from 'commander';
import { registerAuthCommands } from './auth';
import { registerPostSubcommands } from './generated/posts';
import { registerPostExtras } from './post-extras';
import { registerAccountsCommands } from './generated/accounts';
import { registerTeamsCommands } from './generated/teams';
import { registerMediaCommands } from './generated/media';
import { registerContentCommands } from './generated/content';
import { registerCurationCommands } from './generated/curation';
import { registerInsightsCommands } from './generated/insights';
import { registerNotificationsCommands } from './generated/notifications';

export function registerAllCommands(program: Command): void {
  registerAuthCommands(program);

  const postCmd = program.command('post').description('Manage posts');
  registerPostSubcommands(postCmd);
  registerPostExtras(postCmd);

  registerAccountsCommands(program);
  registerTeamsCommands(program);
  registerMediaCommands(program);
  registerContentCommands(program);
  registerCurationCommands(program);
  registerInsightsCommands(program);
  registerNotificationsCommands(program);
}
