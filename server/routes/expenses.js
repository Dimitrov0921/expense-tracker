const express = require('express');
const controller = require('../controllers/expenseController');

const router = express.Router();

router.get('/', controller.getAllExpenses);
router.post('/', controller.createExpense);
router.delete('/:id', controller.deleteExpense);

module.exports = router;
