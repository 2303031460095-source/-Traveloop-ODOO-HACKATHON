const express = require('express');

const { requireAuth } = require('../middleware/auth.jwt');
const { createTrip, listTripsByUser, getTrip, updateTrip, deleteTrip } = require('../controllers/trips.controller');

const router = express.Router();

router.post('/', requireAuth, createTrip);
router.get('/:userId', requireAuth, listTripsByUser);
router.get('/by-id/:id', requireAuth, getTrip); // avoids conflict with /:userId
router.put('/by-id/:id', requireAuth, updateTrip);
router.delete('/by-id/:id', requireAuth, deleteTrip);

module.exports = router;

