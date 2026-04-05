import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../styles/admin/dashboard.less';

export default function AdminDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBookings: 0,
    activeBookings: 0,
    totalRooms: 0,
    totalGuests: 0,
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    // Check if admin is logged in
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminEmail');
    navigate('/admin/login');
  };

  return (
    <div className="admin-dashboard">
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
        <div className="sidebar-header">
          <h2>NgocLinh Admin</h2>
          <button
            className="toggle-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
        </div>

        <nav className="sidebar-nav">
          <a href="/admin/dashboard" className="nav-item active">
            📊 {t('dashboard')}
          </a>
          <a href="/admin/bookings" className="nav-item">
            📅 {t('bookings_management')}
          </a>
          <a href="/admin/rooms" className="nav-item">
            🏨 {t('rooms_and_pricing')}
          </a>
          <a href="/admin/pricing" className="nav-item">
            💰 {t('pricing_rules')}
          </a>
          <a href="/admin/exchange-rates" className="nav-item">
            💵 {t('exchange_rates')}
          </a>
          <a href="/admin/room-service" className="nav-item">
            🔔 {t('room_service_alerts')}
          </a>
          <a href="/admin/reviews" className="nav-item">
            ⭐ {t('reviews_moderation')}
          </a>
          <a href="/admin/analytics" className="nav-item">
            📈 {t('analytics')}
          </a>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            {t('logout')}
          </button>
        </div>
      </aside>

      <main className="admin-content">
        <header className="admin-header">
          <h1>{t('admin_dashboard')}</h1>
          <div className="header-controls">
            <span className="admin-email">{localStorage.getItem('adminEmail')}</span>
            <button className="btn-logout" onClick={handleLogout}>
              {t('logout')}
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📅</div>
              <div className="stat-info">
                <h3>{t('total_bookings')}</h3>
                <p className="stat-number">{stats.totalBookings}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <h3>{t('active_bookings')}</h3>
                <p className="stat-number">{stats.activeBookings}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">🏨</div>
              <div className="stat-info">
                <h3>{t('total_rooms')}</h3>
                <p className="stat-number">{stats.totalRooms}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-info">
                <h3>{t('total_guests')}</h3>
                <p className="stat-number">{stats.totalGuests}</p>
              </div>
            </div>
          </section>

          <div className="dashboard-grid">
            <section className="dashboard-section">
              <h2>{t('quick_actions')}</h2>
              <div className="action-buttons">
                <a href="/admin/bookings" className="action-btn">
                  ➕ {t('new_booking')}
                </a>
                <a href="/admin/rooms" className="action-btn">
                  ➕ {t('add_room')}
                </a>
                <a href="/admin/pricing" className="action-btn">
                  ➕ {t('add_pricing_rule')}
                </a>
              </div>
            </section>

            <section className="dashboard-section">
              <h2>{t('recent_bookings')}</h2>
              <div className="placeholder">
                <p>{t('loading')}...</p>
              </div>
            </section>

            <section className="dashboard-section">
              <h2>{t('pending_requests')}</h2>
              <div className="placeholder">
                <p>{t('no_pending_requests')}</p>
              </div>
            </section>

            <section className="dashboard-section">
              <h2>{t('occupancy_rate')}</h2>
              <div className="placeholder">
                <p>{t('calculating')}...</p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
