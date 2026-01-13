import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './SearchBar.css';
import { OutageService } from '../../services/outageService';
import { SpeedTestService } from '../../services/speedTestService';
import { AnnouncementService } from '../../services/announcementService';
import { calculateSimilarity } from '../../services/chatKnowledgeBase';

interface SearchResult {
  id: string;
  type: 'report' | 'speed-test' | 'announcement' | 'page';
  title: string;
  description: string;
  url: string;
  date?: string;
  similarity?: number;
}

interface SearchBarProps {
  onSearch?: (query: string) => void;
  placeholder?: string;
  className?: string;
}

// Page suggestions for navigation
const pageSuggestions = [
  { title: 'Ana Sayfa', url: '/', keywords: ['ana sayfa', 'home', 'başlangıç'] },
  { title: 'Hız Testi', url: '/speed-test', keywords: ['hız testi', 'speed test', 'internet hızı', 'download', 'upload'] },
  { title: 'Kesinti Haritası', url: '/map', keywords: ['kesinti haritası', 'map', 'harita', 'kesinti', 'outage'] },
  { title: 'ISS Karşılaştırma', url: '/isp-comparison', keywords: ['iss karşılaştırma', 'isp comparison', 'karşılaştır', 'iss'] },
  { title: 'Geçmiş', url: '/history', keywords: ['geçmiş', 'history', 'tarihçe', 'raporlar'] },
  { title: 'Duyurular', url: '/announcements', keywords: ['duyurular', 'announcements', 'duyuru', 'haberler'] },
  { title: 'Ayarlar', url: '/settings', keywords: ['ayarlar', 'settings', 'tercihler'] },
  { title: 'Yardım', url: '/help', keywords: ['yardım', 'help', 'sss', 'sorular'] },
];

