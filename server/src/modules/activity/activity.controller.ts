import { Request, Response } from "express";
import * as activityService from "./activity.service";
import { success, error } from "../../utils/response";

export async function getTicketActivities(req: Request, res: Response) {
  try {
    const activities = await activityService.getActivities(
      req.params.id as string,
    );
    return success(res, activities);
  } catch (err: any) {
    return error(res, err.message);
  }
}
