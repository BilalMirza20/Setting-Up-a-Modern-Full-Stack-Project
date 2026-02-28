import express from 'express';
import type { Request, Response } from 'express';
import { chatController } from './controllers/chat.controller';
import { reviewController } from './controllers/review.controller';

const router = express.Router();

router.get('/', (req: Request, res: Response) => {
   res.send('Hello World!');
});

router.get('/api/hello', (req: Request, res: Response) => {
   res.json({ message: 'Hello World' });
});

// Groq API
router.post('/api/chat', chatController.sendMessage);

// OPENAI API
// router.post('/api/chat', chatController.sendMessage);

router.get(
   ['/api/products/:id/reviews', '/api/products/:id/review'],
   reviewController.getReviews
);

router.post(
   [
      '/api/products/:id/reviews/summarize',
      '/api/products/:id/reviews/summarize',
   ],
   reviewController.summarizeReviews
);

export default router;
