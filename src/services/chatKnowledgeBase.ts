import { ISP } from '../types';

export interface KnowledgeEntry {
  id: string;
  keywords: string[];
  synonyms: string[];
  category: string;
  question: string;
  answer: string;
  relatedTopics?: string[];
}

export interface ISPCustomerService {
  phone: string;
  website: string;
  supportUrl?: string;
  liveChatUrl?: string;
  email?: string;
}

export const ispCustomerServices: Partial<Record<ISP, ISPCustomerService>> = {
  'Türk Telekom': {
    phone: '444 1 444',
    website: 'https://www.turktelekom.com.tr',
    supportUrl: 'https://www.turktelekom.com.tr/kurumsal/musteri-hizmetleri',
    liveChatUrl: 'https://www.turktelekom.com.tr/kurumsal/musteri-hizmetleri/canli-destek',
  },
  'Superonline': {
    phone: '0850 222 2 444',
    website: 'https://www.superonline.net',
    supportUrl: 'https://www.superonline.net/musteri-hizmetleri',
    liveChatUrl: 'https://www.superonline.net/musteri-hizmetleri/canli-destek',
  },
  'Vodafone': {
    phone: '444 0 444',
    website: 'https://www.vodafone.com.tr',
    supportUrl: 'https://www.vodafone.com.tr/musteri-hizmetleri',
    liveChatUrl: 'https://www.vodafone.com.tr/musteri-hizmetleri/canli-destek',
  },
  'Turkcell Superbox': {
    phone: '444 0 532',
    website: 'https://www.turkcell.com.tr',
    supportUrl: 'https://www.turkcell.com.tr/musteri-hizmetleri',
    liveChatUrl: 'https://www.turkcell.com.tr/musteri-hizmetleri/canli-destek',
  },
  'D-Smart': {
    phone: '0850 222 0 378',
    website: 'https://www.dsmart.com.tr',
    supportUrl: 'https://www.dsmart.com.tr/musteri-hizmetleri',
  },
  'Uydunet': {
    phone: '0850 222 0 885',
    website: 'https://www.uydunet.com.tr',
    supportUrl: 'https://www.uydunet.com.tr/musteri-hizmetleri',
  },
  'Millenicom': {
    phone: '0850 222 0 445',
    website: 'https://www.millenicom.com.tr',
    supportUrl: 'https://www.millenicom.com.tr/musteri-hizmetleri',
  },
};

