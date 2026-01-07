import { useTheme } from '../../hooks/useTheme';
import './ThemeToggle.css';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="theme-toggle">
      <button
        className="theme-toggle-btn"
        onClick={() => {
          const themes: Array<'light' | 'dark' | 'auto'> = ['light', 'dark', 'auto'];
          const currentIndex = themes.indexOf(theme);
          const nextIndex = (currentIndex + 1) % themes.length;
          setTheme(themes[nextIndex]);
        }}
        title={`Tema: ${theme === 'light' ? 'Açık' : theme === 'dark' ? 'Koyu' : 'Otomatik'}`}
        aria-label="Tema değiştir"
      >
        {theme === 'light' && <span className="theme-icon">☀️</span>}
        {theme === 'dark' && <span className="theme-icon">🌙</span>}
        {theme === 'auto' && <span className="theme-icon">💻</span>}
      </button>
    </div>
  );
}

