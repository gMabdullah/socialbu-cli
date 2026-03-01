/**
 * Hand-written notifications commands: tabular output and success messages.
 */

import { Command } from 'commander';
import * as api from '../api/generated/notifications';
import {
  printOutput,
  printJson,
  printSuccess,
  formatItemsTable,
  formatSummary,
  runWithErrorHandling,
} from './_base';
import { getOutputFormat } from '../context';

const NOTIFICATION_LIST_COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: 'Title' },
  { key: 'is_unread', label: 'Unread' },
  { key: 'created_at', label: 'Created' },
];

function formatNotificationList(data: unknown): string {
  return formatItemsTable(data, NOTIFICATION_LIST_COLUMNS, { totalLabel: 'Notifications' });
}

export function registerNotificationsCommands(program: Command): void {
  const cmd = program.command('notifications').description('Manage notifications');

  cmd
    .command('list')
    .description('List notifications')
    .option('--page <n>', 'Page number', '1')
    .action(async (opts: { page?: string }) => {
      await runWithErrorHandling(async () => {
        const result = await api.getNotifications({ params: { page: opts.page ?? '1' } } as any);
        printOutput(result, formatNotificationList);
        return result;
      });
    });

  cmd
    .command('unread')
    .description('List unread notifications')
    .action(async () => {
      await runWithErrorHandling(async () => {
        const result = await api.getUnreadNotifications({});
        printOutput(result, formatNotificationList);
        return result;
      });
    });

  cmd
    .command('get <id>')
    .description('Show notification details')
    .action(async (id: string) => {
      await runWithErrorHandling(async () => {
        const result = await api.getNotification({ id });
        if (getOutputFormat() === 'json') printJson(result);
        else console.log(formatSummary(result, ['id', 'title', 'body', 'is_unread', 'created_at', 'url']));
        return result;
      });
    });

  cmd
    .command('mark-read <id>')
    .description('Mark notification as read')
    .action(async (id: string) => {
      await runWithErrorHandling(async () => {
        await api.markAsRead({ id });
        printSuccess('Marked as read.');
      });
    });

  cmd
    .command('mark-unread <id>')
    .description('Mark notification as unread')
    .action(async (id: string) => {
      await runWithErrorHandling(async () => {
        await api.markAsUnread({ id });
        printSuccess('Marked as unread.');
      });
    });

  cmd
    .command('mark-all-read')
    .description('Mark all notifications as read')
    .action(async () => {
      await runWithErrorHandling(async () => {
        await api.markAllAsRead({});
        printSuccess('All notifications marked as read.');
      });
    });
}
