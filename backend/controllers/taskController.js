const asyncHandler = require('express-async-handler');
const Task = require('../models/Task');
const User = require('../models/User');
const { ROLES } = require('../config/constants');

/**
 * Builds the Mongo filter that scopes a task list query to what the
 * requesting role is allowed to see:
 *  - admin:    everything
 *  - manager:  tasks belonging to their team, or tasks they personally created
 *  - employee: only tasks assigned to them
 */
const buildScopeFilter = (user) => {
  if (user.role === ROLES.ADMIN) return {};
  if (user.role === ROLES.MANAGER) {
    return { $or: [{ team: user._id }, { createdBy: user._id }] };
  }
  return { assignee: user._id };
};

// @desc    List tasks visible to the current user, with optional filters
// @route   GET /api/tasks?status=&priority=&assignee=&search=
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, assignee, search } = req.query;

  const filter = buildScopeFilter(req.user);
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignee) filter.assignee = assignee;
  if (search) filter.$text = { $search: search };

  const tasks = await Task.find(filter)
    .populate('assignee', 'name email role')
    .populate('createdBy', 'name email role')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: tasks.length, data: tasks });
});

// @desc    Get a single task
// @route   GET /api/tasks/:id
// @access  Private (must be within the caller's scope)
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignee', 'name email role')
    .populate('createdBy', 'name email role');

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  assertCanAccess(req.user, task);
  res.json({ success: true, data: task });
});

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private (admin, manager)
const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, assignee } = req.body;

  if (!title) {
    res.status(400);
    throw new Error('Title is required');
  }

  // Managers may only assign work to members of their own team.
  if (assignee && req.user.role === ROLES.MANAGER) {
    const assigneeUser = await User.findById(assignee);
    if (!assigneeUser || !assigneeUser.manager?.equals(req.user._id)) {
      res.status(403);
      throw new Error('You can only assign tasks to members of your team');
    }
  }

  // team = the manager that "owns" this task, used for scoping visibility
  let team = null;
  if (req.user.role === ROLES.MANAGER) {
    team = req.user._id;
  } else if (assignee) {
    const assigneeUser = await User.findById(assignee);
    team = assigneeUser?.manager || null;
  }

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    dueDate,
    assignee: assignee || null,
    createdBy: req.user._id,
    team,
  });

  const populated = await task.populate([
    { path: 'assignee', select: 'name email role' },
    { path: 'createdBy', select: 'name email role' },
  ]);

  res.status(201).json({ success: true, data: populated });
});

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private (admin, manager of the task's team, or the assignee for status-only updates)
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  assertCanAccess(req.user, task);

  const isEmployee = req.user.role === ROLES.EMPLOYEE;

  if (isEmployee) {
    // Employees may only move their own assigned task through its workflow status.
    if (!task.assignee || !task.assignee.equals(req.user._id)) {
      res.status(403);
      throw new Error('You can only update tasks assigned to you');
    }
    if (req.body.status) task.status = req.body.status;
  } else {
    const { title, description, status, priority, dueDate, assignee } = req.body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (assignee !== undefined) task.assignee = assignee || null;
  }

  const updated = await task.save();
  const populated = await updated.populate([
    { path: 'assignee', select: 'name email role' },
    { path: 'createdBy', select: 'name email role' },
  ]);

  res.json({ success: true, data: populated });
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private (admin, or the manager who owns the task's team)
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  if (req.user.role === ROLES.EMPLOYEE) {
    res.status(403);
    throw new Error('Employees cannot delete tasks');
  }

  assertCanAccess(req.user, task);

  await task.deleteOne();
  res.json({ success: true, message: 'Task removed' });
});

// Throws a 403 if `user` is not permitted to see/act on `task`
function assertCanAccess(user, task) {
  if (user.role === ROLES.ADMIN) return;

  if (user.role === ROLES.MANAGER) {
    const ownsTeam = task.team && task.team.equals(user._id);
    const isCreator = task.createdBy && task.createdBy.equals(user._id);
    if (!ownsTeam && !isCreator) {
      const err = new Error('Not authorized to access this task');
      err.statusCode = 403;
      throw err;
    }
    return;
  }

  // employee
  if (!task.assignee || !task.assignee.equals(user._id)) {
    const err = new Error('Not authorized to access this task');
    err.statusCode = 403;
    throw err;
  }
}

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };
