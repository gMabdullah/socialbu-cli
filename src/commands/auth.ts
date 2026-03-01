import { Command } from 'commander';
import * as readline from 'readline';
import { setApiKey, setBaseUrl, getBaseUrl, getConfigPathForDisplay } from '../config';

export function registerAuthCommands(program: Command): void {
  program
    .command('config')
    .description('View or set config (API key, base URL)')
    .option('--base-url <url>', 'Set API base URL (e.g. http://localhost:8000/api/v1)')
    .action((opts: { baseUrl?: string }) => {
      if (opts.baseUrl !== undefined) {
        setBaseUrl(opts.baseUrl);
        console.log('Base URL set to:', opts.baseUrl);
      } else {
        console.log('Current base URL:', getBaseUrl());
        console.log('Config file:', getConfigPathForDisplay());
        console.log('To set base URL: socialbu config --base-url <url>');
      }
    });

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
