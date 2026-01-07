import { useState, useEffect } from 'react';
import { GamificationService } from '../../services/gamificationService';
import { NotificationService } from '../../services/notificationService';
import { UserStats, UserBadge } from '../../types';
import './UserStats.css';

export function UserStatsComponent() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [newBadges, setNewBadges] = useState<UserBadge[]>([]);
  const [showBadges, setShowBadges] = useState(false);

  useEffect(() => {
    loadStats();
    
    // Listen for badge unlocks
    const handleBadgeUnlock = async (event: Event) => {
      const customEvent = event as CustomEvent<UserBadge[]>;
      const badges = customEvent.detail;
      setNewBadges(badges);
      setShowBadges(true);
      loadStats();
      
      // Show notification for each badge
      for (const badge of badges) {
        try {
          await NotificationService.notifyBadgeUnlocked(badge.name, badge.icon);
        } catch (error) {
          console.warn('Notification error:', error);
        }
      }
      
      // Auto-hide after 5 seconds
      setTimeout(() => {
        setShowBadges(false);
        setNewBadges([]);
      }, 5000);
    };
    
    window.addEventListener('badge-unlocked', handleBadgeUnlock);
    
    return () => {
      window.removeEventListener('badge-unlocked', handleBadgeUnlock);
    };
  }, []);

  const loadStats = async () => {
    const userStats = await GamificationService.getUserStats();
    setStats(userStats);
  };

  if (!stats) {
    return null;
  }

  const progress = ((stats.totalPoints % 100) / 100) * 100;

  return (
    <>
      {/* Badge Unlock Notification */}
      {showBadges && newBadges.length > 0 && (
        <div className="badge-notification">
          <div className="badge-notification-content">
            <div className="badge-notification-icon">🎉</div>
            <div className="badge-notification-text">
              <strong>Yeni Rozet Kazandınız!</strong>
              {newBadges.map(badge => (
                <div key={badge.id} className="badge-notification-item">
                  <span className="badge-icon-large">{badge.icon}</span>
                  <div>
                    <div className="badge-name">{badge.name}</div>
                    <div className="badge-description">{badge.description}</div>
                  </div>
                </div>
              ))}
            </div>
            <button
              className="badge-notification-close"
              onClick={() => {
                setShowBadges(false);
                setNewBadges([]);
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* User Stats Card */}
      <div className="user-stats-card">
        <div className="user-stats-header">
          <h3 className="user-stats-title">📊 İstatistiklerim</h3>
        </div>
        
        <div className="user-stats-content">
          <div className="stats-row">
            <div className="stat-item-large">
              <div className="stat-label">Seviye</div>
              <div className="stat-value-large">{stats.level}</div>
            </div>
            <div className="stat-item-large">
              <div className="stat-label">Toplam Puan</div>
              <div className="stat-value-large">{stats.totalPoints}</div>
            </div>
          </div>

          <div className="level-progress">
            <div className="level-progress-label">
              <span>Seviye {stats.level}</span>
              <span>{stats.totalPoints % 100}/100</span>
            </div>
            <div className="level-progress-bar">
              <div
                className="level-progress-fill"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="level-progress-next">
              Seviye {stats.level + 1} için {stats.nextLevelPoints - stats.totalPoints} puan kaldı
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-icon">📝</div>
              <div className="stat-value">{stats.totalReports}</div>
              <div className="stat-label-small">Bildirim</div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">⚡</div>
              <div className="stat-value">{stats.totalSpeedTests}</div>
              <div className="stat-label-small">Hız Testi</div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">🏆</div>
              <div className="stat-value">{stats.badges.length}</div>
              <div className="stat-label-small">Rozet</div>
            </div>
          </div>

          {stats.badges.length > 0 && (
            <div className="badges-section">
              <h4 className="badges-title">Kazanılan Rozetler</h4>
              <div className="badges-grid">
                {stats.badges.map(badge => (
                  <div key={badge.id} className="badge-item unlocked">
                    <div className="badge-icon">{badge.icon}</div>
                    <div className="badge-name-small">{badge.name}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stats.badges.length === 0 && (
            <div className="badges-empty">
              <p>Henüz rozet kazanmadınız. Bildirim yaparak ve test yaparak rozet kazanabilirsiniz!</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

