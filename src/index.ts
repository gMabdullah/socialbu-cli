#!/usr/bin/env node

import { Command } from 'commander';
import { getApiKey } from './config';
import { registerAllCommands } from './commands';

const program = new Command();

program
  .name('socialbu')
  .description('Manage your SocialBu account from the terminal')
  .version('0.1.0')
  .option('-o, --output <format>', 'Output format: table (default) or json', 'table');

program.hook('preAction', (_hookedCommand, actionCommand) => {
  const name = actionCommand?.name() ?? '';
  const authRequired = name !== 'login' && name !== 'logout' && name !== 'config';
  if (authRequired && !getApiKey()) {
    console.error('Error: Not logged in. Run: socialbu login');
    process.exit(1);
  }
});

registerAllCommands(program);

program.parse();
