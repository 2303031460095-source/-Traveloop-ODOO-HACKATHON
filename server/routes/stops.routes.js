const express = require('express');

const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth.jwt');

const router = express.Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { trip_id, city_name, country, arrival_date, departure_date, stop_order } = req.body || {};
    if (!trip_id || !city_name || !country || typeof stop_order !== 'number') {
      return res.status(400).json({ error: { message: 'trip_id, city_name, country, stop_order are required' } });
    }

    const tripQ = 'select user_id from trips where id=$1';
    const trip = (await pool.query(tripQ, [trip_id])).rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Trip not found' } });
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    const q = `insert into stops (trip_id, city_name, country, arrival_date, departure_date, stop_order) values ($1,$2,$3,$4,$5,$6) returning *`;
    const r = await pool.query(q, [trip_id, city_name, country, arrival_date || null, departure_date || null, stop_order]);
    res.status(201).json({ stop: r.rows[0] });
  } catch (e) {
    next(e);
  }
});

router.get('/:tripId', requireAuth, async (req, res, next) => {
  try {
    const { tripId } = req.params;
    const tripQ = 'select user_id from trips where id=$1';
    const trip = (await pool.query(tripQ, [tripId])).rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Trip not found' } });
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    const q = `select * from stops where trip_id=$1 order by stop_order asc`;
    const r = await pool.query(q, [tripId]);
    res.json({ stops: r.rows });
  } catch (e) {
    next(e);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { city_name, country, arrival_date, departure_date, stop_order } = req.body || {};

    const sQ = 'select * from stops where id=$1';
    const stop = (await pool.query(sQ, [id])).rows[0];
    if (!stop) return res.status(404).json({ error: { message: 'Stop not found' } });

    const tripQ = 'select user_id from trips where id=$1';
    const trip = (await pool.query(tripQ, [stop.trip_id])).rows[0];
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    const q = `update stops set 
      city_name = coalesce($1, city_name),
      country = coalesce($2, country),
      arrival_date = coalesce($3, arrival_date),
      departure_date = coalesce($4, departure_date),
      stop_order = coalesce($5, stop_order)
      where id=$6 returning *`;

    const r = await pool.query(q, [city_name || null, country || null, arrival_date || null, departure_date || null, stop_order ?? null, id]);
    res.json({ stop: r.rows[0] });
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const stop = (await pool.query('select * from stops where id=$1', [id])).rows[0];
    if (!stop) return res.status(404).json({ error: { message: 'Stop not found' } });

    const trip = (await pool.query('select user_id from trips where id=$1', [stop.trip_id])).rows[0];
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    await pool.query('delete from stops where id=$1', [id]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

