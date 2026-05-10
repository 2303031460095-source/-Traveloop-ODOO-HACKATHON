const express = require('express');

const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth.jwt');

const router = express.Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { trip_id, hotel_cost, transport_cost, activity_cost, food_cost, shopping_cost } = req.body || {};
    if (!trip_id) return res.status(400).json({ error: { message: 'trip_id is required' } });

    const trip = (await pool.query('select user_id from trips where id=$1', [trip_id])).rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Trip not found' } });
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    const total_cost = (hotel_cost || 0) + (transport_cost || 0) + (activity_cost || 0) + (food_cost || 0) + (shopping_cost || 0);

    const q = `
      insert into budgets (trip_id, hotel_cost, transport_cost, activity_cost, food_cost, shopping_cost, total_cost)
      values ($1,$2,$3,$4,$5,$6,$7)
      on conflict (trip_id) do update set
        hotel_cost=excluded.hotel_cost,
        transport_cost=excluded.transport_cost,
        activity_cost=excluded.activity_cost,
        food_cost=excluded.food_cost,
        shopping_cost=excluded.shopping_cost,
        total_cost=excluded.total_cost
      returning *
    `;

    const r = await pool.query(q, [trip_id, hotel_cost || 0, transport_cost || 0, activity_cost || 0, food_cost || 0, shopping_cost || 0, total_cost]);
    res.status(201).json({ budget: r.rows[0] });
  } catch (e) {
    next(e);
  }
});

router.get('/:tripId', requireAuth, async (req, res, next) => {
  try {
    const { tripId } = req.params;
    const trip = (await pool.query('select user_id from trips where id=$1', [tripId])).rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Trip not found' } });
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    const r = await pool.query('select * from budgets where trip_id=$1', [tripId]);
    res.json({ budget: r.rows[0] || null });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

