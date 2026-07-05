// features/exchanges/exchanges.routes.js

const express = require('express');
const router = express.Router();
const exchangesController = require('./exchanges.controller');
const { requireAuth } = require('../../middleware/auth');
const { catchAsync } = require('../../middleware/errors');

// All exchange routes require auth — no browsing other people's exchanges
router.use(requireAuth);

router.post('/',                      catchAsync(exchangesController.propose));
router.get('/',                       catchAsync(exchangesController.getMyExchanges));
router.get('/:id',                    catchAsync(exchangesController.getById));
router.patch('/:id/status',           catchAsync(exchangesController.updateStatus));
router.post('/:id/review',            catchAsync(exchangesController.leaveReview));

module.exports = router;