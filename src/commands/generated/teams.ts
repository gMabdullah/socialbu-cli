/** Generated from OpenAPI - do not edit manually */
import { Command } from 'commander';
import { printJson } from '../_base';
import * as api from '../../api/generated/teams';

export function registerTeamsSubcommands(cmd: Command): void {

  cmd.command('list')
    .description('Get your teams')
    .option('--type <value>', 'type')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      args.params = { type: (opts as any).type };
      const result = await api.getTeams(args);
      printJson(result);
    });

  cmd.command('create')
    .description('Create a new team.')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}
      const result = await api.createTeam(args);
      printJson(result);
    });

  cmd.command('update')
    .description('Update team')
    .argument('<teamId>', 'teamId')
    .option('--data <json>', 'Request body (JSON)')
    .option('--no-interactive', 'No prompts')
    .action(async (teamId, opts) => {
      const args: any = {};
      args.teamId = teamId;
      if ((opts as any).data) try { args.data = JSON.parse((opts as any).data); } catch (_) {}
      const result = await api.updateTeam(args);
      printJson(result);
    });

  cmd.command('delete')
    .description('Deletes team.')
    .argument('<teamId>', 'teamId')
    .option('--no-interactive', 'No prompts')
    .action(async (teamId, opts) => {
      const args: any = {};
      args.teamId = teamId;
      const result = await api.deleteTeam(args);
      printJson(result);
    });

}

export function registerTeamsCommands(program: Command): void {
  const cmd = program.command('teams').description('Team');
  registerTeamsSubcommands(cmd);
}