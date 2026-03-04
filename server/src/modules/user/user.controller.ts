import { Request, Response } from 'express';
import * as userService from './user.service';
import { success, error } from '../../utils/response';
import { Role } from '@prisma/client';

export async function getUsers(req: Request, res: Response) {
  try {
    const role = req.query.role as Role | undefined;
    const users = await userService.listUsers(role);
    return success(res, users);
  } catch (err: any) {
    return error(res, err.message);
  }
}

export async function getTechnicians(req: Request, res: Response) {
  try {
    const techs = await userService.listTechnicians();
    return success(res, techs);
  } catch (err: any) {
    return error(res, err.message);
  }
}
