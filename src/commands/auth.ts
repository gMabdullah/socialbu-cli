import { Command } from 'commander';
import * as readline from 'readline';
import { setApiKey, getConfigPathForDisplay } from '../config';

export function registerAuthCommands(program: Command): void {
  program
    .command('login')
    .description('Store your API key (saved to ' + getConfigPathForDisplay() + ')')
    .option('-k, --api-key <key>', 'API key (otherwise prompted)')
    .action(async (opts: { apiKey?: string }) => {
      let apiKey = opts.apiKey;
      if (!apiKey) {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
        apiKey = await new Promise<string>((resolve) => {
          rl.question('API key: ', (answer) => {
            rl.close();
            resolve(answer.trim());
          });
        });
      }
      if (!apiKey) {
        console.error('Error: API key is required');
        process.exit(1);
      }
      setApiKey(apiKey);
      console.log('API key saved. You are logged in.');
    });

  program
    .command('logout')
    .description('Clear stored API key')
    .action(() => {
      setApiKey('');
      console.log('Logged out.');
    });
}
