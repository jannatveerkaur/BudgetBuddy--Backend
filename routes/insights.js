const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const { Configuration, OpenAIApi } = require('openai');

// POST /api/insights -> returns AI-generated advice (server-side) OR heuristic if OpenAI key not configured
router.get('/', auth, async (req, res) => {
  try{
    const tx = await Transaction.find({ user: req.user._id });
    // basic heuristic summary
    const now = new Date();
    const last30 = tx.filter(t => (now - new Date(t.date)) <= (1000*60*60*24*30) && t.type !== 'Income');
    const catMap = {};
    last30.forEach(t => { const c = t.category || 'Other'; catMap[c] = (catMap[c]||0) + Number(t.amount||0); });
    const cats = Object.entries(catMap).sort((a,b)=>b[1]-a[1]);
    let advice = '';

    // If OPENAI configured, call it for richer advice
    if(process.env.OPENAI_API_KEY){
      try{
        const cfg = new Configuration({ apiKey: process.env.OPENAI_API_KEY });
        const client = new OpenAIApi(cfg);
        const prompt = `User spending summary in last 30 days:\n${cats.map(c=>`${c[0]}: ${c[1]}`).join('\n')}\nProvide a concise money-saving tip and one specific action the user can take.`;
        const response = await client.createChatCompletion({ model: 'gpt-4o-mini', messages:[{role:'user', content:prompt}], max_tokens:200 });
        advice = response.data.choices?.[0]?.message?.content || '';
      }catch(e){ console.error('OpenAI error', e); }
    }

    // fallback heuristic
    if(!advice){
      if(cats.length===0) advice = 'No expense data in the last 30 days. Add transactions to get personalized tips.';
      else {
        const top = cats[0][0];
        advice = `You spent more on ${top} in the last 30 days. Consider reducing frequency or switching to cheaper options (e.g., meal prepping for food).`;
      }
    }

    res.json({ advice, categories: cats });
  }catch(e){ console.error(e); res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
