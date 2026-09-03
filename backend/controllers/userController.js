const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { ROLES } = require('../config/constants');

// @desc    List users (admin: everyone, manager: their team + themselves)
// @route   GET /api/users
// @access  Private (admin, manager)
const getUsers = asyncHandler(async (req, res) => {
  const filter = req.user.role === ROLES.ADMIN
    ? {}
    : { $or: [{ manager: req.user._id }, { _id: req.user._id }] };

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: users });
});

// @desc    Get a single user
// @route   GET /api/users/:id
// @access  Private (admin, manager of that user, or self)
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const isSelf = user._id.equals(req.user._id);
  const isManagerOfUser = user.manager && user.manager.equals(req.user._id);

  if (req.user.role !== ROLES.ADMIN && !isSelf && !isManagerOfUser) {
    res.status(403);
    throw new Error('Not authorized to view this user');
  }

  res.json({ success: true, data: user });
});

// @desc    Update a user's role, manager, or active status
// @route   PUT /api/users/:id
// @access  Private (admin only)
const updateUser = asyncHandler(async (req, res) => {
  const { role, manager, isActive, name } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (role && Object.values(ROLES).includes(role)) user.role = role;
  if (manager !== undefined) user.manager = manager || null;
  if (isActive !== undefined) user.isActive = isActive;
  if (name) user.name = name;

  const updated = await user.save();
  res.json({ success: true, data: updated.toSafeObject() });
});

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private (admin only)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user._id.equals(req.user._id)) {
    res.status(400);
    throw new Error('You cannot delete your own account');
  }

  await user.deleteOne();
  res.json({ success: true, message: 'User removed' });
});

module.exports = { getUsers, getUserById, updateUser, deleteUser };
