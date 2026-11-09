const express = require('express');
const pool = require('./db');
const { validateItem, parseId, CATEGORIES } = require('./validate');

const router = express.Router();

// MySQL returns TINYINT(1); convert to a real boolean for the API
const toItem = (row) => ({ ...row, is_claimed: Boolean(row.is_claimed) });

const badRequest = (res, errors) =>
  res.status(400).json({ error: 'Validation failed', details: errors });

const notFound = (res, id) => res.status(404).json({ error: `Item with id ${id} not found` });

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM items WHERE id = ?', [id]);
  return rows[0];
}

// 1. GET /api/items  - all items (optional filters: ?category=keys&claimed=false)
router.get('/', async (req, res, next) => {
  try {
    const where = [];
    const params = [];

    if (req.query.category !== undefined) {
      if (!CATEGORIES.includes(req.query.category)) {
        return badRequest(res, [`category must be one of: ${CATEGORIES.join(', ')}`]);
      }
      where.push('category = ?');
      params.push(req.query.category);
    }
    if (req.query.claimed !== undefined) {
      if (!['true', 'false'].includes(req.query.claimed)) {
        return badRequest(res, ['claimed must be true or false']);
      }
      where.push('is_claimed = ?');
      params.push(req.query.claimed === 'true' ? 1 : 0);
    }

    const sql =
      'SELECT * FROM items' +
      (where.length ? ` WHERE ${where.join(' AND ')}` : '') +
      ' ORDER BY date_found DESC, id DESC';

    const [rows] = await pool.execute(sql, params);
    res.status(200).json(rows.map(toItem));
  } catch (err) {
    next(err);
  }
});

// 2. GET /api/items/:id  - single item
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return badRequest(res, ['id must be a positive integer']);

    const item = await findById(id);
    if (!item) return notFound(res, id);
    res.status(200).json(toItem(item));
  } catch (err) {
    next(err);
  }
});

// 3. POST /api/items  - create
router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = validateItem(req.body, false);
    if (errors.length) return badRequest(res, errors);

    const [result] = await pool.execute(
      `INSERT INTO items (name, description, category, location_found, date_found, is_claimed)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.description ?? null,
        data.category,
        data.location_found,
        data.date_found,
        data.is_claimed,
      ]
    );

    const created = await findById(result.insertId);
    res.status(201).location(`/api/items/${result.insertId}`).json(toItem(created));
  } catch (err) {
    next(err);
  }
});

// 4a. PUT /api/items/:id  - full update (all required fields must be sent)
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return badRequest(res, ['id must be a positive integer']);

    const { errors, data } = validateItem(req.body, false);
    if (errors.length) return badRequest(res, errors);

    const [result] = await pool.execute(
      `UPDATE items
          SET name = ?, description = ?, category = ?, location_found = ?, date_found = ?, is_claimed = ?
        WHERE id = ?`,
      [
        data.name,
        data.description ?? null,
        data.category,
        data.location_found,
        data.date_found,
        data.is_claimed,
        id,
      ]
    );
    if (result.affectedRows === 0) return notFound(res, id);

    res.status(200).json(toItem(await findById(id)));
  } catch (err) {
    next(err);
  }
});

// 4b. PATCH /api/items/:id  - partial update (e.g. mark as claimed)
router.patch('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return badRequest(res, ['id must be a positive integer']);

    const { errors, data } = validateItem(req.body, true);
    if (errors.length) return badRequest(res, errors);

    // Column names come from the validator's whitelist (never from user input)
    const columns = Object.keys(data);
    const setClause = columns.map((c) => `${c} = ?`).join(', ');
    const [result] = await pool.execute(`UPDATE items SET ${setClause} WHERE id = ?`, [
      ...columns.map((c) => data[c]),
      id,
    ]);
    if (result.affectedRows === 0) return notFound(res, id);

    res.status(200).json(toItem(await findById(id)));
  } catch (err) {
    next(err);
  }
});

// 5. DELETE /api/items/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return badRequest(res, ['id must be a positive integer']);

    const [result] = await pool.execute('DELETE FROM items WHERE id = ?', [id]);
    if (result.affectedRows === 0) return notFound(res, id);

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
