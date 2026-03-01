/**
 * Register all CLI commands: hand-written auth, post (human-friendly + interactive create), extras, and generated tags.
 */

import { Command } from 'commander';
import { registerAuthCommands } from './auth';
import { registerPostCommands } from './post';
import { registerPostExtras } from './post-extras';
import { registerAccountsCommands } from './accounts';
import { registerTeamsCommands } from './teams';
import { registerNotificationsCommands } from './notifications';
import { registerMediaCommands } from './generated/media';
import { registerContentCommands } from './generated/content';
import { registerCurationCommands } from './generated/curation';
import { registerInsightsCommands } from './generated/insights';
import { setRootProgram } from '../context';

export function registerAllCommands(program: Command): void {
  setRootProgram(program);
  registerAuthCommands(program);

  const postCmd = program.command('post').description('Manage posts');
  registerPostCommands(postCmd);
  registerPostExtras(postCmd);

  registerAccountsCommands(program);
  registerTeamsCommands(program);
  registerMediaCommands(program);
  registerContentCommands(program);
  registerCurationCommands(program);
  registerInsightsCommands(program);
  registerNotificationsCommands(program);
}
