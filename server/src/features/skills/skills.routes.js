// features/skills/skills.routes.js

const express = require('express');
const router = express.Router();
const skillController = require('./skills.controller');
const { requireAuth } = require('../../middleware/auth');
const { catchAsync } = require('../../middleware/errors');

// Discovery — no auth needed to browse skills
router.get('/offers',              catchAsync(skillController.getOffersNearMe));
router.get('/offers/:id',          catchAsync(skillController.getOfferById));
router.get('/offers/user/:userId', catchAsync(skillController.getOffersByUser));

router.get('/requests',            catchAsync(skillController.getRequestsNearMe));

// Categories are public too
router.get('/categories',          catchAsync(skillController.getCategories));

// Posting and managing requires being logged in
router.post('/offers',             requireAuth, catchAsync(skillController.createOffer));
router.patch('/offers/:id',        requireAuth, catchAsync(skillController.updateOffer));
router.delete('/offers/:id',       requireAuth, catchAsync(skillController.deleteOffer));

router.post('/requests',                          requireAuth, catchAsync(skillController.createRequest));
router.patch('/requests/:id/fulfilled',           requireAuth, catchAsync(skillController.markRequestFulfilled));

module.exports = router;