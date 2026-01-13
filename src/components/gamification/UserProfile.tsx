import { useState, useEffect } from 'react';
import { OutageService } from '../../services/outageService';
import { SpeedTestService } from '../../services/speedTestService';
import { GamificationService } from '../../services/gamificationService';
import './UserProfile.css';

export function UserProfile() {
  const [stats, setStats] = useState({
    totalReports: 0,
    totalSpeedTests: 0,
    contributionScore: 0,
    badges: [] as string[],
    level: 1,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserStats();
  }, []);

  const loadUserStats = async () => {
    try {
      const [reports, tests, userStats] = await Promise.all([
        OutageService.getAllReports(),
        SpeedTestService.getTestHistory(10000),
        GamificationService.getUserStats(),
      ]);

      setStats({
        totalReports: reports.length,
        totalSpeedTests: tests.length,
        contributionScore: userStats.totalPoints || 0,
        badges: (userStats.badges || []).map((b: any) => b.name || b),
        level: userStats.level || 1,
      });
    } catch (error) {
      console.error('Error loading user stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="user-profile-loading">
        <div className="loading-spinner-small"></div>
      </div>
    );
  }

  const getLevelProgress = () => {
    const currentLevelPoints = (stats.level - 1) * 100;
    const nextLevelPoints = stats.level * 100;
    const progress = ((stats.contributionScore - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;
    return Math.min(Math.max(progress, 0), 100);
  };

  return (
    <div className="user-profile-card">
      <div className="user-profile-header">
        <h3 className="user-profile-title">Profil İstatistikleri</h3>
      </div>
      <div className="user-profile-content">
        <div className="user-level-section">
          <div className="user-level-badge">
            <span className="level-number">{stats.level}</span>
            <span className="level-label">Seviye</span>
          </div>
          <div className="user-level-progress">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${getLevelProgress()}%` }}
              ></div>
            </div>
            <div className="progress-text">
              {stats.contributionScore} / {stats.level * 100} puan
            </div>
          </div>
        </div>

        <div className="user-stats-grid">
          <div className="user-stat-item">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalReports}</div>
              <div className="stat-label">Kesinti Raporu</div>
            </div>
          </div>
          <div className="user-stat-item">
            <div className="stat-icon">⚡</div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalSpeedTests}</div>
              <div className="stat-label">Hız Testi</div>
            </div>
          </div>
          <div className="user-stat-item">
            <div className="stat-icon">⭐</div>
            <div className="stat-content">
              <div className="stat-value">{stats.contributionScore}</div>
              <div className="stat-label">Katkı Puanı</div>
            </div>
          </div>
        </div>

        {stats.badges.length > 0 && (
          <div className="user-badges">
            <h4 className="badges-title">Rozetler</h4>
            <div className="badges-list">
              {stats.badges.map((badge, index) => (
                <div key={index} className="badge-item" title={badge}>
                  🏆
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
