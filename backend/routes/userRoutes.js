const express = require('express');
const { getUsers, getUserById, updateUser, deleteUser } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(protect); // every route below requires a valid token

router.get('/', authorize(ROLES.ADMIN, ROLES.MANAGER), getUsers);
router.get('/:id', getUserById); // fine-grained check happens inside the controller
router.put('/:id', authorize(ROLES.ADMIN), updateUser);
router.delete('/:id', authorize(ROLES.ADMIN), deleteUser);

module.exports = router;
