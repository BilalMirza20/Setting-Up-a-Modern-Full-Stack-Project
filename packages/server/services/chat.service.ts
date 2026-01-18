import Groq from 'groq-sdk';
// import OpenAI from 'openai';
import { conversationRepository } from '../repositories/conversation.repository';

// Implement detail
const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
// const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

type ChatResponse = {
   id: string;
   //    message: string;
   assistantMessage: string | null | undefined;
};

// For OpenAi API
// type ChatResponse = {
//    id: string;
//    message: string;
// };

// Public interface
export const chatService = {
   async sendMessage(
      prompt: string,
      conversationId: string
   ): Promise<ChatResponse> {
      const history =
         conversationRepository.getLastResponseId(conversationId) || [];
      history.push({ role: 'user', content: prompt });
      const response = await client.chat.completions.create({
         model: 'openai/gpt-oss-120b',
         messages: history,
         max_completion_tokens: 200,
         temperature: 0.2,
      });

      const assistantMessage = response.choices[0]?.message.content;

      conversationRepository.setLastResponseId(
         conversationId,
         history,
         assistantMessage
      );

      return {
         id: response.id,
         assistantMessage: assistantMessage,
      };

      //   For Openai API
      //         const response = await client.responses.create({
      //   model: 'gpt-4o-mini',
      //            input: prompt,
      //   temperature: 0.2,
      //   max_output_tokens: 200,
      //   previous_response_id: conversationRepository.getLastResponseId(conversationId),
      //   });

      //   conversationRepository.getLastResponseId(conversationId, response.id)

      //   return {
      //      id: response.id,
      //      message: response.output_text,
      //   };
   },
};
