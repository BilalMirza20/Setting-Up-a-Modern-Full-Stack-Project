import { type Review } from '@prisma/client';
import { reviewRepository } from '../repositories/review.repository';
import Groq from 'groq-sdk';

// export const reviewService = {
//    async getReviews(productId: number): Promise<Review[]> {
//       return reviewRepository.getReviews(productId);
//    },

//    async summarizeReviews(productId: number): Promise<string> {
//       const reviews = await reviewRepository.getReviews(productId, 10);
//       const joinedReviews = reviews.map((r) => r.content).join('\n\n');
//       // Send the reviews to a LLM
//       const summary = 'This is a placeholder summary.';
//       return summary;
//    },
// };

export const reviewService = {
   async getReviews(productId: number): Promise<Review[]> {
      return reviewRepository.getReviews(productId);
   },

   async summarizeReviews(productId: number): Promise<string> {
      const reviews = await reviewRepository.getReviews(productId, 10);

      const joinedReviews = reviews.map((r) => r.content).join('\n\n');

      const prompt = `
      Summarize the following customer reviews into a short paragraph
      highlighting key themes, both positive and negative:

      ${joinedReviews}
      `;

      const response = await client.chat.completions.create({
         model: 'openai/gpt-oss-120b',
         messages: [
            {
               role: 'system',
               content:
                  'You are a helpful assistant that summarizes product reviews clearly and concisely.',
            },
            {
               role: 'user',
               content: prompt,
            },
         ],
         temperature: 0.2,
         max_completion_tokens: 500,
      });

      const summary = response.choices[0]?.message?.content;

      if (!summary) {
         throw new Error('AI did not return a summary');
      }

      return summary;
   },
};

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
