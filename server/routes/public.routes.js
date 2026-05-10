const express = require('express');

const { pool } = require('../db');

const router = express.Router();

// Get all public trips for Explore page
router.get('/trips', async (req, res, next) => {
  try {
    const r = await pool.query('select t.*, u.name as author_name from trips t join users u on t.user_id = u.id where t.is_public=true order by t.created_at desc limit 20');
    res.json({ trips: r.rows });
  } catch (e) {
    next(e);
  }
});

// Public read-only trip
router.get('/trip/:publicToken', async (req, res, next) => {
  try {
    const { publicToken } = req.params;

    const trip = (await pool.query('select * from trips where public_token=$1 and is_public=true', [publicToken])).rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Public trip not found' } });

    const stops = (await pool.query('select * from stops where trip_id=$1 order by stop_order asc', [trip.id])).rows;
    const activities = await pool.query(
      `select a.* from activities a
       join stops s on s.id=a.stop_id
       where s.trip_id=$1
       order by a.created_at desc`,
      [trip.id]
    );

    const budgets = (await pool.query('select * from budgets where trip_id=$1', [trip.id])).rows[0] || null;
    const notes = (await pool.query('select * from notes where trip_id=$1 order by created_at desc', [trip.id])).rows;

    res.json({ trip, stops, activities: activities.rows, budgets, notes });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

