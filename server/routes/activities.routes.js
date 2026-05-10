const express = require('express');

const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth.jwt');

const router = express.Router();

function assertCanAccessTrip(req, tripId) {
  if (req.user.role === 'admin') return Promise.resolve();
  return pool.query('select user_id from trips where id=$1', [tripId]).then(r => {
    if (!r.rows[0]) throw Object.assign(new Error('Trip not found'), { statusCode: 404 });
    if (r.rows[0].user_id !== req.user.sub) throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
  });
}

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { stop_id, title, category, cost, duration, notes } = req.body || {};
    if (!stop_id || !title) return res.status(400).json({ error: { message: 'stop_id and title are required' } });

    const stop = (await pool.query('select trip_id from stops where id=$1', [stop_id])).rows[0];
    if (!stop) return res.status(404).json({ error: { message: 'Stop not found' } });
    await assertCanAccessTrip(req, stop.trip_id);

    const q = `insert into activities (stop_id,title,category,cost,duration,notes) values ($1,$2,$3,$4,$5,$6) returning *`;
    const r = await pool.query(q, [stop_id, title, category || 'general', cost ?? 0, duration ?? null, notes || null]);
    res.status(201).json({ activity: r.rows[0] });
  } catch (e) {
    next(e);
  }
});

router.get('/:stopId', requireAuth, async (req, res, next) => {
  try {
    const { stopId } = req.params;
    const stop = (await pool.query('select trip_id from stops where id=$1', [stopId])).rows[0];
    if (!stop) return res.status(404).json({ error: { message: 'Stop not found' } });
    await assertCanAccessTrip(req, stop.trip_id);

    const r = await pool.query('select * from activities where stop_id=$1 order by created_at desc', [stopId]);
    res.json({ activities: r.rows });
  } catch (e) {
    next(e);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const activity = (await pool.query('select * from activities where id=$1', [id])).rows[0];
    if (!activity) return res.status(404).json({ error: { message: 'Activity not found' } });

    const stop = (await pool.query('select trip_id from stops where id=$1', [activity.stop_id])).rows[0];
    await assertCanAccessTrip(req, stop.trip_id);

    const { title, category, cost, duration, notes } = req.body || {};
    const r = await pool.query(
      `update activities set
        title = coalesce($1,title),
        category = coalesce($2,category),
        cost = coalesce($3,cost),
        duration = coalesce($4,duration),
        notes = coalesce($5,notes)
      where id=$6 returning *`,
      [title || null, category || null, cost ?? null, duration ?? null, notes || null, id]
    );

    res.json({ activity: r.rows[0] });
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const activity = (await pool.query('select * from activities where id=$1', [id])).rows[0];
    if (!activity) return res.status(404).json({ error: { message: 'Activity not found' } });

    const stop = (await pool.query('select trip_id from stops where id=$1', [activity.stop_id])).rows[0];
    await assertCanAccessTrip(req, stop.trip_id);

    await pool.query('delete from activities where id=$1', [id]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

