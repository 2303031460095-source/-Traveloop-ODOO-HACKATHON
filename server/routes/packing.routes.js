const express = require('express');

const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth.jwt');

const router = express.Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { trip_id, item_name, category, packed } = req.body || {};
    if (!trip_id || !item_name) return res.status(400).json({ error: { message: 'trip_id and item_name are required' } });

    const trip = (await pool.query('select user_id from trips where id=$1', [trip_id])).rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Trip not found' } });
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    const r = await pool.query(
      'insert into packing_items (trip_id,item_name,category,packed) values ($1,$2,$3,$4) returning *',
      [trip_id, item_name, category || 'general', Boolean(packed)]
    );

    res.status(201).json({ item: r.rows[0] });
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

    const r = await pool.query('select * from packing_items where trip_id=$1 order by created_at desc', [tripId]);
    res.json({ items: r.rows });
  } catch (e) {
    next(e);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = (await pool.query('select * from packing_items where id=$1', [id])).rows[0];
    if (!item) return res.status(404).json({ error: { message: 'Item not found' } });

    const trip = (await pool.query('select user_id from trips where id=$1', [item.trip_id])).rows[0];
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    const { item_name, category, packed } = req.body || {};
    const r = await pool.query(
      `update packing_items set 
        item_name=coalesce($1,item_name),
        category=coalesce($2,category),
        packed=coalesce($3,packed)
      where id=$4 returning *`,
      [item_name || null, category || null, typeof packed === 'boolean' ? packed : null, id]
    );

    res.json({ item: r.rows[0] });
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = (await pool.query('select * from packing_items where id=$1', [id])).rows[0];
    if (!item) return res.status(404).json({ error: { message: 'Item not found' } });

    const trip = (await pool.query('select user_id from trips where id=$1', [item.trip_id])).rows[0];
    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) return res.status(403).json({ error: { message: 'Forbidden' } });

    await pool.query('delete from packing_items where id=$1', [id]);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

