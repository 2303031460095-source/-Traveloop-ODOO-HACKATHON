const express = require('express');

const { pool } = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth.jwt');

const router = express.Router();

router.get('/analytics', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    // Total users, trips, and a rough top cities by stop count.
    const users = (await pool.query('select count(*)::int as total_users from users')).rows[0];
    const trips = (await pool.query('select count(*)::int as total_trips from trips')).rows[0];

    const topCities = await pool.query(
      `select city_name, count(*)::int as stop_count
       from stops
       group by city_name
       order by stop_count desc
       limit 10`
    );

    res.json({ users: users.total_users, trips: trips.total_trips, topCities: topCities.rows });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

