import Groq from 'groq-sdk';

const client = new Groq({
   apiKey: process.env.GROQ_API_KEY,
});

type GenerateTextOptions = {
   model?: string;
   prompt?: string;
   messages?: any[];
   instructions?: string;
   temperature?: number;
   maxTokens?: number;
};

type GenerateTextResult = {
   id: string;
   text: string;
};

export const llmClient = {
   async generateText({
      model = 'openai/gpt-oss-120b',
      prompt,
      messages,
      instructions,
      temperature = 0.2,
      maxTokens = 300,
   }: GenerateTextOptions): Promise<GenerateTextResult> {
      let finalMessages: any[] = messages || [];

      if (!messages && prompt) {
         finalMessages = [
            {
               role: 'system',
               content:
                  instructions ||
                  'You are a helpful assistant that summarizes product reviews clearly and concisely.',
            },
            {
               role: 'user',
               content: prompt,
            },
         ];
      }

      const payload: any = {
         model,
         messages: finalMessages,
         temperature,
         max_completion_tokens: maxTokens,
      };

      const response = await client.chat.completions.create(payload);

      return {
         id: response.id,
         text:
            response.choices[0]?.message?.content ||
            'AI did not return a summary',
      };
   },
};
