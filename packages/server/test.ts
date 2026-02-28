import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
   try {
      const reviews = await prisma.review.findMany({
         where: { productId: 1 },
      });
      console.log('SUCCESS:', reviews);
   } catch (e) {
      console.error('PRISMA ERROR:', e);
   }
}

main();
