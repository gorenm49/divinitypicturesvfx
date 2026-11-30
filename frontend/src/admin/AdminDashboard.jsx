import { useState } from 'react';
import { useData } from '../context/DataContext';
import ServicesManager from './components/ServicesManager';
import ProjectsManager from './components/ProjectsManager';
import RecommendationManager from './components/RecommendationManager';
import ShowreelsManager from './components/ShowreelsManager';
import HeroVideoManager from './components/HeroVideoManager';

export default function AdminDashboard({ onNavigateHome }) {
  const {
    services,
    projects,
    recommendations,
    showreels,
    heroVideos,
    currentUser,
    logout,
    resetAllToDefaults,
  } = useData();

  const [activeTab, setActiveTab] = useState('projects'); // 'services' | 'projects' | 'recommendations' | 'showreels'
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const navItems = [
    {
      id: 'projects',
      label: 'Filmography Projects',
      icon: 'movie',
      count: projects.length,
    },
    {
      id: 'recommendations',
      label: 'Recommendations',
      icon: 'auto_awesome',
      count: recommendations.length,
    },
    {
      id: 'services',
      label: 'Studio Services',
      icon: 'layers',
      count: services.length,
    },
    {
      id: 'showreels',
      label: 'Showreels Carousel',
      icon: 'video_library',
      count: showreels.length,
    },
    {
      id: 'hero',
      label: 'Hero Video',
      icon: 'smart_display',
      count: heroVideos.length,
    },
  ];

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
  };

  const handleReset = () => {
    resetAllToDefaults();
    setShowResetConfirm(false);
  };

  return (
    <div className="admin-dashboard-container">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${mobileSidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-logo">
            <span className="material-symbols-outlined logo-icon">shield_with_house</span>
            <div className="admin-logo-text">
              <span className="logo-brand">DIVINITY</span>
              <span className="logo-badge">ADMIN</span>
            </div>
          </div>
        </div>

        <nav className="admin-sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => handleTabChange(item.id)}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="admin-nav-label">{item.label}</span>
              <span className="admin-nav-badge">{item.count}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="admin-btn-action"
            style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--admin-gold)' }}
            onClick={() => setShowResetConfirm(true)}
            title="Restore default database records"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
              restart_alt
            </span>
            Restore Defaults
          </button>

          <button
            type="button"
            className="admin-btn-action"
            style={{ width: '100%', justifyContent: 'flex-start' }}
            onClick={onNavigateHome}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
              public
            </span>
            View Public Website
          </button>
        </div>
      </aside>

      {/* Mobile Backdrop Overlay */}
      {mobileSidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Content Area */}
      <div className="admin-main-content">
        {/* Top bar */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-sidebar-toggle"
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              aria-label="Toggle Navigation Menu"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <h1 className="admin-page-title">
              {navItems.find((n) => n.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="admin-topbar-right">
            <button
              type="button"
              className="admin-view-site-btn"
              onClick={onNavigateHome}
              title="Return to public portfolio"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                open_in_new
              </span>
              View Live Site
            </button>

            {/* User Profile Pill */}
            <div className="admin-user-pill">
              <img
                src={currentUser?.avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=Admin'}
                alt={currentUser?.name || 'Admin'}
                className="admin-user-avatar"
              />
              <div className="admin-user-info">
                <span className="admin-user-name">{currentUser?.name || 'Administrator'}</span>
                <span className="admin-user-role">
                  {currentUser?.authProvider === 'google' ? 'Google OAuth 2.0' : currentUser?.role || 'Admin'}
                </span>
              </div>
              <button
                type="button"
                className="admin-logout-btn"
                onClick={logout}
                title="Sign out of Admin Session"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                  logout
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="admin-body">
          {/* Quick Stats Grid */}
          <div className="admin-stats-grid">
            <div className="admin-stat-card" onClick={() => setActiveTab('projects')} style={{ cursor: 'pointer' }}>
              <div className="admin-stat-icon">
                <span className="material-symbols-outlined">movie</span>
              </div>
              <div>
                <div className="admin-stat-number">{projects.length}</div>
                <div className="admin-stat-label">Projects / Titles</div>
              </div>
            </div>

            <div className="admin-stat-card" onClick={() => setActiveTab('recommendations')} style={{ cursor: 'pointer' }}>
              <div className="admin-stat-icon">
                <span className="material-symbols-outlined">auto_awesome</span>
              </div>
              <div>
                <div className="admin-stat-number">{recommendations.length}</div>
                <div className="admin-stat-label">Recommendations</div>
              </div>
            </div>

            <div className="admin-stat-card" onClick={() => setActiveTab('services')} style={{ cursor: 'pointer' }}>
              <div className="admin-stat-icon">
                <span className="material-symbols-outlined">layers</span>
              </div>
              <div>
                <div className="admin-stat-number">{services.length}</div>
                <div className="admin-stat-label">Studio Services</div>
              </div>
            </div>

            <div className="admin-stat-card" onClick={() => setActiveTab('showreels')} style={{ cursor: 'pointer' }}>
              <div className="admin-stat-icon">
                <span className="material-symbols-outlined">video_library</span>
              </div>
              <div>
                <div className="admin-stat-number">{showreels.length}</div>
                <div className="admin-stat-label">Showreel Videos</div>
              </div>
            </div>
          </div>

          {/* Active Tab Component */}
          {activeTab === 'projects' && <ProjectsManager />}
          {activeTab === 'recommendations' && <RecommendationManager />}
          {activeTab === 'services' && <ServicesManager />}
          {activeTab === 'showreels' && <ShowreelsManager />}
          {activeTab === 'hero' && <HeroVideoManager />}
        </main>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="admin-modal-backdrop" onClick={() => setShowResetConfirm(false)}>
          <div className="admin-modal-window" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title" style={{ color: 'var(--admin-gold)' }}>
                Reset Database
              </h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setShowResetConfirm(false)}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="admin-modal-body">
              <p style={{ color: '#fff', fontSize: 14, lineHeight: 1.6 }}>
                Are you sure you want to reset all projects, recommendations, services, and showreels back to the original studio defaults? Any custom items you added will be reverted.
              </p>
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => setShowResetConfirm(false)}
              >
                Cancel
              </button>
              <button type="button" className="admin-btn-primary" onClick={handleReset}>
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
