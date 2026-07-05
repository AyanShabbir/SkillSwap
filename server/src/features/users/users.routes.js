// features/users/users.routes.js

const express = require('express');
const router = express.Router();
const usersController = require('./users.controller');
const { requireAuth } = require('../../middleware/auth');
const { catchAsync } = require('../../middleware/errors');

router.get('/:id',           catchAsync(usersController.getProfile));
router.patch('/me/profile',  requireAuth, catchAsync(usersController.updateProfile));
router.patch('/me/location', requireAuth, catchAsync(usersController.updateLocation));

module.exports = router;