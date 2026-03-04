import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.ticketImage.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();

  const password = await hashPassword('Demo@123');

  // Create users
  const tenant1 = await prisma.user.create({
    data: { email: 'tenant1@propcare.demo', password, name: 'Alice Johnson', role: 'TENANT', phone: '+1-555-0101' },
  });
  const tenant2 = await prisma.user.create({
    data: { email: 'tenant2@propcare.demo', password, name: 'Bob Williams', role: 'TENANT', phone: '+1-555-0102' },
  });
  const manager = await prisma.user.create({
    data: { email: 'manager@propcare.demo', password, name: 'Sarah Manager', role: 'MANAGER', phone: '+1-555-0200' },
  });
  const tech1 = await prisma.user.create({
    data: { email: 'tech1@propcare.demo', password, name: 'Mike Rivera', role: 'TECHNICIAN', phone: '+1-555-0301' },
  });
  const tech2 = await prisma.user.create({
    data: { email: 'tech2@propcare.demo', password, name: 'Priya Sharma', role: 'TECHNICIAN', phone: '+1-555-0302' },
  });

  console.log('✅ Users created');

  // Create tickets with varied statuses
  const tickets = await Promise.all([
    prisma.ticket.create({
      data: {
        title: 'Leaking faucet in kitchen',
        description: 'The kitchen faucet has been dripping constantly for the past two days. Water is pooling under the sink.',
        status: 'OPEN',
        priority: 'HIGH',
        category: 'Plumbing',
        unit: 'Apt 301',
        building: 'Sunrise Towers',
        creatorId: tenant1.id,
      },
    }),
    prisma.ticket.create({
      data: {
        title: 'Broken light in hallway',
        description: 'The ceiling light in the main hallway stopped working. Tried changing the bulb but it still does not turn on.',
        status: 'ASSIGNED',
        priority: 'MEDIUM',
        category: 'Electrical',
        unit: 'Apt 301',
        building: 'Sunrise Towers',
        creatorId: tenant1.id,
        assigneeId: tech1.id,
      },
    }),
    prisma.ticket.create({
      data: {
        title: 'AC not cooling properly',
        description: 'The air conditioning unit is running but not cooling the room. Temperature stays above 80°F even on max setting.',
        status: 'IN_PROGRESS',
        priority: 'URGENT',
        category: 'HVAC',
        unit: 'Apt 205',
        building: 'Maple Gardens',
        creatorId: tenant2.id,
        assigneeId: tech2.id,
      },
    }),
    prisma.ticket.create({
      data: {
        title: 'Front door lock is jammed',
        description: 'The deadbolt on the front door gets stuck when trying to lock. Need to jiggle the key multiple times.',
        status: 'DONE',
        priority: 'HIGH',
        category: 'General',
        unit: 'Apt 205',
        building: 'Maple Gardens',
        creatorId: tenant2.id,
        assigneeId: tech1.id,
      },
    }),
    prisma.ticket.create({
      data: {
        title: 'Water heater making loud noise',
        description: 'The water heater started making a banging/knocking noise, especially when hot water is running.',
        status: 'OPEN',
        priority: 'MEDIUM',
        category: 'Plumbing',
        unit: 'Apt 102',
        building: 'Sunrise Towers',
        creatorId: tenant1.id,
      },
    }),
    prisma.ticket.create({
      data: {
        title: 'Cracked window in bedroom',
        description: 'A crack appeared in the bedroom window. It spans about 6 inches diagonally. Cold air is leaking in.',
        status: 'ASSIGNED',
        priority: 'HIGH',
        category: 'General',
        unit: 'Apt 410',
        building: 'Maple Gardens',
        creatorId: tenant2.id,
        assigneeId: tech2.id,
      },
    }),
    prisma.ticket.create({
      data: {
        title: 'Garbage disposal not working',
        description: 'Kitchen garbage disposal stopped working entirely. No sound when switch is flipped. Checked reset button.',
        status: 'OPEN',
        priority: 'LOW',
        category: 'Electrical',
        unit: 'Apt 301',
        building: 'Sunrise Towers',
        creatorId: tenant1.id,
      },
    }),
    prisma.ticket.create({
      data: {
        title: 'Smoke detector beeping',
        description: 'Smoke detector in the living room beeps every 30 seconds. Battery was replaced but beeping continues.',
        status: 'DONE',
        priority: 'URGENT',
        category: 'Electrical',
        unit: 'Apt 205',
        building: 'Maple Gardens',
        creatorId: tenant2.id,
        assigneeId: tech1.id,
      },
    }),
  ]);

  console.log('✅ Tickets created');

  // Create activity logs for tickets
  for (const ticket of tickets) {
    await prisma.activity.create({
      data: {
        type: 'CREATED',
        message: `Ticket created`,
        ticketId: ticket.id,
        performedById: ticket.creatorId,
      },
    });

    if (ticket.assigneeId) {
      await prisma.activity.create({
        data: {
          type: 'ASSIGNED',
          message: `Ticket assigned`,
          metadata: { assigneeId: ticket.assigneeId },
          ticketId: ticket.id,
          performedById: manager.id,
        },
      });
    }

    if (ticket.status === 'IN_PROGRESS') {
      await prisma.activity.create({
        data: {
          type: 'STATUS_CHANGED',
          message: `Status changed from ASSIGNED to IN_PROGRESS`,
          metadata: { from: 'ASSIGNED', to: 'IN_PROGRESS' },
          ticketId: ticket.id,
          performedById: ticket.assigneeId!,
        },
      });
    }

    if (ticket.status === 'DONE') {
      await prisma.activity.create({
        data: {
          type: 'STATUS_CHANGED',
          message: `Status changed from IN_PROGRESS to DONE`,
          metadata: { from: 'IN_PROGRESS', to: 'DONE' },
          ticketId: ticket.id,
          performedById: ticket.assigneeId!,
        },
      });
    }
  }

  console.log('✅ Activities created');

  // Create sample notifications
  await prisma.notification.createMany({
    data: [
      { title: 'New Ticket', message: 'New ticket: Leaking faucet in kitchen', userId: manager.id, link: `/tickets/${tickets[0].id}` },
      { title: 'Assignment', message: "You've been assigned: Broken light in hallway", userId: tech1.id, link: `/tickets/${tickets[1].id}` },
      { title: 'In Progress', message: 'AC not cooling properly is now in progress', userId: tenant2.id, link: `/tickets/${tickets[2].id}` },
      { title: 'Resolved', message: 'Front door lock is jammed has been resolved', userId: tenant2.id, link: `/tickets/${tickets[3].id}`, read: true },
    ],
  });

  console.log('✅ Notifications created');
  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
