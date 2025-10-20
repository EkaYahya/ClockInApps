const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Create a default company
  const company = await prisma.company.upsert({
    where: { id: 'default-company' },
    update: {},
    create: {
      id: 'default-company',
      name: 'ConnectTeam Demo',
      description: 'Demo company for ConnectTeam Clone',
    },
  });

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@connectteam.com' },
    update: {},
    create: {
      email: 'admin@connectteam.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  });

  // Create manager user
  const managerPassword = await bcrypt.hash('manager123', 10);
  const manager = await prisma.user.upsert({
    where: { email: 'manager@connectteam.com' },
    update: {},
    create: {
      email: 'manager@connectteam.com',
      password: managerPassword,
      firstName: 'Manager',
      lastName: 'User',
      role: 'MANAGER',
    },
  });

  // Create employee users
  const employee1Password = await bcrypt.hash('employee123', 10);
  const employee1 = await prisma.user.upsert({
    where: { email: 'employee1@connectteam.com' },
    update: {},
    create: {
      email: 'employee1@connectteam.com',
      password: employee1Password,
      firstName: 'John',
      lastName: 'Doe',
      role: 'EMPLOYEE',
    },
  });

  const employee2Password = await bcrypt.hash('employee123', 10);
  const employee2 = await prisma.user.upsert({
    where: { email: 'employee2@connectteam.com' },
    update: {},
    create: {
      email: 'employee2@connectteam.com',
      password: employee2Password,
      firstName: 'Jane',
      lastName: 'Smith',
      role: 'EMPLOYEE',
    },
  });

  const employee3Password = await bcrypt.hash('employee123', 10);
  const employee3 = await prisma.user.upsert({
    where: { email: 'employee3@connectteam.com' },
    update: {},
    create: {
      email: 'employee3@connectteam.com',
      password: employee3Password,
      firstName: 'Bob',
      lastName: 'Johnson',
      role: 'EMPLOYEE',
    },
  });

  // Create teams
  const team1 = await prisma.team.create({
    data: {
      name: 'Frontend Team',
      description: 'Frontend development team',
      color: '#3B82F6',
      companyId: company.id,
      creatorId: admin.id,
    },
  });

  const team2 = await prisma.team.create({
    data: {
      name: 'Backend Team',
      description: 'Backend development team',
      color: '#10B981',
      companyId: company.id,
      creatorId: admin.id,
    },
  });

  // Add team members
  await prisma.teamMember.createMany({
    data: [
      { teamId: team1.id, userId: manager.id },
      { teamId: team1.id, userId: employee1.id },
      { teamId: team1.id, userId: employee2.id },
      { teamId: team2.id, userId: manager.id },
      { teamId: team2.id, userId: employee3.id },
    ],
  });

  // Create sample shifts
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);

  const dayAfterTomorrow = new Date();
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
  dayAfterTomorrow.setHours(9, 0, 0, 0);

  const shift1 = await prisma.shift.create({
    data: {
      title: 'Morning Shift',
      description: 'Regular morning shift',
      startTime: tomorrow,
      endTime: new Date(tomorrow.getTime() + 8 * 60 * 60 * 1000), // 8 hours later
      location: 'Office',
      locationLat: 40.7128,
      locationLng: -74.0060,
      color: '#3B82F6',
      creatorId: manager.id,
      teamId: team1.id,
    },
  });

  const shift2 = await prisma.shift.create({
    data: {
      title: 'Evening Shift',
      description: 'Regular evening shift',
      startTime: dayAfterTomorrow,
      endTime: new Date(dayAfterTomorrow.getTime() + 8 * 60 * 60 * 1000), // 8 hours later
      location: 'Remote',
      color: '#10B981',
      creatorId: manager.id,
      teamId: team2.id,
    },
  });

  // Assign users to shifts
  await prisma.shiftAssignment.createMany({
    data: [
      { shiftId: shift1.id, userId: employee1.id },
      { shiftId: shift1.id, userId: employee2.id },
      { shiftId: shift2.id, userId: employee3.id },
    ],
  });

  // Create sample tasks
  const task1 = await prisma.task.create({
    data: {
      title: 'Implement user authentication',
      description: 'Add JWT-based authentication to the application',
      status: 'COMPLETED',
      priority: 'HIGH',
      creatorId: manager.id,
      assigneeId: employee1.id,
      teamId: team1.id,
    },
  });

  const task2 = await prisma.task.create({
    data: {
      title: 'Design mobile-first UI',
      description: 'Create responsive design optimized for mobile devices',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
      creatorId: manager.id,
      assigneeId: employee2.id,
      teamId: team1.id,
    },
  });

  const task3 = await prisma.task.create({
    data: {
      title: 'Set up database schema',
      description: 'Create Prisma schema for all data models',
      status: 'COMPLETED',
      priority: 'HIGH',
      creatorId: manager.id,
      assigneeId: employee3.id,
      teamId: team2.id,
    },
  });

  // Create sample chats
  const chat1 = await prisma.chat.create({
    data: {
      isPrivate: true,
    },
  });

  const chat2 = await prisma.chat.create({
    data: {
      name: 'Frontend Team',
      isPrivate: false,
    },
  });

  // Add chat members
  await prisma.chatMember.createMany({
    data: [
      { chatId: chat1.id, userId: manager.id },
      { chatId: chat1.id, userId: employee1.id },
      { chatId: chat2.id, userId: manager.id },
      { chatId: chat2.id, userId: employee1.id },
      { chatId: chat2.id, userId: employee2.id },
    ],
  });

  // Create sample messages
  await prisma.message.create({
    data: {
      content: 'Welcome to the team!',
      chatId: chat1.id,
      senderId: manager.id,
    },
  });

  await prisma.message.create({
    data: {
      content: 'Thanks! Excited to be here.',
      chatId: chat1.id,
      senderId: employee1.id,
    },
  });

  await prisma.message.create({
    data: {
      content: 'Let\'s discuss the UI design in our next meeting.',
      chatId: chat2.id,
      senderId: manager.id,
    },
  });

  // Create sample knowledge posts
  await prisma.knowledge.create({
    data: {
      title: 'Getting Started with ConnectTeam',
      content: 'This guide will help you get started with using ConnectTeam for workforce management...',
      category: 'Getting Started',
      tags: ['onboarding', 'tutorial', 'guide'],
      authorId: admin.id,
    },
  });

  await prisma.knowledge.create({
    data: {
      title: 'Mobile App Features',
      content: 'ConnectTeam\'s mobile app provides all the features you need to manage your workforce on the go...',
      category: 'Mobile',
      tags: ['mobile', 'app', 'features'],
      authorId: admin.id,
    },
  });

  await prisma.knowledge.create({
    data: {
      title: 'Time Clock Best Practices',
      content: 'To ensure accurate time tracking, follow these best practices when using the time clock feature...',
      category: 'Time Tracking',
      tags: ['time clock', 'best practices', 'tracking'],
      authorId: manager.id,
    },
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });