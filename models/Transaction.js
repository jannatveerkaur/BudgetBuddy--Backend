const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['Income','Expense'], required: true },
  category: { type: String, default: 'Other' },
  amount: { type: Number, required: true },
  date: { type: Date, required: true },
  description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', TransactionSchema);
