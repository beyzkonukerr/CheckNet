import { ChatMessage } from '../types';
import { ChatContext } from '../hooks/useChatBot';
import { findBestMatch } from './chatKnowledgeBase';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY || '';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export class ChatService {
  /**
   * Get AI response using OpenAI API or fallback to rule-based
   */
  static async getAIResponse(
    userMessage: string,
    context: ChatContext,
    messageHistory: ChatMessage[]
  ): Promise<string> {
    // First, try to find a match in knowledge base
    const knowledgeMatch = findBestMatch(userMessage);
    if (knowledgeMatch && knowledgeMatch.score > 10) {
      return knowledgeMatch.entry.answer;
    }

    // If OpenAI API key is available, use it
    if (OPENAI_API_KEY && OPENAI_API_KEY.length > 0) {
      try {
        return await this.getOpenAIResponse(userMessage, context, messageHistory);
      } catch (error) {
        console.warn('OpenAI API error, falling back to rule-based:', error);
      }
    }

    // Fallback to rule-based responses
    return this.getRuleBasedResponse(userMessage, context);
  }

  /**
   * Get response from OpenAI API
   */
  private static async getOpenAIResponse(
    userMessage: string,
    context: ChatContext,
    messageHistory: ChatMessage[]
  ): Promise<string> {
    const systemPrompt = `Sen CheckNet adlı bir internet kesinti analiz platformunun yardımcı asistanısın. 
Kullanıcılara Türkçe olarak yardımcı ol. Platformun özellikleri:
- Kesinti bildirme
- Hız testi
- Kesinti haritası
- ISS karşılaştırma
- İstatistikler ve grafikler
- Favori ISS bildirimleri

Kullanıcı şu anda "${context.page}" sayfasında. Kısa, net ve yardımcı cevaplar ver. 
Eğer soru platformla ilgili değilse, nazikçe platform özelliklerini anlat.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...messageHistory.slice(-10).map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text,
      })),
      { role: 'user', content: userMessage },
    ];

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages,
        max_tokens: 300,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'Üzgünüm, bir hata oluştu.';
  }

  /**
   * Get rule-based response
   */
  private static getRuleBasedResponse(
    userMessage: string,
    context: ChatContext
  ): string {
    const lowerMessage = userMessage.toLowerCase();

    // Greetings
    if (/^(merhaba|selam|hey|hi|hello)/.test(lowerMessage)) {
      return `Merhaba! CheckNet platformunda size nasıl yardımcı olabilirim? ${context.page} sayfasındasınız.`;
    }

    // Help
    if (/^(yardım|help|nasıl|ne yapabilirim)/.test(lowerMessage)) {
      return `Size şu konularda yardımcı olabilirim:
• Kesinti bildirme işlemleri
• Hız testi yapma
• Haritada kesintileri görme
• ISS karşılaştırma
• İstatistikleri inceleme
• Favori bildirimlerini ayarlama

Hangi konuda yardıma ihtiyacınız var?`;
    }

    // Try knowledge base match
    const match = findBestMatch(userMessage);
    if (match) {
      return match.entry.answer;
    }

    // Default response
    return `Anladım. "${context.page}" sayfasındasınız. Size nasıl yardımcı olabilirim? 
Kesinti bildirme, hız testi, harita görüntüleme veya istatistikler hakkında sorularınızı sorabilirsiniz.`;
  }

  /**
   * Get quick response suggestions
   */
  static getQuickResponses(): string[] {
    return [
      'Kesinti nasıl bildirilir?',
      'Hız testi nasıl yapılır?',
      'Haritada kesintileri nasıl görürüm?',
      'Favori ISS bildirimleri nasıl ayarlanır?',
    ];
  }
}

