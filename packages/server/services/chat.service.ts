import fs from 'fs';
import path from 'path';
import Groq from 'groq-sdk';
import { conversationRepository } from '../repositories/conversation.repository';
import templete from '../prompts/chatbot.txt';

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Load park info
const parkInfo = fs.readFileSync(
   path.join(__dirname, '..', 'prompts', 'WonderWorld.md'),
   'utf-8'
);

// Build instructions
const instructions = templete.replace('{{parkInfo}}', parkInfo);

type ChatResponse = {
   id: string;
   assistantMessage: string | null | undefined;
};

export const chatService = {
   async sendMessage(
      prompt: string,
      conversationId: string
   ): Promise<ChatResponse> {
      // 1️⃣ Get conversation history (user + assistant only)
      const history =
         conversationRepository.getLastResponseId(conversationId) || [];

      // 2️⃣ Add user message
      history.push({ role: 'user', content: prompt });

      // 3️⃣ Inject instructions as SYSTEM message
      const response = await client.chat.completions.create({
         model: 'openai/gpt-oss-120b',
         messages: [{ role: 'system', content: instructions }, ...history],
         max_completion_tokens: 200,
         temperature: 0.2,
      });

      const assistantMessage = response.choices[0]?.message?.content;

      // 4️⃣ Store assistant reply
      conversationRepository.setLastResponseId(
         conversationId,
         history,
         assistantMessage
      );

      return {
         id: response.id,
         assistantMessage,
      };

      //   For Openai API
      //   const response = await client.responses.create({
      //   model: 'gpt-4o-mini',
      //   instructions,
      //   input: prompt,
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
