/**
 * Populates the database with one admin, one manager, two employees,
 * and a handful of tasks so the app is immediately explorable.
 * Run with: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Task = require('../models/Task');
const { ROLES, TASK_STATUS, TASK_PRIORITY } = require('../config/constants');

const run = async () => {
  await connectDB();

  await Promise.all([User.deleteMany({}), Task.deleteMany({})]);

  const admin = await User.create({
    name: 'Ava Admin',
    email: 'admin@example.com',
    password: 'password123',
    role: ROLES.ADMIN,
  });

  const manager = await User.create({
    name: 'Mia Manager',
    email: 'manager@example.com',
    password: 'password123',
    role: ROLES.MANAGER,
  });

  const [emp1, emp2] = await Promise.all([
    User.create({
      name: 'Ethan Employee',
      email: 'employee1@example.com',
      password: 'password123',
      role: ROLES.EMPLOYEE,
      manager: manager._id,
    }),
    User.create({
      name: 'Ella Employee',
      email: 'employee2@example.com',
      password: 'password123',
      role: ROLES.EMPLOYEE,
      manager: manager._id,
    }),
  ]);

  await Task.create([
    {
      title: 'Set up CI/CD pipeline',
      description: 'Configure GitHub Actions for lint, test and deploy stages.',
      status: TASK_STATUS.IN_PROGRESS,
      priority: TASK_PRIORITY.HIGH,
      assignee: emp1._id,
      createdBy: manager._id,
      team: manager._id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Design onboarding email flow',
      description: 'Draft the 3-part welcome email sequence for new signups.',
      status: TASK_STATUS.TODO,
      priority: TASK_PRIORITY.MEDIUM,
      assignee: emp2._id,
      createdBy: manager._id,
      team: manager._id,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Quarterly security audit',
      description: 'Review access logs and rotate stale credentials.',
      status: TASK_STATUS.TODO,
      priority: TASK_PRIORITY.URGENT,
      assignee: manager._id,
      createdBy: admin._id,
      team: manager._id,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
  ]);

  console.log('Seed complete. Demo accounts (password for all: password123):');
  console.log('  Admin:    admin@example.com');
  console.log('  Manager:  manager@example.com');
  console.log('  Employee: employee1@example.com');
  console.log('  Employee: employee2@example.com');

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
