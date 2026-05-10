const { pool } = require('../db');
const crypto = require('crypto');

function randomToken() {
  return crypto.randomBytes(16).toString('hex');
}

async function createTrip(req, res, next) {
  try {
    const { title, description, start_date, end_date, cover_image, is_public } = req.body || {};
    if (!title) return res.status(400).json({ error: { message: 'title is required' } });

    const public_token = is_public ? randomToken() : null;

    const q = `
      insert into trips (user_id, title, description, start_date, end_date, cover_image, is_public, public_token)
      values ($1,$2,$3,$4,$5,$6,$7,$8)
      returning *
    `;

    const r = await pool.query(q, [
      req.user.sub,
      title,
      description || null,
      start_date || null,
      end_date || null,
      cover_image || null,
      Boolean(is_public),
      public_token,
    ]);

    // ensure budgets row exists
    const tripId = r.rows[0].id;
    await pool.query('insert into budgets (trip_id) values ($1) on conflict (trip_id) do nothing', [tripId]);

    res.status(201).json({ trip: r.rows[0] });
  } catch (e) {
    return next(e);
  }
}

async function listTripsByUser(req, res, next) {
  try {
    const { userId } = req.params;
    // Allow users to see their own trips only, unless admin
    if (String(userId) !== String(req.user.sub) && req.user.role !== 'admin') {
      return res.status(403).json({ error: { message: 'Forbidden' } });
    }

    const q = `select * from trips where user_id = $1 order by created_at desc`;
    const r = await pool.query(q, [userId]);
    return res.json({ trips: r.rows });
  } catch (e) {
    return next(e);
  }
}

async function getTrip(req, res, next) {
  try {
    const { id } = req.params;
    const q = `select * from trips where id = $1`;
    const r = await pool.query(q, [id]);
    const trip = r.rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Trip not found' } });

    // Protect non-public trips
    if (!trip.is_public && req.user.role !== 'admin' && trip.user_id !== req.user.sub) {
      return res.status(403).json({ error: { message: 'Forbidden' } });
    }

    const stopsQ = `select * from stops where trip_id=$1 order by stop_order asc`;
    const stops = (await pool.query(stopsQ, [id])).rows;

    const budgetsQ = `select * from budgets where trip_id=$1`;
    const budgets = (await pool.query(budgetsQ, [id])).rows[0] || null;

    return res.json({ trip, stops, budgets });
  } catch (e) {
    return next(e);
  }
}

async function updateTrip(req, res, next) {
  try {
    const { id } = req.params;
    const { title, description, start_date, end_date, cover_image, is_public } = req.body || {};

    const q0 = `select * from trips where id=$1`;
    const t = await pool.query(q0, [id]);
    const trip = t.rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Trip not found' } });

    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) {
      return res.status(403).json({ error: { message: 'Forbidden' } });
    }

    let public_token = trip.public_token;
    if (is_public && !trip.is_public) public_token = randomToken();
    if (!is_public) public_token = null;

    const q = `
      update trips
      set title = coalesce($1,title),
          description = coalesce($2,description),
          start_date = coalesce($3,start_date),
          end_date = coalesce($4,end_date),
          cover_image = coalesce($5,cover_image),
          is_public = $6,
          public_token = $7
      where id=$8
      returning *
    `;

    const r = await pool.query(q, [title || null, description || null, start_date || null, end_date || null, cover_image || null, Boolean(is_public), public_token, id]);
    return res.json({ trip: r.rows[0] });
  } catch (e) {
    return next(e);
  }
}

async function deleteTrip(req, res, next) {
  try {
    const { id } = req.params;
    const q0 = `select * from trips where id=$1`;
    const t = await pool.query(q0, [id]);
    const trip = t.rows[0];
    if (!trip) return res.status(404).json({ error: { message: 'Trip not found' } });

    if (req.user.role !== 'admin' && trip.user_id !== req.user.sub) {
      return res.status(403).json({ error: { message: 'Forbidden' } });
    }

    await pool.query('delete from trips where id=$1', [id]);
    return res.json({ ok: true });
  } catch (e) {
    return next(e);
  }
}

module.exports = {
  createTrip,
  listTripsByUser,
  getTrip,
  updateTrip,
  deleteTrip,
};

