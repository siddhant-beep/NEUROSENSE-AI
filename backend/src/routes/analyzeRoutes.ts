import { Router } from 'express';
import { analyzeTypingPattern } from '../services/analysisService';

const router = Router();

router.post('/analyze', async (req, res) => {
  try {
    res.json(await analyzeTypingPattern(req.body?.typingData));
  } catch (error) {
    if (error instanceof TypeError) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Analysis failed' });
    }
  }
});

export default router;