export const chatKnowledgeBase: KnowledgeEntry[] = [
  {
    id: 'outage-report',
    keywords: ['kesinti', 'internet', 'bağlantı', 'kopuk', 'çalışmıyor'],
    synonyms: ['bağlantı sorunu', 'internet yok', 'ağ sorunu', 'kesik'],
    category: 'outage',
    question: 'Kesinti nasıl bildirilir?',
    answer: 'Sağ alttaki "Kesinti Bildir" butonuna tıklayarak internet kesintinizi bildirebilirsiniz. IP adresiniz otomatik algılanır, sadece ISS, il ve ilçe bilgilerinizi seçmeniz yeterli.',
    relatedTopics: ['kesinti haritası', 'istatistikler']
  },
  {
    id: 'speed-test',
    keywords: ['hız', 'test', 'internet hızı', 'download', 'upload'],
    synonyms: ['bant genişliği', 'hız ölçümü', 'speedtest'],
    category: 'speed',
    question: 'Hız testi nasıl yapılır?',
    answer: 'Üst menüden "Hız Testi" sayfasına gidin ve "Test Başlat" butonuna tıklayın. Sistem otomatik olarak ping, indirme ve yükleme hızlarınızı ölçecektir.',
    relatedTopics: ['ping', 'download', 'upload']
  },
  {
    id: 'map',
    keywords: ['harita', 'görselleştirme', 'konum', 'bölge'],
    synonyms: ['harita görünümü', 'kesinti haritası'],
    category: 'map',
    question: 'Haritada kesintileri nasıl görürüm?',
    answer: '"Kesinti Haritası" sayfasında Türkiye genelindeki internet kesintilerini görselleştirebilirsiniz. Harita üzerindeki işaretlere tıklayarak detaylı bilgi alabilirsiniz.',
    relatedTopics: ['kesinti', 'bölgesel sorunlar']
  },
  {
    id: 'isp-comparison',
    keywords: ['isp', 'karşılaştırma', 'hizmet sağlayıcı', 'türk telekom', 'turk telekom', 'vodafone'],
    synonyms: ['internet sağlayıcı', 'iss karşılaştırma'],
    category: 'comparison',
    question: 'ISS\'leri nasıl karşılaştırabilirim?',
    answer: '"ISS Karşılaştırma" sayfasında farklı internet servis sağlayıcılarının kesinti istatistiklerini karşılaştırabilirsiniz. Hangi ISS\'in daha az kesinti yaşadığını görebilirsiniz.',
    relatedTopics: ['istatistikler', 'türk telekom', 'turk telekom', 'vodafone']
  },
  {
    id: 'statistics',
    keywords: ['istatistik', 'grafik', 'analiz', 'veri'],
    synonyms: ['istatistikler', 'sayısal veriler', 'rapor'],
    category: 'stats',
    question: 'İstatistikleri nerede görebilirim?',
    answer: '"Geçmiş ve İstatistikler" sayfasında detaylı istatistikleri, grafikleri ve trend analizlerini bulabilirsiniz. İl, ilçe ve ISS bazlı verileri inceleyebilirsiniz.',
    relatedTopics: ['grafikler', 'trend', 'analiz']
  },
  {
    id: 'notification',
    keywords: ['bildirim', 'hatırlatma', 'favori', 'uyarı'],
    synonyms: ['favori bildirimi', 'kesinti uyarısı'],
    category: 'notification',
    question: 'Favori ISS\'lerimin kesintilerinden nasıl haberdar olabilirim?',
    answer: 'Ana sayfada "Favori hizmetlerin sorun yaşadığında seni bilgilendiririz" bölümünden favori ISS\'lerinizi ve servis türlerinizi seçebilirsiniz. Böylece ilgili kesintilerden anında haberdar olursunuz.',
    relatedTopics: ['favori', 'bildirim ayarları']
  },
  {
    id: 'isp-customer-service',
    keywords: ['müşteri hizmeti', 'destek', 'şikayet', 'ara', 'telefon', 'iletişim', 'canlı destek'],
    synonyms: ['müşteri servisi', 'yardım hattı', 'destek hattı', 'çağrı merkezi', 'iletişim merkezi'],
    category: 'support',
    question: 'ISS müşteri hizmetlerine nasıl ulaşabilirim?',
    answer: 'Hangi ISS ile sorun yaşıyorsunuz? Size o ISS\'nin müşteri hizmetleri bilgilerini sağlayabilirim.',
    relatedTopics: ['türk telekom', 'vodafone', 'superonline', 'turkcell']
  }
];

export function extractKeywords(text: string): string[] {
  const lowerText = text.toLowerCase();
  const words = lowerText
    .replace(/[^\w\sğüşıöçĞÜŞİÖÇ]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2);
  return [...new Set(words)];
}

export function calculateRelevanceScore(
  entry: KnowledgeEntry,
  keywords: string[]
): number {
  let score = 0;
  
  // Exact keyword matches (higher weight)
  entry.keywords.forEach(keyword => {
    keywords.forEach(kw => {
      if (kw === keyword.toLowerCase()) {
        score += 15; // Exact match
      } else if (kw.includes(keyword.toLowerCase()) || keyword.toLowerCase().includes(kw)) {
        score += 10; // Partial match
      }
    });
  });
  
  // Synonym matches
  entry.synonyms.forEach(synonym => {
    keywords.forEach(kw => {
      if (kw === synonym.toLowerCase()) {
        score += 12; // Exact synonym match
      } else if (kw.includes(synonym.toLowerCase()) || synonym.toLowerCase().includes(kw)) {
        score += 7; // Partial synonym match
      }
    });
  });
  
  // Category bonus
  entry.category.split('-').forEach(cat => {
    keywords.forEach(kw => {
      if (kw === cat.toLowerCase()) {
        score += 8;
      } else if (kw.includes(cat.toLowerCase()) || cat.toLowerCase().includes(kw)) {
        score += 5;
      }
    });
  });
  
  // Question keywords
  const questionWords = extractKeywords(entry.question);
  questionWords.forEach(qWord => {
    keywords.forEach(kw => {
      if (kw === qWord.toLowerCase()) {
        score += 5;
      } else if (kw.includes(qWord.toLowerCase()) || qWord.toLowerCase().includes(kw)) {
        score += 3;
      }
    });
  });
  
  return score;
}

/**
 * Calculate Levenshtein distance between two strings
 * Used for fuzzy matching and typo tolerance
 */
function levenshteinDistance(str1: string, str2: string): number {
  const m = str1.length;
  const n = str2.length;
  const dp: number[][] = [];

  for (let i = 0; i <= m; i++) {
    dp[i] = [i];
  }
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j;
  }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,     // deletion
          dp[i][j - 1] + 1,     // insertion
          dp[i - 1][j - 1] + 1  // substitution
        );
      }
    }
  }

  return dp[m][n];
}

