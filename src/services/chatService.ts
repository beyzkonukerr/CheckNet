import { ChatMessage } from '../types';
import { ChatContext } from '../hooks/useChatBot';
import { findBestMatch, chatKnowledgeBase, calculateSimilarity, ispCustomerServices } from './chatKnowledgeBase';
import { OutageService } from './outageService';
import { ISP } from '../types';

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
    // Check if message contains ISP name (even without customer service keywords)
    const ispFromMessage = this.extractISPFromMessage(userMessage);
    
    // If ISP name is found, provide customer service info (fuzzy matching for ISP names)
    if (ispFromMessage) {
      // If customer service keywords are present, provide direct answer
      if (this.isCustomerServiceQuestion(userMessage)) {
        return this.getISPCustomerService(ispFromMessage);
      }
      
      // If just ISP name is mentioned, suggest customer service info
      return `"${ispFromMessage}" hakkında bilgi mi arıyorsunuz? Size ${ispFromMessage} müşteri hizmetleri bilgilerini sağlayabilirim:\n\n${this.getISPCustomerService(ispFromMessage)}`;
    }

    // Check for customer service questions (without ISP name in message)
    if (this.isCustomerServiceQuestion(userMessage)) {
      const userISP = await this.getUserISP();
      if (userISP) {
        return `${userISP} müşteri hizmetlerine ulaşmak ister misiniz? Size ${userISP} müşteri hizmetleri bilgilerini sağlayabilirim.\n\n${this.getISPCustomerService(userISP)}`;
      }

      return `Hangi ISS ile sorun yaşıyorsunuz? Size o ISS'nin müşteri hizmetleri bilgilerini sağlayabilirim.\n\nMevcut ISS'ler:\n• Türk Telekom\n• Vodafone\n• Superonline\n• Turkcell Superbox\n• D-Smart\n• Uydunet\n• Millenicom\n\nLütfen hangi ISS'nin müşteri hizmetlerine ulaşmak istediğinizi belirtin.`;
    }

    // First, try to find a match in knowledge base with typo tolerance
    const knowledgeMatch = findBestMatch(userMessage);
    
    if (knowledgeMatch) {
      // If confidence is high, return direct answer
      if (knowledgeMatch.confidence === 'high' && knowledgeMatch.score >= 15) {
        return knowledgeMatch.entry.answer;
      }
      
      // If confidence is medium or we have a suggestion, provide answer with suggestion
      if (knowledgeMatch.confidence === 'medium' || knowledgeMatch.suggestedQuestion) {
        let response = knowledgeMatch.entry.answer;
        
        if (knowledgeMatch.suggestedQuestion) {
          response += `\n\n💡 Bunu mu demek istediniz: "${knowledgeMatch.suggestedQuestion}"?`;
        } else if (knowledgeMatch.confidence === 'medium') {
          response += `\n\n💡 Daha fazla yardım için sorunuzu daha detaylı sorabilirsiniz.`;
        }
        
        return response;
      }
      
      // Low confidence but still a match
      if (knowledgeMatch.score >= 8) {
        return `${knowledgeMatch.entry.answer}\n\n💡 Eğer bu cevap sorunuzu karşılamadıysa, lütfen sorunuzu daha detaylı açıklayın.`;
      }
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
    return await this.getRuleBasedResponse(userMessage, context);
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
   * Get user's ISP from last reports
   */
  private static async getUserISP(): Promise<ISP | null> {
    try {
      const reports = await OutageService.getAllReports();
      if (reports.length > 0) {
        // Get most recent report's ISP
        const lastReport = reports[0];
        return lastReport.isp as ISP;
      }
    } catch (error) {
      console.warn('Failed to get user ISP:', error);
    }
    return null;
  }

  /**
   * Get ISP customer service information
   */
  private static getISPCustomerService(isp: ISP): string {
    const service = ispCustomerServices[isp];
    
    if (!service) {
      return `Maalesef ${isp} için müşteri hizmetleri bilgilerine şu anda erişemiyorum. Lütfen ${isp} resmi web sitesinden müşteri hizmetlerine ulaşabilirsiniz.`;
    }

    let response = `📞 **${isp} Müşteri Hizmetleri Bilgileri:**\n\n`;
    response += `📱 **Telefon:** ${service.phone}\n`;
    response += `🌐 **Web Sitesi:** ${service.website}\n`;
    
    if (service.supportUrl) {
      response += `🔗 **Destek Sayfası:** ${service.supportUrl}\n`;
    }
    
    if (service.liveChatUrl) {
      response += `💬 **Canlı Destek:** ${service.liveChatUrl}\n`;
    }

    response += `\n💡 **İpucu:** İnternet kesintisi yaşıyorsanız, önce bu platformda kesintiyi bildirerek diğer kullanıcılara yardımcı olabilirsiniz.`;

    return response;
  }

  /**
   * Check if message is about customer service
   */
  private static isCustomerServiceQuestion(message: string): boolean {
    const lowerMessage = message.toLowerCase();
    const customerServiceKeywords = [
      'müşteri hizmeti', 'müşteri servisi', 'destek', 'şikayet', 'ara',
      'telefon', 'iletişim', 'canlı destek', 'yardım hattı', 'destek hattı',
      'çağrı merkezi', 'iletişim merkezi', 'destek ekibi'
    ];
    
    return customerServiceKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  /**
   * Extract ISP name from message (with fuzzy matching support)
   */
  private static extractISPFromMessage(message: string): ISP | null {
    const lowerMessage = message.toLowerCase().trim();
    const ispMapping: Record<string, ISP> = {
      'türk telekom': 'Türk Telekom',
      'turk telekom': 'Türk Telekom',
      'türktelekom': 'Türk Telekom',
      'turktelekom': 'Türk Telekom',
      'vodafone': 'Vodafone',
      'superonline': 'Superonline',
      'turkcell superbox': 'Turkcell Superbox',
      'turkcell': 'Turkcell Superbox',
      'superbox': 'Turkcell Superbox',
      'd-smart': 'D-Smart',
      'dsmart': 'D-Smart',
      'd smart': 'D-Smart',
      'uydunet': 'Uydunet',
      'millenicom': 'Millenicom',
    };

    // Check for exact matches first (longer matches first for better precision)
    const sortedKeys = Object.keys(ispMapping).sort((a, b) => b.length - a.length);
    
    for (const key of sortedKeys) {
      if (lowerMessage.includes(key)) {
        return ispMapping[key];
      }
    }

    // Fuzzy matching: Check if message is very similar to any ISP name
    const ispNames = [
      'türk telekom', 'turk telekom', 'türktelekom', 'turktelekom',
      'vodafone',
      'superonline',
      'turkcell superbox', 'turkcell', 'superbox',
      'd-smart', 'dsmart', 'd smart',
      'uydunet',
      'millenicom'
    ];

    // Check each ISP name for similarity
    for (const ispName of ispNames) {
      const similarity = calculateSimilarity(lowerMessage, ispName);
      // If similarity is high enough (0.75 = 75% match), consider it a match
      if (similarity >= 0.75) {
        // Find the corresponding ISP value
        for (const [key, isp] of Object.entries(ispMapping)) {
          if (key === ispName) {
            return isp;
          }
        }
        // Fallback: try to match based on first word
        if (ispName.includes('turk') || ispName.includes('telekom')) {
          return 'Türk Telekom';
        }
      }
    }

    // Also check if message contains key ISP words (partial matching)
    if (lowerMessage.includes('turk') && (lowerMessage.includes('telekom') || lowerMessage.length < 15)) {
      return 'Türk Telekom';
    }
    if (lowerMessage.includes('vodafone')) {
      return 'Vodafone';
    }
    if (lowerMessage.includes('superonline')) {
      return 'Superonline';
    }
    if (lowerMessage.includes('turkcell') || (lowerMessage.includes('superbox') && lowerMessage.length < 15)) {
      return 'Turkcell Superbox';
    }
    if ((lowerMessage.includes('d-smart') || lowerMessage.includes('dsmart')) && lowerMessage.length < 10) {
      return 'D-Smart';
    }
    if (lowerMessage.includes('uydunet') && lowerMessage.length < 10) {
      return 'Uydunet';
    }
    if (lowerMessage.includes('millenicom') && lowerMessage.length < 12) {
      return 'Millenicom';
    }

    return null;
  }

  /**
   * Get rule-based response
   */
  private static async getRuleBasedResponse(
    userMessage: string,
    context: ChatContext
  ): Promise<string> {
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
• ISS müşteri hizmetlerine yönlendirme

Hangi konuda yardıma ihtiyacınız var?`;
    }

    // Customer service question
    if (this.isCustomerServiceQuestion(userMessage)) {
      // Try to extract ISP from message
      const ispFromMessage = this.extractISPFromMessage(userMessage);
      
      if (ispFromMessage) {
        return this.getISPCustomerService(ispFromMessage);
      }

      // If no ISP in message, try to get user's ISP from reports
      const userISP = await this.getUserISP();
      
      if (userISP) {
        return `${userISP} müşteri hizmetlerine ulaşmak ister misiniz? Size ${userISP} müşteri hizmetleri bilgilerini sağlayabilirim.\n\n${this.getISPCustomerService(userISP)}`;
      }

      // Default response
      return `Hangi ISS ile sorun yaşıyorsunuz? Size o ISS'nin müşteri hizmetleri bilgilerini sağlayabilirim.\n\nMevcut ISS'ler:\n• Türk Telekom\n• Vodafone\n• Superonline\n• Turkcell Superbox\n• D-Smart\n• Uydunet\n• Millenicom\n\nLütfen hangi ISS'nin müşteri hizmetlerine ulaşmak istediğinizi belirtin.`;
    }

    // Try knowledge base match with typo tolerance
    const match = findBestMatch(userMessage);
    if (match) {
      let response = match.entry.answer;
      
      // Add suggestion if confidence is not high
      if (match.confidence !== 'high' && match.suggestedQuestion) {
        response += `\n\n💡 Bunu mu demek istediniz: "${match.suggestedQuestion}"?`;
      } else if (match.confidence === 'medium') {
        response += `\n\n💡 Daha fazla yardım için sorunuzu daha detaylı sorabilirsiniz.`;
      }
      
      return response;
    }

    // Default response with suggestions
    const allQuestions = chatKnowledgeBase.map(entry => entry.question);
    
    // Find similar questions
    const similarQuestions = allQuestions
      .map(q => ({
        question: q,
        similarity: calculateSimilarity(userMessage.toLowerCase(), q.toLowerCase())
      }))
      .filter(q => q.similarity > 0.3)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 2);
    
    let defaultResponse = `Anladım. "${context.page}" sayfasındasınız. Size nasıl yardımcı olabilirim? 
Kesinti bildirme, hız testi, harita görüntüleme, istatistikler veya ISS müşteri hizmetlerine yönlendirme hakkında sorularınızı sorabilirsiniz.`;
    
    if (similarQuestions.length > 0 && similarQuestions[0].similarity > 0.4) {
      defaultResponse += `\n\n💡 Bunu mu demek istediniz: "${similarQuestions[0].question}"?`;
    }
    
    return defaultResponse;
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
      'ISS müşteri hizmetlerine nasıl ulaşabilirim?',
    ];
  }
}

