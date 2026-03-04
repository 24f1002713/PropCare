import { Request, Response } from "express";
import * as ticketService from "./ticket.service";
import { success, error } from "../../utils/response";
import { TicketStatus, Priority } from "@prisma/client";

export async function create(req: Request, res: Response) {
  try {
    const files = req.files as Express.Multer.File[] | undefined;
    const ticket = await ticketService.createTicket(
      req.body,
      req.user!.userId,
      files,
    );
    return success(res, ticket, 201);
  } catch (err: any) {
    return error(res, err.message);
  }
}

export async function list(req: Request, res: Response) {
  try {
    const filters = {
      status: req.query.status as TicketStatus | undefined,
      priority: req.query.priority as Priority | undefined,
    };
    const tickets = await ticketService.getTickets(
      req.user!.userId,
      req.user!.role,
      filters,
    );
    return success(res, tickets);
  } catch (err: any) {
    return error(res, err.message);
  }
}

export async function getById(req: Request, res: Response) {
  try {
    const ticket = await ticketService.getTicketById(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
    );
    if (!ticket) return error(res, "Ticket not found", 404);
    return success(res, ticket);
  } catch (err: any) {
    return error(
      res,
      err.message,
      err.message === "Ticket not found" ? 404 : 403,
    );
  }
}

export async function assign(req: Request, res: Response) {
  try {
    const ticket = await ticketService.assignTicket(
      req.params.id as string,
      req.body.assigneeId as string,
      req.user!.userId,
    );
    return success(res, ticket);
  } catch (err: any) {
    return error(res, err.message);
  }
}

export async function updateStatus(req: Request, res: Response) {
  try {
    const ticket = await ticketService.updateStatus(
      req.params.id as string,
      req.body.status as TicketStatus,
      req.user!.userId,
    );
    return success(res, ticket);
  } catch (err: any) {
    return error(res, err.message);
  }
}

export async function updatePriority(req: Request, res: Response) {
  try {
    const ticket = await ticketService.updatePriority(
      req.params.id as string,
      req.body.priority as Priority,
      req.user!.userId,
    );
    return success(res, ticket);
  } catch (err: any) {
    return error(res, err.message);
  }
}

export async function dashboardStats(req: Request, res: Response) {
  try {
    const stats = await ticketService.getDashboardStats();
    return success(res, stats);
  } catch (err: any) {
    return error(res, err.message);
  }
}
