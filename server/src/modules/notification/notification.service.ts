import prisma from "../../lib/prisma";

export async function createNotification(data: {
  title: string;
  message: string;
  userId: string;
  link?: string;
}) {
  return prisma.notification.create({ data });
}

export async function notifyManagers(
  title: string,
  message: string,
  link?: string,
) {
  const managers = await prisma.user.findMany({
    where: { role: "MANAGER" },
    select: { id: true },
  });
  await prisma.notification.createMany({
    data: managers.map((m) => ({ title, message, userId: m.id, link })),
  });
}

export async function getUserNotifications(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function markAsRead(id: string, userId: string) {
  return prisma.notification.updateMany({
    where: { id, userId },
    data: { read: true },
  });
}

export async function markAllAsRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });
}
