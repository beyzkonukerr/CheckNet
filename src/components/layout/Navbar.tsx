import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import { SearchBar } from '../common/SearchBar';
import './Navbar.css';

export function Navbar() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', icon: '🏠', label: 'Ana Sayfa' },
    { path: '/speed-test', icon: '⚡', label: 'Hız Testi' },
    { path: '/map', icon: '🗺️', label: 'Kesinti Haritası' },
    { path: '/isp-comparison', icon: '📊', label: 'ISS Karşılaştırma' },
    { path: '/history', icon: '📈', label: 'Geçmiş' },
    { path: '/announcements', icon: '📢', label: 'Duyurular' },
    { path: '/notifications', icon: '🔔', label: 'Bildirimler' },
    { path: '/settings', icon: '⚙️', label: 'Ayarlar' },
    { path: '/help', icon: '❓', label: 'Yardım' },
  ];

  return (
    <>
      {/* Top Bar - Compact & Modern */}
      <nav 
        className={`navbar-top ${isScrolled ? 'scrolled' : ''}`}
        role="navigation"
        aria-label="Ana navigasyon"
      >
        <div className="navbar-top-container">
          <div className="navbar-left">
            <button 
              className="sidebar-toggle"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label={isSidebarOpen ? 'Menüyü kapat' : 'Menüyü aç'}
              aria-expanded={isSidebarOpen}
              aria-controls="sidebar-menu"
              type="button"
            >
              <span className={`hamburger ${isSidebarOpen ? 'active' : ''}`}>
                <span></span>
                <span></span>
                <span></span>
              </span>
            </button>
            <Link to="/" className="navbar-brand" aria-label="CheckNet Ana Sayfa">
              <div className="brand-logo" aria-hidden="true">
                <svg className="brand-icon" width="28" height="28" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="brandGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style={{stopColor: '#06b6d4', stopOpacity: 1}} />
                      <stop offset="50%" style={{stopColor: '#0ea5e9', stopOpacity: 1}} />
                      <stop offset="100%" style={{stopColor: '#10b981', stopOpacity: 1}} />
                    </linearGradient>
                    <radialGradient id="brandGlowGradient" cx="50%" cy="50%">
                      <stop offset="0%" style={{stopColor: '#ffffff', stopOpacity: 0.2}} />
                      <stop offset="100%" style={{stopColor: '#ffffff', stopOpacity: 0}} />
                    </radialGradient>
                  </defs>
                  <rect width="512" height="512" rx="120" fill="url(#brandGradient)"/>
                  <circle cx="256" cy="256" r="220" fill="url(#brandGlowGradient)"/>
                  <g transform="translate(256, 200)">
                    <path d="M -80,0 Q 0,-65 80,0" stroke="white" strokeWidth="18" fill="none" strokeLinecap="round" opacity="0.95"/>
                    <path d="M -60,20 Q 0,-35 60,20" stroke="white" strokeWidth="16" fill="none" strokeLinecap="round" opacity="0.9"/>
                    <path d="M -40,40 Q 0,-5 40,40" stroke="white" strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.85"/>
                    <circle cx="0" cy="60" r="10" fill="white" opacity="0.95"/>
                  </g>
                  <g transform="translate(256, 320)">
                    <path d="M -50,0 L -15,30 L 50,-25" stroke="white" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.98"/>
                  </g>
                  <g transform="translate(256, 400)">
                    <rect x="-50" y="-8" width="8" height="16" rx="4" fill="white" opacity="0.6"/>
                    <rect x="-35" y="-10" width="8" height="20" rx="4" fill="white" opacity="0.7"/>
                    <rect x="-20" y="-12" width="8" height="24" rx="4" fill="white" opacity="0.8"/>
                    <rect x="-5" y="-14" width="8" height="28" rx="4" fill="white" opacity="0.9"/>
                    <rect x="10" y="-16" width="8" height="32" rx="4" fill="white" opacity="1"/>
                    <rect x="25" y="-14" width="8" height="28" rx="4" fill="white" opacity="0.9"/>
                    <rect x="40" y="-12" width="8" height="24" rx="4" fill="white" opacity="0.8"/>
                  </g>
                </svg>
                <div className="brand-gradient-ring"></div>
              </div>
              <div className="brand-text">
                <span className="brand-name">CheckNet</span>
              </div>
            </Link>
          </div>

          <div className="navbar-right">
            <SearchBar className="navbar-search" placeholder="Ara..." />
            <div 
              className={`navbar-status ${navigator.onLine ? 'online' : 'offline'}`} 
              title={navigator.onLine ? 'Çevrimiçi' : 'Çevrimdışı'}
              role="status"
              aria-label={navigator.onLine ? 'Çevrimiçi' : 'Çevrimdışı'}
            >
              <div className="status-dot" aria-hidden="true"></div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Sidebar Navigation - Modern Glass Effect */}
      <aside 
        className={`sidebar ${isSidebarOpen ? 'open' : ''}`}
        role="complementary"
        aria-label="Yan menü"
        aria-hidden={!isSidebarOpen}
      >
        <div 
          className="sidebar-overlay" 
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Menüyü kapat"
          role="button"
          tabIndex={isSidebarOpen ? 0 : -1}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setIsSidebarOpen(false);
            }
          }}
        ></div>
        <div className="sidebar-content">
          <div className="sidebar-header">
            <div className="sidebar-brand">
              <div className="sidebar-logo">
                <svg className="sidebar-icon" width="32" height="32" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="sidebarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style={{stopColor: '#06b6d4', stopOpacity: 1}} />
                      <stop offset="50%" style={{stopColor: '#0ea5e9', stopOpacity: 1}} />
                      <stop offset="100%" style={{stopColor: '#10b981', stopOpacity: 1}} />
                    </linearGradient>
                    <radialGradient id="sidebarGlowGradient" cx="50%" cy="50%">
                      <stop offset="0%" style={{stopColor: '#ffffff', stopOpacity: 0.2}} />
                      <stop offset="100%" style={{stopColor: '#ffffff', stopOpacity: 0}} />
                    </radialGradient>
                  </defs>
                  <rect width="512" height="512" rx="120" fill="url(#sidebarGradient)"/>
                  <circle cx="256" cy="256" r="220" fill="url(#sidebarGlowGradient)"/>
                  <g transform="translate(256, 200)">
                    <path d="M -80,0 Q 0,-65 80,0" stroke="white" strokeWidth="18" fill="none" strokeLinecap="round" opacity="0.95"/>
                    <path d="M -60,20 Q 0,-35 60,20" stroke="white" strokeWidth="16" fill="none" strokeLinecap="round" opacity="0.9"/>
                    <path d="M -40,40 Q 0,-5 40,40" stroke="white" strokeWidth="14" fill="none" strokeLinecap="round" opacity="0.85"/>
                    <circle cx="0" cy="60" r="10" fill="white" opacity="0.95"/>
                  </g>
                  <g transform="translate(256, 320)">
                    <path d="M -50,0 L -15,30 L 50,-25" stroke="white" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.98"/>
                  </g>
                  <g transform="translate(256, 400)">
                    <rect x="-50" y="-8" width="8" height="16" rx="4" fill="white" opacity="0.6"/>
                    <rect x="-35" y="-10" width="8" height="20" rx="4" fill="white" opacity="0.7"/>
                    <rect x="-20" y="-12" width="8" height="24" rx="4" fill="white" opacity="0.8"/>
                    <rect x="-5" y="-14" width="8" height="28" rx="4" fill="white" opacity="0.9"/>
                    <rect x="10" y="-16" width="8" height="32" rx="4" fill="white" opacity="1"/>
                    <rect x="25" y="-14" width="8" height="28" rx="4" fill="white" opacity="0.9"/>
                    <rect x="40" y="-12" width="8" height="24" rx="4" fill="white" opacity="0.8"/>
                  </g>
                </svg>
                <div className="sidebar-logo-glow"></div>
              </div>
              <div className="sidebar-brand-info">
                <h2 className="sidebar-brand-name">CheckNet</h2>
              </div>
            </div>
            <button 
              className="sidebar-close"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Menüyü kapat"
              type="button"
            >
              ✕
            </button>
          </div>

          <nav className="sidebar-nav" id="sidebar-menu" aria-label="Sayfa navigasyonu">
            <ul className="sidebar-menu" role="list">
              {navItems.map((item) => (
                <li key={item.path} role="listitem">
                  <Link
                    to={item.path}
                    className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
                    onClick={() => setIsSidebarOpen(false)}
                    aria-current={isActive(item.path) ? 'page' : undefined}
                  >
                    <span className="sidebar-link-icon" aria-hidden="true">{item.icon}</span>
                    <span className="sidebar-link-text">{item.label}</span>
                    {isActive(item.path) && (
                      <div className="sidebar-link-indicator" aria-hidden="true"></div>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

        </div>
      </aside>
    </>
  );
}
