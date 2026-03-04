import { Role, TicketStatus, Priority } from "@prisma/client";
import prisma from "../../lib/prisma";
import { createActivity } from "../activity/activity.service";
import {
  createNotification,
  notifyManagers,
} from "../notification/notification.service";

export async function createTicket(
  data: {
    title: string;
    description: string;
    category?: string;
    unit?: string;
    building?: string;
    priority?: Priority;
  },
  creatorId: string,
  files?: Express.Multer.File[],
) {
  const ticket = await prisma.ticket.create({
    data: {
      title: data.title,
      description: data.description,
      category: data.category,
      unit: data.unit,
      building: data.building,
      priority: data.priority || "MEDIUM",
      creatorId,
      images: files?.length
        ? {
            create: files.map((f) => ({
              url: `/uploads/${f.filename}`,
              filename: f.originalname,
              mimeType: f.mimetype,
              size: f.size,
            })),
          }
        : undefined,
    },
    include: {
      images: true,
      creator: { select: { id: true, name: true, email: true } },
    },
  });

  await createActivity({
    type: "CREATED",
    message: `Ticket created by ${ticket.creator.name}`,
    ticketId: ticket.id,
    performedById: creatorId,
  });

  await notifyManagers(
    "New Maintenance Request",
    `New ticket: ${ticket.title}`,
    `/tickets/${ticket.id}`,
  );

  return ticket;
}

export async function getTickets(
  userId: string,
  role: Role,
  filters?: { status?: TicketStatus; priority?: Priority },
) {
  const where: any = {};

  if (role === "TENANT") where.creatorId = userId;
  else if (role === "TECHNICIAN") where.assigneeId = userId;

  if (filters?.status) where.status = filters.status;
  if (filters?.priority) where.priority = filters.priority;

  return prisma.ticket.findMany({
    where,
    include: {
      creator: { select: { id: true, name: true, email: true } },
      assignee: { select: { id: true, name: true, email: true } },
      images: true,
      _count: { select: { activities: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getTicketById(id: string, userId: string, role: Role) {
  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, name: true, email: true, role: true } },
      assignee: { select: { id: true, name: true, email: true, role: true } },
      images: true,
      activities: {
        include: {
          performedBy: { select: { id: true, name: true, role: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!ticket) throw new Error("Ticket not found");

  // Role-based access: tenants see only their own, technicians see only assigned
  if (role === "TENANT" && ticket.creatorId !== userId)
    throw new Error("Access denied");
  if (role === "TECHNICIAN" && ticket.assigneeId !== userId)
    throw new Error("Access denied");

  return ticket;
}

export async function assignTicket(
  ticketId: string,
  assigneeId: string,
  managerId: string,
) {
  const tech = await prisma.user.findUnique({ where: { id: assigneeId } });
  if (!tech || tech.role !== "TECHNICIAN")
    throw new Error("Invalid technician");

  const ticket = await prisma.$transaction(async (tx) => {
    const updated = await tx.ticket.update({
      where: { id: ticketId },
      data: { assigneeId, status: "ASSIGNED" },
      include: { assignee: { select: { id: true, name: true } } },
    });

    await tx.activity.create({
      data: {
        type: "ASSIGNED",
        message: `Assigned to ${tech.name}`,
        metadata: { assigneeId, assigneeName: tech.name },
        ticketId,
        performedById: managerId,
      },
    });

    await tx.notification.create({
      data: {
        title: "New Assignment",
        message: `You've been assigned: ${updated.title}`,
        userId: assigneeId,
        link: `/tickets/${ticketId}`,
      },
    });

    return updated;
  });

  return ticket;
}

const VALID_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["ASSIGNED"],
  ASSIGNED: ["IN_PROGRESS", "OPEN"],
  IN_PROGRESS: ["DONE", "ASSIGNED"],
  DONE: [],
};

export async function updateStatus(
  ticketId: string,
  newStatus: TicketStatus,
  userId: string,
) {
  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    include: { creator: { select: { id: true } } },
  });
  if (!ticket) throw new Error("Ticket not found");

  if (!VALID_TRANSITIONS[ticket.status].includes(newStatus)) {
    throw new Error(`Cannot transition from ${ticket.status} to ${newStatus}`);
  }

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.ticket.update({
      where: { id: ticketId },
      data: {
        status: newStatus,
        assigneeId: newStatus === "OPEN" ? null : undefined,
      },
    });

    await tx.activity.create({
      data: {
        type: "STATUS_CHANGED",
        message: `Status changed from ${ticket.status} to ${newStatus}`,
        metadata: { from: ticket.status, to: newStatus },
        ticketId,
        performedById: userId,
      },
    });

    return result;
  });

  // Notify relevant users (outside transaction — non-critical)
  if (newStatus === "IN_PROGRESS" || newStatus === "DONE") {
    await createNotification({
      title: newStatus === "DONE" ? "Ticket Resolved" : "Ticket In Progress",
      message: `${ticket.title} is now ${newStatus.replace("_", " ").toLowerCase()}`,
      userId: ticket.creator.id,
      link: `/tickets/${ticketId}`,
    });
    await notifyManagers(
      newStatus === "DONE" ? "Ticket Resolved" : "Status Update",
      `${ticket.title}: ${newStatus.replace("_", " ")}`,
      `/tickets/${ticketId}`,
    );
  }

  return updated;
}

export async function updatePriority(
  ticketId: string,
  priority: Priority,
  managerId: string,
) {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) throw new Error("Ticket not found");

  const updated = await prisma.ticket.update({
    where: { id: ticketId },
    data: { priority },
  });

  await createActivity({
    type: "PRIORITY_CHANGED",
    message: `Priority changed from ${ticket.priority} to ${priority}`,
    metadata: { from: ticket.priority, to: priority },
    ticketId,
    performedById: managerId,
  });

  if (ticket.assigneeId) {
    await createNotification({
      title: "Priority Changed",
      message: `Priority of "${ticket.title}" changed to ${priority}`,
      userId: ticket.assigneeId,
      link: `/tickets/${ticketId}`,
    });
  }

  return updated;
}

export async function getDashboardStats() {
  const [open, assigned, inProgress, done, total] = await Promise.all([
    prisma.ticket.count({ where: { status: "OPEN" } }),
    prisma.ticket.count({ where: { status: "ASSIGNED" } }),
    prisma.ticket.count({ where: { status: "IN_PROGRESS" } }),
    prisma.ticket.count({ where: { status: "DONE" } }),
    prisma.ticket.count(),
  ]);
  return { open, assigned, inProgress, done, total };
}
