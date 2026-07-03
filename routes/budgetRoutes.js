const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');

// GET all budgets with actual spending
router.get('/', protect, async (req, res) => {
  try {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    const budgets = await Budget.find({ user: req.user._id, month, year });
    const expenses = await Expense.find({
      user: req.user._id,
      type: 'expense',
      date: {
        $gte: new Date(year, month, 1),
        $lte: new Date(year, month + 1, 0),
      },
    });
    const result = budgets.map(b => {
      const spent = expenses
        .filter(e => e.category === b.category)
        .reduce((sum, e) => sum + e.amount, 0);
      return { ...b.toObject(), spent, remaining: b.limit - spent };
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// SET or UPDATE budget
router.post('/', protect, async (req, res) => {
  try {
    const { category, limit } = req.body;
    const now = new Date();
    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, category, month: now.getMonth(), year: now.getFullYear() },
      { limit },
      { upsert: true, new: true }
    );
    res.json(budget);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE budget
router.delete('/:id', protect, async (req, res) => {
  try {
    await Budget.findByIdAndDelete(req.params.id);
    res.json({ message: 'Budget deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;