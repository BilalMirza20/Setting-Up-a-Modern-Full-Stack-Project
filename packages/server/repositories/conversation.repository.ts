// Implementation detail
const conversations = new Map<string, any[]>();

export const conversationRepository = {
   getLastResponseId(conversationId: string) {
      return conversations.get(conversationId);
   },

   setLastResponseId(
      conversationId: string,
      history: any[],
      assistantMessage: string | null | undefined
   ) {
      history.push({ role: 'assistant', content: assistantMessage });
      conversations.set(conversationId, history);
   },
};

// For Openai

// const conversations = new Map<string, string>();

// export const conversationRepository = {
//    getLastResponseId(conversationId: string) {
//       return conversations.get(conversationId);
//    },

//    setLastResponseId(conversationId: string, responseId: string) {
//       conversations.set(conversationId, responseId);
//    },
// };