/**
 * Calculate similarity ratio (0-1) between two strings
 */
export function calculateSimilarity(str1: string, str2: string): number {
  const maxLen = Math.max(str1.length, str2.length);
  if (maxLen === 0) return 1;
  const distance = levenshteinDistance(str1.toLowerCase(), str2.toLowerCase());
  return 1 - (distance / maxLen);
}

/**
 * Find similar words with typo tolerance
 */
function findSimilarWords(
  userWord: string,
  targetWords: string[],
  threshold: number = 0.7
): { word: string; similarity: number }[] {
  const results: { word: string; similarity: number }[] = [];
  
  for (const targetWord of targetWords) {
    const similarity = calculateSimilarity(userWord, targetWord);
    if (similarity >= threshold) {
      results.push({ word: targetWord, similarity });
    }
  }
  
  return results.sort((a, b) => b.similarity - a.similarity);
}

/**
 * Enhanced keyword extraction with typo correction
 */
function extractKeywordsWithTypoCorrection(text: string): {
  keywords: string[];
  correctedKeywords: Map<string, string>;
} {
  const lowerText = text.toLowerCase();
  const words = lowerText
    .replace(/[^\w\sğüşıöçĞÜŞİÖÇ]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2);
  
  const uniqueWords = [...new Set(words)];
  const correctedKeywords = new Map<string, string>();
  const allKnowledgeWords = new Set<string>();
  
  // Collect all keywords and synonyms from knowledge base
  chatKnowledgeBase.forEach(entry => {
    entry.keywords.forEach(kw => allKnowledgeWords.add(kw.toLowerCase()));
    entry.synonyms.forEach(syn => allKnowledgeWords.add(syn.toLowerCase()));
  });
  
  const correctedWords: string[] = [];
  
  for (const word of uniqueWords) {
    // First check exact match
    if (allKnowledgeWords.has(word)) {
      correctedWords.push(word);
      continue;
    }
    
    // Try to find similar word
    const similar = findSimilarWords(word, Array.from(allKnowledgeWords), 0.65);
    if (similar.length > 0 && similar[0].similarity >= 0.65) {
      correctedWords.push(similar[0].word);
      correctedKeywords.set(word, similar[0].word);
    } else {
      // Keep original word if no good match found
      correctedWords.push(word);
    }
  }
  
  return {
    keywords: correctedWords,
    correctedKeywords,
  };
}

export function findBestMatch(userMessage: string): { 
  entry: KnowledgeEntry; 
  score: number;
  suggestedQuestion?: string;
  confidence: 'high' | 'medium' | 'low';
} | null {
  // First try with typo correction
  const { keywords, correctedKeywords } = extractKeywordsWithTypoCorrection(userMessage);
  
  if (keywords.length === 0) return null;
  
  // Calculate scores for all entries
  const scoredEntries = chatKnowledgeBase.map(entry => {
    const baseScore = calculateRelevanceScore(entry, keywords);
    
    // Bonus for typo correction matches
    let typoBonus = 0;
    correctedKeywords.forEach((corrected, original) => {
      if (entry.keywords.some(kw => kw.toLowerCase() === corrected) ||
          entry.synonyms.some(syn => syn.toLowerCase() === corrected)) {
        typoBonus += 5;
      }
    });
    
    // Calculate similarity with question text
    const questionSimilarity = calculateSimilarity(
      userMessage.toLowerCase(),
      entry.question.toLowerCase()
    );
    const questionBonus = questionSimilarity > 0.6 ? questionSimilarity * 15 : 0;
    
    return {
      entry,
      score: baseScore + typoBonus + questionBonus,
      questionSimilarity,
    };
  });
  
  scoredEntries.sort((a, b) => b.score - a.score);
  
  const bestMatch = scoredEntries[0];
  const secondMatch = scoredEntries[1];
  
  if (!bestMatch || bestMatch.score < 5) return null;
  
  // Determine confidence level
  let confidence: 'high' | 'medium' | 'low' = 'low';
  if (bestMatch.score >= 20) {
    confidence = 'high';
  } else if (bestMatch.score >= 10) {
    confidence = 'medium';
  }
  
  // Check if second match is close (for suggestion)
  let suggestedQuestion: string | undefined;
  if (secondMatch && 
      bestMatch.score - secondMatch.score < 5 && 
      secondMatch.score >= 8) {
    suggestedQuestion = secondMatch.entry.question;
  }
  
  return {
    entry: bestMatch.entry,
    score: bestMatch.score,
    suggestedQuestion,
    confidence,
  };
}

