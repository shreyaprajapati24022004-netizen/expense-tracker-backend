const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:    { type: String, required: true, trim: true },
  amount:   { type: Number, required: true },
  type:     { type: String, enum: ['expense', 'income'], default: 'expense' },
  category: { type: String, required: true },
  date:     { type: Date, required: true },
  notes:    { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);