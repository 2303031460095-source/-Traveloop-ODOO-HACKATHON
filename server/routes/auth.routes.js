const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { pool } = require('../db');

const router = express.Router();

router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: { message: 'name, email, password are required' } });
    }

    const hash = await bcrypt.hash(password, 10);

    const q = `insert into users (name, email, password) values ($1,$2,$3) returning id, name, email, created_at, role`;
    const r = await pool.query(q, [name, email.toLowerCase(), hash]);

    return res.status(201).json({
      user: r.rows[0],
      token: jwt.sign({ sub: r.rows[0].id, email: r.rows[0].email, role: r.rows[0].role }, process.env.JWT_ACCESS_SECRET, {
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '7d',
      }),
    });
  } catch (e) {
    // unique violation maps to 409
    if (String(e.code) === '23505') {
      return res.status(409).json({ error: { message: 'Email already exists' } });
    }
    return next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: { message: 'email and password are required' } });
    }

    const q = `select id, name, email, password, role, created_at from users where email = $1`;
    const r = await pool.query(q, [email.toLowerCase()]);
    const user = r.rows[0];

    if (!user) return res.status(401).json({ error: { message: 'Invalid credentials' } });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: { message: 'Invalid credentials' } });

    const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, process.env.JWT_ACCESS_SECRET, {
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '7d',
    });

    return res.json({ user: { id: user.id, name: user.name, email: user.email, created_at: user.created_at, role: user.role }, token });
  } catch (e) {
    return next(e);
  }
});

router.get('/profile', async (req, res, next) => {
  try {
    // expects requireAuth to set req.user
    const q = `select id, name, email, role, created_at from users where id = $1`;
    const r = await pool.query(q, [req.user.sub]);
    if (!r.rows[0]) return res.status(404).json({ error: { message: 'User not found' } });
    return res.json({ user: r.rows[0] });
  } catch (e) {
    return next(e);
  }
});

module.exports = router;

