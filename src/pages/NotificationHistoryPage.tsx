import { useState, useEffect } from 'react';
import { SEO } from '../components/layout/SEO';
import { useToastContext } from '../contexts/ToastContext';
import './NotificationHistoryPage.css';

interface NotificationHistoryItem {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  type: 'outage' | 'resolved' | 'crisis' | 'network';
}

export function NotificationHistoryPage() {
  const toast = useToastContext();
  const [notifications, setNotifications] = useState<NotificationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      // Get notifications from IndexedDB or localStorage
      // This is a placeholder - implement actual notification history storage
      const stored = localStorage.getItem('notificationHistory');
      if (stored) {
        const parsed = JSON.parse(stored);
        setNotifications(parsed.sort((a: NotificationHistoryItem, b: NotificationHistoryItem) => b.timestamp - a.timestamp));
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
    // Save to storage
    const updated = notifications.map(notif =>
      notif.id === id ? { ...notif, read: true } : notif
    );
    localStorage.setItem('notificationHistory', JSON.stringify(updated));
  };

  const markAllAsRead = () => {
    const updated = notifications.map(notif => ({ ...notif, read: true }));
    setNotifications(updated);
    localStorage.setItem('notificationHistory', JSON.stringify(updated));
    toast.success('Tüm bildirimler okundu olarak işaretlendi.');
  };

  const clearAll = () => {
    if (confirm('Tüm bildirimleri silmek istediğinize emin misiniz?')) {
      setNotifications([]);
      localStorage.removeItem('notificationHistory');
      toast.success('Tüm bildirimler silindi.');
    }
  };

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'unread') return !notif.read;
    if (filter === 'read') return notif.read;
    return true;
  });

  if (loading) {
    return (
      <div className="page-container">
        <div className="container">
          <div className="loading-state">Yükleniyor...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO 
        title="Bildirim Geçmişi"
        description="Aldığınız tüm bildirimlerin geçmişini görüntüleyin. Okundu/okunmadı durumlarını yönetin."
      />
      <div className="page-container">
        <div className="container">
          <div className="notification-history-header">
          <div>
            <h1 className="section-title">Bildirim Geçmişi</h1>
            <p className="notification-history-description">
              Tüm bildirimlerinizi buradan görüntüleyebilir ve yönetebilirsiniz.
            </p>
          </div>
          <div className="header-actions">
            {notifications.length > 0 && (
              <>
                <button
                  className="btn btn-secondary"
                  onClick={markAllAsRead}
                  type="button"
                >
                  Tümünü Okundu İşaretle
                </button>
                <button
                  className="btn btn-danger"
                  onClick={clearAll}
                  type="button"
                >
                  Tümünü Temizle
                </button>
              </>
            )}
          </div>
        </div>

        <div className="notification-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
            type="button"
          >
            Tümü ({notifications.length})
          </button>
          <button
            className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => setFilter('unread')}
            type="button"
          >
            Okunmamış ({notifications.filter(n => !n.read).length})
          </button>
          <button
            className={`filter-btn ${filter === 'read' ? 'active' : ''}`}
            onClick={() => setFilter('read')}
            type="button"
          >
            Okunmuş ({notifications.filter(n => n.read).length})
          </button>
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔔</div>
            <h2 className="empty-title">
              {filter === 'all' ? 'Henüz bildirim yok' : 'Bu kategoride bildirim yok'}
            </h2>
            <p className="empty-description">
              {filter === 'all'
                ? 'Henüz hiç bildirim almadınız. Bildirim tercihlerinizi ayarlayarak başlayabilirsiniz.'
                : 'Bu kategoride görüntülenecek bildirim bulunmuyor.'}
            </p>
            {filter === 'all' && (
              <a href="/" className="btn btn-primary">
                Bildirim Ayarlarına Git
              </a>
            )}
          </div>
        ) : (
          <div className="notification-list">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                onClick={() => !notification.read && markAsRead(notification.id)}
              >
                <div className="notification-icon">
                  {notification.type === 'outage' ? '⚠️' :
                   notification.type === 'resolved' ? '✅' :
                   notification.type === 'crisis' ? '🚨' : '🌐'}
                </div>
                <div className="notification-content">
                  <div className="notification-header">
                    <h3 className="notification-title">{notification.title}</h3>
                    {!notification.read && <span className="notification-badge">Yeni</span>}
                  </div>
                  <p className="notification-body">{notification.body}</p>
                  <div className="notification-time">
                    {new Date(notification.timestamp).toLocaleString('tr-TR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
    </>
  );
}
