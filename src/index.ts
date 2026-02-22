#!/usr/bin/env node

import { Command } from 'commander';
import { getApiKey } from './config';
import { registerAllCommands } from './commands';

const program = new Command();

program
  .name('socialbu')
  .description('Manage your SocialBu account from the terminal')
  .version('0.1.0');

program.hook('preAction', (thisCommand) => {
  const name = thisCommand.name();
  const authRequired = name !== 'login' && name !== 'logout';
  if (authRequired && !getApiKey()) {
    console.error('Error: Not logged in. Run: socialbu login');
    process.exit(1);
  }
});

registerAllCommands(program);

program.parse();
