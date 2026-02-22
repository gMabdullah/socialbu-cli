/** Generated from OpenAPI - do not edit manually */
import { Command } from 'commander';
import { printJson } from '../_base';
import * as api from '../../api/generated/notifications';

export function registerNotificationsSubcommands(cmd: Command): void {

  cmd.command('get-notifications')
    .description('Get notifications')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      const result = await api.getNotifications(args);
      printJson(result);
    });

  cmd.command('get-unread-notifications')
    .description('Get unread notifications')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      const result = await api.getUnreadNotifications(args);
      printJson(result);
    });

  cmd.command('get')
    .description('Find notification by ID')
    .argument('<id>', 'id')
    .option('--no-interactive', 'No prompts')
    .action(async (id, opts) => {
      const args: any = {};
      args.id = id;
      const result = await api.getNotification(args);
      printJson(result);
    });

  cmd.command('mark-as-read')
    .description('Mark a notification as read')
    .argument('<id>', 'id')
    .option('--no-interactive', 'No prompts')
    .action(async (id, opts) => {
      const args: any = {};
      args.id = id;
      const result = await api.markAsRead(args);
      printJson(result);
    });

  cmd.command('mark-as-unread')
    .description('Mark a notification as unread')
    .argument('<id>', 'id')
    .option('--no-interactive', 'No prompts')
    .action(async (id, opts) => {
      const args: any = {};
      args.id = id;
      const result = await api.markAsUnread(args);
      printJson(result);
    });

  cmd.command('mark-all-as-read')
    .description('Mark all notifications as read')
    .option('--no-interactive', 'No prompts')
    .action(async (opts) => {
      const args: any = {};
      const result = await api.markAllAsRead(args);
      printJson(result);
    });

}

export function registerNotificationsCommands(program: Command): void {
  const cmd = program.command('notifications').description('Notifications');
  registerNotificationsSubcommands(cmd);
}