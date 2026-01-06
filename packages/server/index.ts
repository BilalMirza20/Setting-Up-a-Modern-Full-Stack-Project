import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';

dotenv.config();

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

const app = express();
app.use(express.json());
const port = process.env.PORT || 3000;

app.get('/', (req: Request, res: Response) => {
   res.send('Hello World!');
});

app.get('/api/hello', (req: Request, res: Response) => {
   res.json({ message: 'Hello World' });
});

app.post('/api/chat', async (req: Request, res: Response) => {
   const { prompt } = req.body;

   if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
   }

   const response = await client.chat.completions.create({
      model: 'openai/gpt-oss-120b',
      messages: [
         {
            role: 'user',
            content: prompt,
         },
      ],
      temperature: 0.2,
      max_completion_tokens: 100,
   });

   res.json({ message: response.choices[0]?.message?.content });
});

app.listen(port, () => {
   console.log(`Server is running on http://localhost:${port}`);
});
