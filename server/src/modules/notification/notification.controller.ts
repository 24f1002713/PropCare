import { Request, Response } from 'express';
import * as notificationService from './notification.service';
import { success, error } from '../../utils/response';

export async function getNotifications(req: Request, res: Response) {
  try {
    const notifications = await notificationService.getUserNotifications(req.user!.userId);
    return success(res, notifications);
  } catch (err: any) {
    return error(res, err.message);
  }
}

export async function markRead(req: Request, res: Response) {
  try {
    await notificationService.markAsRead(req.params.id as string, req.user!.userId);
    return success(res, { message: 'Marked as read' });
  } catch (err: any) {
    return error(res, err.message);
  }
}

export async function markAllRead(req: Request, res: Response) {
  try {
    await notificationService.markAllAsRead(req.user!.userId);
    return success(res, { message: 'All marked as read' });
  } catch (err: any) {
    return error(res, err.message);
  }
}
