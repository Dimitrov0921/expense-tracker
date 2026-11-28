const expenseModel = require('../models/expense');

async function getAllExpenses(req, res) {
  try {
    const expenses = await expenseModel.getAll();
    res.status(200).json(expenses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function createExpense(req, res) {
  try {
    const body = req.body || {};
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const amount = body.amount;
    // NUMERIC(12,2) stores cents; reject sub-cent precision instead of letting Postgres round it.
    const validAmount =
      typeof amount === 'number' &&
      Number.isFinite(amount) &&
      amount >= 0.01 &&
      amount <= 9999999999.99 &&
      Number(amount.toFixed(2)) === amount;

    if (!title || !validAmount) {
      return res.status(400).json({ error: 'title must be non-empty and amount must be a positive number with at most 2 decimal places' });
    }

    const created = await expenseModel.create(title, amount);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function deleteExpense(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'id must be an integer' });
    }

    const rowCount = await expenseModel.remove(id);
    if (rowCount === 0) {
      return res.status(404).json({ error: 'expense not found' });
    }
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { getAllExpenses, createExpense, deleteExpense };
