import { Link, useLocation } from 'react-router-dom';
import './Breadcrumb.css';

interface BreadcrumbItem {
  label: string;
  path: string;
}

const routeLabels: Record<string, string> = {
  '/': 'Ana Sayfa',
  '/speed-test': 'Hız Testi',
  '/map': 'Kesinti Haritası',
  '/isp-comparison': 'ISS Karşılaştırma',
  '/history': 'Geçmiş',
  '/announcements': 'Duyurular',
  '/settings': 'Ayarlar',
  '/help': 'Yardım',
  '/about': 'Hakkında',
  '/contact': 'İletişim',
  '/privacy': 'Gizlilik Politikası',
  '/terms': 'Kullanım Şartları',
};

export function Breadcrumb() {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Ana Sayfa', path: '/' },
    ...pathnames.map((value, index) => {
      const to = `/${pathnames.slice(0, index + 1).join('/')}`;
      return {
        label: routeLabels[to] || value.charAt(0).toUpperCase() + value.slice(1),
        path: to,
      };
    }),
  ];

  // Don't show breadcrumb on home page
  if (location.pathname === '/') {
    return null;
  }

  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol className="breadcrumb-list">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return (
            <li key={crumb.path} className="breadcrumb-item">
              {isLast ? (
                <span className="breadcrumb-current" aria-current="page">
                  {crumb.label}
                </span>
              ) : (
                <Link to={crumb.path} className="breadcrumb-link">
                  {crumb.label}
                </Link>
              )}
              {!isLast && <span className="breadcrumb-separator">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
