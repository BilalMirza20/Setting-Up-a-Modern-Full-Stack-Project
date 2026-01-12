import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';
import OpenAI from 'openai';
import z from 'zod';
import { conversationRepository } from './repositories/conversation.repository';

dotenv.config();

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
// const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const app = express();
app.use(express.json());
const port = process.env.PORT || 3000;

app.get('/', (req: Request, res: Response) => {
   res.send('Hello World!');
});

app.get('/api/hello', (req: Request, res: Response) => {
   res.json({ message: 'Hello World' });
});

// Groq API
const chatSchema = z.object({
   prompt: z
      .string()
      .trim()
      .min(1, 'Prompt is required.')
      .max(1000, 'Prompt is too long (max 1000 characters'),
   conversationId: z.string().uuid(),
});

app.post('/api/chat', async (req: Request, res: Response) => {
   const parseResult = chatSchema.safeParse(req.body);

   if (!parseResult.success) {
      res.status(400).json(parseResult.error.format());
      return;
   }

   const { prompt, conversationId } = req.body;

   if (!prompt || !conversationId) {
      return res
         .status(400)
         .json({ error: 'prompt and conversationId required' });
   }

   try {
      const history =
         conversationRepository.getLastResponseId(conversationId) || [];
      history.push({ role: 'user', content: prompt });
      const response = await client.chat.completions.create({
         model: 'openai/gpt-oss-120b',
         messages: history,
      });

      const assistantMessage = response.choices[0]?.message.content;

      conversationRepository.setLastResponseId(
         conversationId,
         history,
         assistantMessage
      );

      res.json({ message: assistantMessage });
   } catch (error) {
      res.status(500).json({ error: 'Failed to generate a response.' });
   }
});

// OPENAI API

// app.post('/api/chat', async (req: Request, res: Response) => {
//    const parseResult = chatSchema.safeParse(req.body);

//    if (!parseResult.success) {
//       res.status(400).json(parseResult.error.format());
//       return;
//    }

//    try {
//       const { prompt, conversationId } = req.body;
//       const response = await client.responses.create({
//          model: 'gpt-4o-mini',
//          input: prompt,
//          temperature: 0.2,
//          max_output_tokens: 100,
//          previous_response_id: conversationRepository.getLastResponseId(conversationId),
//       });

//       conversationRepository.getLastResponseId(conversationId, response.id)

//       res.json({ message: response.output_text });
//    } catch (error) {
//       res.status(500).json({ error: 'Failed to generate a response.' });
//    }
// });

app.listen(port, () => {
   console.log(`Server is running on http://localhost:${port}`);
});
