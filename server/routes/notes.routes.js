const express = require('express');

const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth.jwt');

const router = express.Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { trip_id, content } = req.body || {};
    if (!trip_id || !content) return res.status(400).json({ error: { message: 'trip_id and content are required' } });

    const trip = (await pool.query('select user_id from trips where id=$1', [trip_id])).rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Trip not found' } });
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    const r = await pool.query('insert into notes (trip_id,content) values ($1,$2) returning *', [trip_id, content]);
    res.status(201).json({ note: r.rows[0] });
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

    const r = await pool.query('select * from notes where trip_id=$1 order by created_at desc', [tripId]);
    res.json({ notes: r.rows });
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const note = (await pool.query('select * from notes where id=$1', [id])).rows[0];
    if (!note) return res.status(404).json({ error: { message: 'Note not found' } });

    const trip = (await pool.query('select user_id from trips where id=$1', [note.trip_id])).rows[0];
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    await pool.query('delete from notes where id=$1', [id]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

