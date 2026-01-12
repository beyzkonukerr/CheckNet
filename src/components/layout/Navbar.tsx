import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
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
  ];

  return (
    <>
      {/* Top Bar - Compact & Modern */}
      <nav className={`navbar-top ${isScrolled ? 'scrolled' : ''}`}>
        <div className="navbar-top-container">
          <div className="navbar-left">
            <button 
              className="sidebar-toggle"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label="Menü"
            >
              <span className={`hamburger ${isSidebarOpen ? 'active' : ''}`}>
                <span></span>
                <span></span>
                <span></span>
              </span>
            </button>
            <Link to="/" className="navbar-brand">
              <div className="brand-logo">
                <span className="brand-icon">🌐</span>
                <div className="brand-gradient-ring"></div>
              </div>
              <div className="brand-text">
                <span className="brand-name">CheckNet</span>
              </div>
            </Link>
          </div>

          <div className="navbar-right">
            <div className={`navbar-status ${navigator.onLine ? 'online' : 'offline'}`} title={navigator.onLine ? 'Çevrimiçi' : 'Çevrimdışı'}>
              <div className="status-dot"></div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Sidebar Navigation - Modern Glass Effect */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>
        <div className="sidebar-content">
          <div className="sidebar-header">
            <div className="sidebar-brand">
              <div className="sidebar-logo">
                <span className="sidebar-icon">🌐</span>
                <div className="sidebar-logo-glow"></div>
              </div>
              <div className="sidebar-brand-info">
                <h2 className="sidebar-brand-name">CheckNet</h2>
              </div>
            </div>
            <button 
              className="sidebar-close"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Kapat"
            >
              ✕
            </button>
          </div>

          <nav className="sidebar-nav">
            <ul className="sidebar-menu">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
                    onClick={() => setIsSidebarOpen(false)}
                  >
                    <span className="sidebar-link-icon">{item.icon}</span>
                    <span className="sidebar-link-text">{item.label}</span>
                    {isActive(item.path) && (
                      <div className="sidebar-link-indicator"></div>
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
