import { Role } from "@prisma/client";
import prisma from "../../lib/prisma";

export async function listUsers(role?: Role) {
  return prisma.user.findMany({
    where: role ? { role } : undefined,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      phone: true,
      createdAt: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function listTechnicians() {
  return prisma.user.findMany({
    where: { role: "TECHNICIAN" },
    select: { id: true, email: true, name: true, phone: true },
    orderBy: { name: "asc" },
  });
}
