export interface KnowledgeEntry {
  id: string;
  keywords: string[];
  synonyms: string[];
  category: string;
  question: string;
  answer: string;
  relatedTopics?: string[];
}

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
    keywords: ['isp', 'karşılaştırma', 'hizmet sağlayıcı', 'türk telekom', 'vodafone'],
    synonyms: ['internet sağlayıcı', 'iss karşılaştırma'],
    category: 'comparison',
    question: 'ISS\'leri nasıl karşılaştırabilirim?',
    answer: '"ISS Karşılaştırma" sayfasında farklı internet servis sağlayıcılarının kesinti istatistiklerini karşılaştırabilirsiniz. Hangi ISS\'in daha az kesinti yaşadığını görebilirsiniz.',
    relatedTopics: ['istatistikler', 'türk telekom', 'vodafone']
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
  
  // Exact keyword matches
  entry.keywords.forEach(keyword => {
    if (keywords.some(kw => kw.includes(keyword) || keyword.includes(kw))) {
      score += 10;
    }
  });
  
  // Synonym matches
  entry.synonyms.forEach(synonym => {
    if (keywords.some(kw => kw.includes(synonym) || synonym.includes(kw))) {
      score += 7;
    }
  });
  
  // Category bonus
  entry.category.split('-').forEach(cat => {
    if (keywords.some(kw => kw.includes(cat) || cat.includes(kw))) {
      score += 5;
    }
  });
  
  // Question keywords
  const questionWords = extractKeywords(entry.question);
  questionWords.forEach(qWord => {
    if (keywords.some(kw => kw.includes(qWord) || qWord.includes(kw))) {
      score += 3;
    }
  });
  
  return score;
}

export function findBestMatch(userMessage: string): { entry: KnowledgeEntry; score: number } | null {
  const keywords = extractKeywords(userMessage);
  if (keywords.length === 0) return null;
  
  const scoredEntries = chatKnowledgeBase.map(entry => ({
    entry,
    score: calculateRelevanceScore(entry, keywords),
  }));
  
  scoredEntries.sort((a, b) => b.score - a.score);
  
  const bestMatch = scoredEntries[0];
  return bestMatch && bestMatch.score > 5 ? bestMatch : null;
}