export function SearchBar({ onSearch, placeholder = 'Ara...', className = '' }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (query.trim().length > 0) {
      setIsSearching(true);
      // Debounce search for better performance
      debounceTimerRef.current = setTimeout(() => {
        performSearch(query);
      }, 300);
    } else {
      setResults([]);
      setSuggestions([]);
      setShowResults(false);
      setIsSearching(false);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query]);

  const calculateRelevanceScore = (query: string, text: string, title: string = ''): number => {
    const normalizedQuery = query.toLowerCase().trim();
    const normalizedText = text.toLowerCase();
    const normalizedTitle = title.toLowerCase();
    
    // Exact match in title (highest priority)
    if (normalizedTitle.includes(normalizedQuery)) {
      return 1.0;
    }
    
    // Exact match in text
    if (normalizedText.includes(normalizedQuery)) {
      return 0.9;
    }
    
    // Word-by-word matching
    const queryWords = normalizedQuery.split(/\s+/);
    const textWords = normalizedText.split(/\s+/);
    const titleWords = normalizedTitle.split(/\s+/);
    
    let wordMatches = 0;
    for (const qWord of queryWords) {
      if (titleWords.some(tWord => tWord.includes(qWord) || qWord.includes(tWord))) {
        wordMatches += 2; // Title matches are worth more
      } else if (textWords.some(tWord => tWord.includes(qWord) || qWord.includes(tWord))) {
        wordMatches += 1;
      }
    }
    
    const wordScore = queryWords.length > 0 ? wordMatches / (queryWords.length * 2) : 0;
    
    // Similarity score
    const titleSimilarity = title ? calculateSimilarity(normalizedQuery, normalizedTitle) : 0;
    const textSimilarity = calculateSimilarity(normalizedQuery, normalizedText);
    const similarityScore = Math.max(titleSimilarity * 0.7, textSimilarity * 0.3);
    
    // Combined score
    return Math.max(wordScore * 0.6 + similarityScore * 0.4, similarityScore);
  };

  const performSearch = async (searchQuery: string) => {
    try {
      if (onSearch) {
        onSearch(searchQuery);
      }
      
      const normalizedQuery = searchQuery.toLowerCase().trim();
      if (!normalizedQuery) {
        setResults([]);
        setSuggestions([]);
        setShowResults(false);
        setIsSearching(false);
        return;
      }

      const allResults: SearchResult[] = [];
      const queryWords = normalizedQuery.split(/\s+/).filter(w => w.length > 0);

      // Search in pages (always show pages first for quick navigation)
      for (const page of pageSuggestions) {
        const titleScore = calculateRelevanceScore(normalizedQuery, page.title, page.title);
        const keywordMatches = page.keywords.some(kw => {
          const kwScore = calculateRelevanceScore(normalizedQuery, kw.toLowerCase());
          return kwScore > 0.5;
        });
        
        // Check if any query word matches keywords
        const wordMatches = queryWords.some(qWord => 
          page.keywords.some(kw => kw.toLowerCase().includes(qWord) || qWord.includes(kw.toLowerCase()))
        );
        
        const finalScore = Math.max(titleScore, keywordMatches ? 0.8 : 0, wordMatches ? 0.7 : 0);
        
        if (finalScore > 0.3) {
          allResults.push({
            id: `page-${page.url}`,
            type: 'page',
            title: page.title,
            description: 'Sayfa',
            url: page.url,
            similarity: finalScore,
          });
        }
      }

    // Search in outage reports
    try {
      const reports = await OutageService.getAllReports();
      for (const report of reports) {
        const searchableText = `${report.isp} ${report.province} ${report.district || ''} kesinti bildirimi`;
        const title = `${report.isp} - ${report.province}${report.district ? ` / ${report.district}` : ''}`;
        const relevanceScore = calculateRelevanceScore(normalizedQuery, searchableText, title);
        
        // Check ISP name match (high priority)
        const ispMatch = report.isp.toLowerCase().includes(normalizedQuery) || 
                        normalizedQuery.includes(report.isp.toLowerCase());
        const provinceMatch = report.province.toLowerCase().includes(normalizedQuery) ||
                             normalizedQuery.includes(report.province.toLowerCase());
        
        const finalScore = ispMatch ? Math.max(relevanceScore, 0.85) : 
                          provinceMatch ? Math.max(relevanceScore, 0.75) : 
                          relevanceScore;
        
        if (finalScore > 0.35) {
          allResults.push({
            id: `report-${report.id}`,
            type: 'report',
            title: title,
            description: 'Kesinti bildirimi',
            url: '/history',
            date: report.timestamp ? new Date(report.timestamp).toLocaleDateString('tr-TR') : undefined,
            similarity: finalScore,
          });
        }
      }
    } catch (error) {
      console.warn('Failed to search reports:', error);
    }

    // Search in speed tests
    try {
      const speedTests = await SpeedTestService.getTestHistory(100);
      for (const test of speedTests) {
        const searchableText = `hız testi speed test internet ${test.downloadSpeed} ${test.uploadSpeed} ${test.serverLocation || ''} mbps`;
        const title = `Hız Testi - ${test.downloadSpeed} Mbps / ${test.uploadSpeed} Mbps`;
        const relevanceScore = calculateRelevanceScore(normalizedQuery, searchableText, title);
        
        // Check if query contains speed-related keywords
        const speedKeywords = ['hız', 'speed', 'test', 'internet', 'download', 'upload', 'mbps'];
        const hasSpeedKeyword = speedKeywords.some(kw => normalizedQuery.includes(kw));
        
        // Check if query contains numbers (might be looking for specific speed)
        const queryHasNumber = /\d+/.test(normalizedQuery);
        const speedMatch = queryHasNumber && (
          test.downloadSpeed.toString().includes(normalizedQuery.replace(/\D/g, '')) ||
          test.uploadSpeed.toString().includes(normalizedQuery.replace(/\D/g, ''))
        );
        
        const finalScore = speedMatch ? Math.max(relevanceScore, 0.9) :
                          hasSpeedKeyword ? Math.max(relevanceScore, 0.6) :
                          relevanceScore;
        
        if (finalScore > 0.35) {
          allResults.push({
            id: `speed-${test.id}`,
            type: 'speed-test',
            title: title,
            description: test.serverLocation || 'Hız testi sonucu',
            url: '/history',
            date: test.timestamp ? new Date(test.timestamp).toLocaleDateString('tr-TR') : undefined,
            similarity: finalScore,
          });
        }
      }
    } catch (error) {
      console.warn('Failed to search speed tests:', error);
    }

    // Search in announcements
    try {
      const announcements = await AnnouncementService.getAllAnnouncements();
      for (const announcement of announcements) {
        const searchableText = `${announcement.isp} ${announcement.title} ${announcement.content || ''} duyuru haber`;
        const title = `${announcement.isp} - ${announcement.title}`;
        const relevanceScore = calculateRelevanceScore(normalizedQuery, searchableText, title);
        
        // Check ISP match
        const ispMatch = announcement.isp.toLowerCase().includes(normalizedQuery) ||
                        normalizedQuery.includes(announcement.isp.toLowerCase());
        
        // Check announcement keywords
        const announcementKeywords = ['duyuru', 'haber', 'uyarı', 'bakım', 'kesinti', 'arıza'];
        const hasAnnouncementKeyword = announcementKeywords.some(kw => normalizedQuery.includes(kw));
        
        const finalScore = ispMatch ? Math.max(relevanceScore, 0.8) :
                          hasAnnouncementKeyword ? Math.max(relevanceScore, 0.7) :
                          relevanceScore;
        
        if (finalScore > 0.35) {
          allResults.push({
            id: `announcement-${announcement.id}`,
            type: 'announcement',
            title: title,
            description: announcement.content ? (announcement.content.length > 80 ? announcement.content.substring(0, 80) + '...' : announcement.content) : 'Duyuru',
            url: '/announcements',
            date: announcement.publishedAt ? new Date(announcement.publishedAt).toLocaleDateString('tr-TR') : undefined,
            similarity: finalScore,
          });
        }
      }
    } catch (error) {
      console.warn('Failed to search announcements:', error);
    }

    // Sort by relevance score (highest first)
    allResults.sort((a, b) => {
      const scoreA = a.similarity || 0;
      const scoreB = b.similarity || 0;
      
      // Prioritize pages
      if (a.type === 'page' && b.type !== 'page') return -1;
      if (b.type === 'page' && a.type !== 'page') return 1;
      
      // Then by score
      return scoreB - scoreA;
    });

    // Separate high relevance matches and suggestions
    const highRelevance = allResults.filter(r => 
      (r.similarity || 0) > 0.65 || 
      r.title.toLowerCase().includes(normalizedQuery) ||
      r.description.toLowerCase().includes(normalizedQuery)
    );
    
    const mediumRelevance = allResults.filter(r => {
      const score = r.similarity || 0;
      return score > 0.4 && score <= 0.65 && !highRelevance.includes(r);
    });

    // Group by type for better organization
    const pageResults = highRelevance.filter(r => r.type === 'page');
    const otherResults = highRelevance.filter(r => r.type !== 'page');
    const sortedHighRelevance = [...pageResults, ...otherResults];

    setResults(sortedHighRelevance.slice(0, 10));
    setSuggestions(mediumRelevance.slice(0, 4));
    setShowResults(sortedHighRelevance.length > 0 || mediumRelevance.length > 0);
    setIsSearching(false);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
      setSuggestions([]);
      setShowResults(false);
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowResults(false);
      setQuery('');
    } else if (e.key === 'Enter' && results.length > 0) {
      navigate(results[0].url);
      setShowResults(false);
      setQuery('');
    }
  };

  const handleResultClick = (url: string) => {
    navigate(url);
    setShowResults(false);
    setQuery('');
  };

  return (
    <div className={`search-bar-container ${className}`} ref={searchRef}>
      <div className={`search-bar ${isFocused ? 'focused' : ''}`}>
        <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <input
          type="text"
          className="search-input"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            setIsFocused(true);
            if (results.length > 0 || suggestions.length > 0) {
              setShowResults(true);
            }
          }}
          onBlur={() => {
            // Delay to allow click events on results
            setTimeout(() => {
              if (!searchRef.current?.contains(document.activeElement)) {
                setIsFocused(false);
              }
            }, 200);
          }}
          onKeyDown={handleKeyDown}
          aria-label="Arama"
        />
        {query && (
          <button
            className="search-clear"
            onClick={() => {
              setQuery('');
              setResults([]);
              setSuggestions([]);
              setShowResults(false);
            }}
            type="button"
            aria-label="Temizle"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
      </div>
      {isSearching && query.trim().length > 0 && (
        <div className="search-results">
          <div className="search-loading">Aranıyor...</div>
        </div>
      )}
      {!isSearching && showResults && (results.length > 0 || suggestions.length > 0) && (
        <div className="search-results">
          {results.length > 0 && (
            <>
              {results.map((result) => (
                <button
                  key={result.id}
                  type="button"
                  className="search-result-item"
                  onClick={() => handleResultClick(result.url)}
                >
                  <div className="result-icon">
                    {result.type === 'report' ? '📊' : result.type === 'speed-test' ? '⚡' : result.type === 'announcement' ? '📢' : '🔗'}
                  </div>
                  <div className="result-content">
                    <div className="result-title">{result.title}</div>
                    <div className="result-description">{result.description}</div>
                    {result.date && <div className="result-date">{result.date}</div>}
                  </div>
                </button>
              ))}
            </>
          )}
          {suggestions.length > 0 && (
            <div className="search-suggestions">
              <div className="suggestions-header">💡 Öneriler</div>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.id}
                  type="button"
                  className="search-result-item suggestion-item"
                  onClick={() => handleResultClick(suggestion.url)}
                >
                  <div className="result-icon">
                    {suggestion.type === 'report' ? '📊' : suggestion.type === 'speed-test' ? '⚡' : suggestion.type === 'announcement' ? '📢' : '🔗'}
                  </div>
                  <div className="result-content">
                    <div className="result-title">{suggestion.title}</div>
                    <div className="result-description">{suggestion.description}</div>
                    {suggestion.date && <div className="result-date">{suggestion.date}</div>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
