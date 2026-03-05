import dayjs from 'dayjs';
import { PrismaClient, type Review } from '@prisma/client';

const prisma = new PrismaClient();

export const reviewRepository = {
   async getReviews(productId: number, limit?: number): Promise<Review[]> {
      return prisma.review.findMany({
         where: { productId },
         orderBy: { createdAt: 'desc' },
         take: limit,
      });
   },

   storeReviewSummary(productId: number, summary: string) {
      const now = new Date();
      const expiresAt = dayjs().add(7, 'days').toDate(); // To add 7 days to the current day and then we have to convert it to a regular javascript date object
      const data = {
         content: summary,
         // For expire date we have to do some date  computations and for that we are gonna use dayjs so we have to install it. so in the terminal bun add dayjs
         expiresAt,
         generatedAt: now,
         productId,
      };

      return prisma.summary.upsert({
         where: { productId },
         create: data,
         update: data,
      });
   },

   getReviewSummary(productId: number) {
      return prisma.summary.findUnique({
         where: { productId },
      });
   },
};
