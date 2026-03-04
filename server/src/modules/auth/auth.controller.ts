import { Request, Response } from 'express';
import * as authService from './auth.service';
import { success, error } from '../../utils/response';

export async function register(req: Request, res: Response) {
  try {
    const result = await authService.registerUser(req.body);
    return success(res, result, 201);
  } catch (err: any) {
    return error(res, err.message);
  }
}

export async function login(req: Request, res: Response) {
  try {
    const result = await authService.loginUser(req.body.email, req.body.password);
    return success(res, result);
  } catch (err: any) {
    return error(res, err.message, 401);
  }
}

export async function me(req: Request, res: Response) {
  try {
    const user = await authService.getMe(req.user!.userId);
    return success(res, user);
  } catch (err: any) {
    return error(res, err.message);
  }
}
