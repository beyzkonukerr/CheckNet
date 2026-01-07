import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import './Navbar.css';

export function Navbar() {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🌐</span>
          <span className="brand-text">CheckNet</span>
        </Link>
        
        <ul className="navbar-menu">
          <li>
            <Link 
              to="/speed-test" 
              className={`navbar-link ${isActive('/speed-test') ? 'active' : ''}`}
            >
              ⚡ Hız Testi
            </Link>
          </li>
          <li>
            <Link 
              to="/map" 
              className={`navbar-link ${isActive('/map') ? 'active' : ''}`}
            >
              🗺️ Kesinti Haritası
            </Link>
          </li>
          <li>
            <Link 
              to="/isp-comparison" 
              className={`navbar-link ${isActive('/isp-comparison') ? 'active' : ''}`}
            >
              📊 ISS Karşılaştırma
            </Link>
          </li>
          <li>
            <Link 
              to="/history" 
              className={`navbar-link ${isActive('/history') ? 'active' : ''}`}
            >
              📈 Geçmiş
            </Link>
          </li>
        </ul>

        <div className="navbar-actions">
          <ThemeToggle />
          <div className="navbar-status">
            <span className={`status-indicator ${navigator.onLine ? 'online' : 'offline'}`}>
              {navigator.onLine ? '🟢 Çevrimiçi' : '🔴 Çevrimdışı'}
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}





