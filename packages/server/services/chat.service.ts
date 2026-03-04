import fs from 'fs';
import path from 'path';
import { conversationRepository } from '../repositories/conversation.repository';
import templete from '../prompts/chatbot.txt';
import { llmClient } from '../llm/client';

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
      // 1️⃣ Get conversation history
      const history =
         conversationRepository.getLastResponseId(conversationId) || [];

      // 2️⃣ Add user message
      history.push({ role: 'user', content: prompt });

      // 3️⃣ Inject instructions as SYSTEM message
      const response = await llmClient.generateText({
         model: 'openai/gpt-oss-120b',
         messages: [{ role: 'system', content: instructions }, ...history],
         maxTokens: 200,
         temperature: 0.2,
      });

      // 4️⃣ Store assistant reply
      conversationRepository.setLastResponseId(
         conversationId,
         history,
         response.text
      );

      return {
         id: response.id,
         assistantMessage: response.text,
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
