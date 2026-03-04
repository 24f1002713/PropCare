import prisma from "../../lib/prisma";

export async function createActivity(data: {
  type:
    | "CREATED"
    | "ASSIGNED"
    | "STATUS_CHANGED"
    | "PRIORITY_CHANGED"
    | "COMMENT"
    | "IMAGE_ADDED";
  message: string;
  metadata?: any;
  ticketId: string;
  performedById: string;
}) {
  return prisma.activity.create({ data });
}

export async function getActivities(ticketId: string) {
  return prisma.activity.findMany({
    where: { ticketId },
    include: { performedBy: { select: { id: true, name: true, role: true } } },
    orderBy: { createdAt: "desc" },
  });
}
