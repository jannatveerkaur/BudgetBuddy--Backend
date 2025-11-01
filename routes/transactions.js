const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Transaction = require('../models/Transaction');

// GET /api/transactions - list user's transactions
router.get('/', auth, async (req, res) => {
  try{
    const tx = await Transaction.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 });
    res.json(tx);
  }catch(e){ console.error(e); res.status(500).json({ message: 'Server error' }); }
});

// POST /api/transactions - create
router.post('/', auth, async (req, res) => {
  try{
    const { type, category, amount, date, description } = req.body;
    if(!type || !amount || !date) return res.status(400).json({ message: 'Missing fields' });
    const t = new Transaction({ user: req.user._id, type, category, amount, date, description });
    await t.save();
    res.json(t);
  }catch(e){ console.error(e); res.status(500).json({ message: 'Server error' }); }
});

// DELETE /api/transactions/:id
router.delete('/:id', auth, async (req, res) => {
  try{
    const t = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if(!t) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  }catch(e){ console.error(e); res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
