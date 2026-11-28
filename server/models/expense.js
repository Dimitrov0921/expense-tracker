const pool = require('../db');

async function getAll() {
  const { rows } = await pool.query(
    'SELECT id, title, amount, category, created_at FROM expenses ORDER BY created_at DESC, id DESC'
  );
  return rows;
}

async function create(title, amount) {
  const { rows } = await pool.query(
    'INSERT INTO expenses (title, amount) VALUES ($1, $2) RETURNING id, title, amount, category, created_at',
    [title, amount]
  );
  return rows[0];
}

async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM expenses WHERE id = $1', [id]);
  return rowCount;
}

module.exports = { getAll, create, remove };
