const express = require('express');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getTasks) // scoped per-role inside the controller
  .post(authorize(ROLES.ADMIN, ROLES.MANAGER), createTask);

router
  .route('/:id')
  .get(getTaskById)
  .put(updateTask) // employees allowed here for status-only updates; enforced in controller
  .delete(authorize(ROLES.ADMIN, ROLES.MANAGER), deleteTask);

module.exports = router;
