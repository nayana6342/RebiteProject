import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Gift, Package, TrendingUp, CheckCircle, MapPin, Bell, Settings, Menu, Heart, Calendar, Clock, Award, Users, Activity, Star, Flame, Gem, Trophy, Sparkles, CheckCircle2, MessageSquare } from "lucide-react";
import DonorSidebar from "./DonorSidebar";
import UserContext from '../contexts/UserContext'
import DonateFoodPage from "./DonateFoodPage";
import FeedbackForm from "./FeedbackForm";

function DonorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [myDonations, setMyDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/donor/dashboard-data/', {
        headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
      });
      if (response.ok) {
        setDashboardData(await response.json());
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyDonations = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/my-donations/', {
        headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
      });
      if (response.ok) {
        setMyDonations(await response.json());
      }
    } catch (err) {
      console.error("Error fetching my donations:", err);
    }
  };

  const fetchNotifications = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
      const response = await fetch('http://127.0.0.1:8000/api/notifications/', {
        headers: { 'Authorization': `Token ${token}` }
      });
      if (response.ok) {
        setNotifications(await response.json());
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  const markAsRead = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/notifications/${id}/read/`, {
        method: 'POST',
        headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
      });
      if (response.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      } else {
        console.error('Failed to mark notification as read:', response.status);
      }
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/notifications/mark-all-read/', {
        method: 'POST',
        headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
      });
      if (response.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      } else {
        console.error('Failed to mark all notifications as read:', response.status);
      }
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchNotifications();
    const interval = setInterval(() => {
      fetchNotifications();
      fetchDashboardData();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab === "donations" || activeTab === "tracking") {
      fetchMyDonations();
    }
  }, [activeTab]);

  const handleNavigation = (page) => {
    setSidebarOpen(false);
    if (page === "overview") navigate("/donor-dashboard");
    else if (page === "donate") navigate("/donate-food");
    else if (page === "donations") navigate("/donor-donations");
    else if (page === "tracking") navigate("/track-pickup");
    else if (page === "impact") navigate("/donor-dashboard/impact");
    else setActiveTab(page);
  };

  const upcomingPickups = dashboardData?.upcoming_pickups || [];
  const recentActivity = dashboardData?.activities || [];
  const stats = dashboardData?.stats || {
    total_donations: 0,
    pending_pickups: 0,
    completed_donations: 0,
    meals_served: 0,
    food_saved: 0,
    ngo_helped: 0
  };

  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.9;
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }

        @keyframes glow {
          0%, 100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }

        @keyframes shine {
          0% {
            left: -100%;
            transition-property: left;
          }
          100% {
            left: 100%;
            transition-property: left;
          }
        }

        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        @keyframes rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes sparkle {
          0%, 100% {
            opacity: 0;
            transform: scale(0);
          }
          50% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes progressGrow {
          from {
            width: 0%;
          }
        }

        .floating-shape {
          animation: float 6s ease-in-out infinite;
        }

        .stat-card {
          animation: fadeInUp 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
          opacity: 0;
          position: relative;
          overflow: hidden;
          transform-style: preserve-3d;
          perspective: 1000px;
        }

        .stat-card:nth-child(1) { animation-delay: 0.1s; }
        .stat-card:nth-child(2) { animation-delay: 0.2s; }
        .stat-card:nth-child(3) { animation-delay: 0.3s; }
        .stat-card:nth-child(4) { animation-delay: 0.4s; }
        .stat-card:nth-child(5) { animation-delay: 0.5s; }
        .stat-card:nth-child(6) { animation-delay: 0.6s; }

        /* Smooth Card Movement on Hover */
        .stat-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 12px 32px rgba(132, 204, 22, 0.15), 0 0 20px rgba(132, 204, 22, 0.05) !important;
          transition: all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          background: linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%) !important;
          border-color: #d9f99d !important;
        }

        /* Shine effect on card hover */
        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
          z-index: 1;
          pointer-events: none;
        }

        .stat-card:hover::before {
          animation: shine 0.8s ease-in-out;
        }

        .stat-card:hover .stat-glow {
          opacity: 0.35;
          transform: scale(1.05);
        }

        .stat-card:hover .stat-value {
          transform: scale(1.01);
        }

        .stat-icon-container {
          transition: none;
        }

        .stat-glow {
          transition: all 0.4s ease;
        }

        .stat-value {
          transition: all 0.3s ease;
        }

        /* Enhanced List Item Hover */
        .list-item {
          animation: slideInRight 0.5s ease-out;
          position: relative;
          overflow: hidden;
        }

        .list-item::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 4px;
          height: 0;
          background: linear-gradient(180deg, #84cc16, #65a30d);
          transition: height 0.3s ease;
          z-index: 1;
        }

        .list-item:hover::before {
          height: 100%;
        }

        .list-item:hover {
          transform: translateX(8px);
          box-shadow: 0 8px 24px rgba(132, 204, 22, 0.12) !important;
          background: linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%) !important;
          border-color: #d9f99d !important;
        }

        .list-item:hover .list-icon-container {
          transform: scale(1.1);
          background: linear-gradient(135deg, #ecfccb 0%, #d9f99d 100%) !important;
          box-shadow: 0 6px 16px rgba(132, 204, 22, 0.2);
          border-color: #a3e635 !important;
        }

        .list-icon-container {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Badge Card with Flip Effect */
        .badge-card {
          position: relative;
          overflow: hidden;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          transform-style: preserve-3d;
        }

        .badge-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
          transition: left 0.6s ease;
          z-index: 1;
        }

        .badge-card:hover::before {
          left: 100%;
        }

        .badge-card:hover {
          transform: translateY(-8px) scale(1.03);
          box-shadow: 0 16px 40px rgba(132, 204, 22, 0.18) !important;
          background: linear-gradient(135deg, #f7fee7 0%, #ffffff 100%) !important;
          border-color: #d9f99d !important;
        }

        .badge-card:hover .badge-icon {
          transform: scale(1.15) rotate(8deg);
          box-shadow: 0 8px 24px rgba(132, 204, 22, 0.2);
        }

        .badge-icon {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Card with Lift and Glow */
        .card {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }

        .card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, rgba(132, 204, 22, 0.05), transparent);
          opacity: 0;
          transition: opacity 0.3s ease;
          border-radius: 24px;
          pointer-events: none;
        }

        .card:hover::before {
          opacity: 1;
        }

        .card:hover {
          box-shadow: 0 20px 48px rgba(132, 204, 22, 0.15), 0 0 60px rgba(132, 204, 22, 0.1) !important;
          transform: translateY(-6px) scale(1.01);
          border-color: rgba(132, 204, 22, 0.3) !important;
        }

        /* Quick Stats with Pulse */
        .quick-stat {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .quick-stat:hover {
          transform: scale(1.08) translateY(-4px);
          background: rgba(255, 255, 255, 0.1);
          border-radius: 16px;
        }

        .quick-stat-icon {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .quick-stat:hover .quick-stat-icon {
          transform: scale(1.3) rotate(-15deg);
          background: rgba(255, 255, 255, 0.25);
          animation: pulse 1s ease-in-out infinite;
        }

        .icon-btn:hover {
          transform: scale(1.12) rotate(-3deg);
          box-shadow: 0 8px 24px rgba(132, 204, 22, 0.15) !important;
          background: linear-gradient(135deg, #ecfccb 0%, #ffffff 100%) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .menu-btn {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .menu-btn:hover {
          transform: scale(1.08) rotate(-5deg);
          box-shadow: 0 8px 24px rgba(132, 204, 22, 0.2) !important;
          background: linear-gradient(135deg, #ecfccb 0%, #f7fee7 100%) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .primary-btn:hover {
          transform: translateY(-2px) scale(1.02);
          box-shadow: 0 12px 32px rgba(132, 204, 22, 0.5) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Notification with Slide */
        .notification-item {
          transition: all 0.3s ease;
          position: relative;
        }

        .notification-item::after {
          content: '→';
          position: absolute;
          right: 18px;
          top: 50%;
          transform: translateY(-50%) translateX(-10px);
          opacity: 0;
          color: #84cc16;
          font-weight: bold;
          font-size: 18px;
          transition: all 0.3s ease;
        }

        .notification-item:hover::after {
          opacity: 1;
          transform: translateY(-50%) translateX(0);
        }

        .notification-item:hover {
          transform: translateX(6px);
          border-left: 4px solid #84cc16 !important;
          background: linear-gradient(90deg, #f7fee7 0%, #ecfccb 100%) !important;
          box-shadow: 0 4px 12px rgba(132, 204, 22, 0.1);
        }

        .notification-item:hover .notification-dot {
          transform: scale(1.2);
        }

        /* Activity Item Hover */
        .activity-item {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .activity-item:hover {
          background: linear-gradient(90deg, #f7fee7 0%, #ecfccb 100%);
          transform: translateX(6px);
          border-left-color: #a3e635 !important;
          box-shadow: 0 4px 12px rgba(132, 204, 22, 0.08);
        }

        .activity-item:hover .activity-dot {
          transform: scale(1.3);
          box-shadow: 0 4px 12px rgba(132, 204, 22, 0.3);
        }

        /* Activity Dot Animation */
        .activity-dot {
          animation: pulse 2s ease-in-out infinite;
          transition: all 0.3s ease;
        }

        /* Avatar with Bounce */
        .donor-avatar {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .donor-avatar:hover {
          transform: scale(1.15) rotate(-8deg);
          box-shadow: 0 12px 32px rgba(132, 204, 22, 0.4) !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Status Badge Pop */
        .status-badge {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .status-badge:hover {
          transform: scale(1.12) rotate(-2deg);
          box-shadow: 0 8px 20px rgba(132, 204, 22, 0.25);
        }

        /* Track Button with Ripple */
        .track-button {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .track-button::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.5);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }

        .track-button:hover::before {
          width: 300px;
          height: 300px;
        }

        .track-button:hover {
          transform: translateY(-4px) scale(1.08);
          box-shadow: 0 16px 40px rgba(132, 204, 22, 0.6) !important;
        }

        .track-button:active {
          transform: translateY(-2px) scale(1.04);
        }

        /* Empty State Hover */
        .content-section {
          animation: fadeInUp 0.6s ease-out;
        }

        .empty-icon {
          transition: all 0.4s ease;
        }

        .empty-state:hover .empty-icon {
          transform: scale(1.15) rotate(5deg);
          animation: float 3s ease-in-out infinite;
          box-shadow: 0 12px 32px rgba(132, 204, 22, 0.2);
        }

        .shimmer-effect {
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }

        .glow-effect {
          animation: glow 2s ease-in-out infinite;
        }

        .pulse-animation {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .impact-progress-fill {
          animation: progressGrow 1.5s ease-out forwards;
        }
      `}</style>

      <div style={styles.container}>
        <DonorSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activeTab={activeTab} onNavigate={handleNavigation} />

        <div style={styles.main}>
          { }
          <div style={styles.header}>
            <div style={styles.headerLeft}>
              <button
                className="menu-btn"
                style={styles.menuBtn}
                onClick={() => setSidebarOpen(true)}
              >
                <Menu size={24} />
              </button>
              <div>
                <h1 style={styles.pageTitle}>
                  {activeTab === "overview" && "Dashboard Overview"}
                  {activeTab === "donate" && "Donate Food"}
                  {activeTab === "donations" && "My Donations"}
                  {activeTab === "tracking" && "Track Pickup Status"}
                  {activeTab === "impact" && "My Impact"}
                </h1>
                <p style={styles.pageSubtitle}>
                  {activeTab === "overview" && "Welcome back! Here's your donation summary"}
                  {activeTab === "donate" && "Share your surplus food with those in need"}
                  {activeTab === "donations" && "View and manage all your food donations"}
                  {activeTab === "tracking" && "Monitor pickup and delivery status"}
                  {activeTab === "impact" && "See the difference you're making"}
                </p>
              </div>
            </div>
            <div style={styles.headerRight}>
              <div style={{ position: 'relative' }}>
                <button
                  className="icon-btn"
                  style={styles.iconBtn}
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <Bell size={20} />
                  {notifications.filter(n => !n.is_read).length > 0 && (
                    <span style={styles.notificationBadge} className="pulse-animation">
                      {notifications.filter(n => !n.is_read).length}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <>
                    <div
                      style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 999
                      }}
                      onClick={() => setShowNotifications(false)}
                    />
                    <div style={styles.notificationDropdown}>
                      <div style={styles.dropdownHeader}>
                        <div>
                          <h3 style={styles.dropdownTitle}>Notifications</h3>
                          {notifications.filter(n => !n.is_read).length > 0 && (
                            <p style={styles.dropdownSubtitle}>
                              {notifications.filter(n => !n.is_read).length} unread message{notifications.filter(n => !n.is_read).length > 1 ? 's' : ''}
                            </p>
                          )}
                        </div>
                        {notifications.filter(n => !n.is_read).length > 0 && (
                          <button
                            className="primary-btn"
                            onClick={markAllAsRead}
                            style={styles.markAllReadBtn}
                          >
                            <CheckCircle2 size={14} strokeWidth={2.5} />
                            Mark all as read
                          </button>
                        )}
                      </div>
                      <div style={styles.notificationList}>
                        {notifications.length === 0 ? (
                          <div style={styles.emptyNotifications}>
                            <div style={styles.notificationEmptyIcon}>
                              <Bell size={32} color="#84cc16" strokeWidth={2} />
                            </div>
                            <p style={styles.emptyText}>No notifications yet</p>
                            <p style={styles.emptySubtext}>You're all caught up!</p>
                          </div>
                        ) : (
                          notifications.slice(0, 10).map(n => (
                            <div
                              key={n.id}
                              className="notification-item"
                              style={{
                                ...styles.notificationItem,
                                background: n.is_read ? 'transparent' : 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)'
                              }}
                              onClick={() => markAsRead(n.id)}
                            >
                              <div style={styles.notificationDot}>
                                {!n.is_read && <div style={styles.activeDot} className="glow-effect" />}
                              </div>
                              <div style={styles.notificationText}>
                                <p style={styles.notificationMsg}>{n.message}</p>
                                <span style={styles.notificationTime}>
                                  {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="donor-avatar" style={styles.donorAvatarSmall} onClick={() => navigate('/donor-profile')}>
                {user && user.profile_picture ? (
                  <img
                    src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`}
                    alt={user.name || 'Donor'}
                    style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  (user && user.name) ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'D'
                )}
              </div>
            </div>
          </div>

          <div style={styles.content}>

            <div style={{
              position: 'absolute',
              top: '8%',
              right: '5%',
              width: '450px',
              height: '450px',
              background: 'radial-gradient(circle, rgba(132, 204, 22, 0.12) 0%, rgba(132, 204, 22, 0.04) 40%, transparent 70%)',
              borderRadius: '50%',
              pointerEvents: 'none',
              zIndex: 0
            }} className="floating-shape" />
            <div
              className="floating-shape"
              style={{
                position: 'absolute',
                bottom: '12%',
                left: '6%',
                width: '380px',
                height: '380px',
                background: 'radial-gradient(circle, rgba(77, 124, 15, 0.1) 0%, rgba(77, 124, 15, 0.03) 40%, transparent 70%)',
                borderRadius: '50%',
                pointerEvents: 'none',
                zIndex: 0,
                animationDelay: '2s'
              }}
            />
            <div
              className="floating-shape"
              style={{
                position: 'absolute',
                top: '45%',
                right: '15%',
                width: '320px',
                height: '320px',
                background: 'radial-gradient(circle, rgba(251, 146, 60, 0.08) 0%, transparent 70%)',
                borderRadius: '50%',
                pointerEvents: 'none',
                zIndex: 0,
                animationDelay: '4s'
              }}
            />

            {activeTab === "overview" && (
              <div className="content-section" style={{ position: 'relative', zIndex: 1 }}>

                <div style={styles.statsGrid}>

                  <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statGlow} />
                    <div style={styles.statHeader}>
                      <div className="stat-icon-container" style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)" }}>
                        <Gift size={28} color="#84cc16" strokeWidth={2.5} />
                      </div>
                      <div style={{ ...styles.statBadge, background: "#f7fee7", color: "#365314" }}>
                        <Sparkles size={14} />
                        <span>Total</span>
                      </div>
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statLabel}>Total Donations</div>
                      <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.total_donations}</div>
                      <div style={styles.statChange}>
                        <span style={{ color: "#84cc16", fontWeight: "700" }}>✓</span> Shared surplus
                      </div>
                    </div>
                    <div style={{ ...styles.statProgress, background: "#ecfccb" }}>
                      <div style={{ ...styles.statProgressBar, width: "100%", background: "linear-gradient(90deg, #84cc16 0%, #4d7c0f 100%)" }}></div>
                    </div>
                  </div>

                  <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statGlow} />
                    <div style={styles.statHeader}>
                      <div className="stat-icon-container" style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)" }}>
                        <Clock size={28} color="#d97706" strokeWidth={2.5} />
                      </div>
                      <div style={{ ...styles.statBadge, background: "#fef3c7", color: "#92400e" }}>
                        <Activity size={14} />
                        <span>Pending</span>
                      </div>
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statLabel}>Pending Approval</div>
                      <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #b45309 0%, #d97706 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.pending_admin}</div>
                      <div style={styles.statChange}>
                        <span style={{ color: "#d97706", fontWeight: "700" }}>•</span> Awaiting verification
                      </div>
                    </div>
                    <div style={{ ...styles.statProgress, background: "#fde68a" }}>
                      <div style={{ ...styles.statProgressBar, width: "65%", background: "linear-gradient(90deg, #d97706 0%, #b45309 100%)" }}></div>
                    </div>
                  </div>

                  <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statGlow} />
                    <div style={styles.statHeader}>
                      <div className="stat-icon-container" style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)" }}>
                        <MapPin size={28} color="#2563eb" strokeWidth={2.5} />
                      </div>
                      <div style={{ ...styles.statBadge, background: "#dbeafe", color: "#1e40af" }}>
                        <TrendingUp size={14} />
                        <span>Active</span>
                      </div>
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statLabel}>Active Pickups</div>
                      <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.active_pickups}</div>
                      <div style={styles.statChange}>
                        <span style={{ color: "#2563eb", fontWeight: "700" }}>→</span> NGO matching active
                      </div>
                    </div>
                    <div style={{ ...styles.statProgress, background: "#bfdbfe" }}>
                      <div style={{ ...styles.statProgressBar, width: "70%", background: "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)" }}></div>
                    </div>
                  </div>

                  <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statGlow} />
                    <div style={styles.statHeader}>
                      <div className="stat-icon-container" style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #fae8ff 0%, #f3e8ff 100%)" }}>
                        <Package size={28} color="#9333ea" strokeWidth={2.5} />
                      </div>
                      <div style={{ ...styles.statBadge, background: "#fae8ff", color: "#7e22ce" }}>
                        <CheckCircle size={14} />
                        <span>Done</span>
                      </div>
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statLabel}>Collected</div>
                      <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #7e22ce 0%, #9333ea 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.collected_donations}</div>
                      <div style={styles.statChange}>
                        <span style={{ color: "#9333ea", fontWeight: "700" }}>✓</span> Successfully picked
                      </div>
                    </div>
                    <div style={{ ...styles.statProgress, background: "#f3e8ff" }}>
                      <div style={{ ...styles.statProgressBar, width: "85%", background: "linear-gradient(90deg, #9333ea 0%, #7e22ce 100%)" }}></div>
                    </div>
                  </div>

                  <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statGlow} />
                    <div style={styles.statHeader}>
                      <div className="stat-icon-container" style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)" }}>
                        <CheckCircle size={28} color="#10b981" strokeWidth={2.5} />
                      </div>
                      <div style={{ ...styles.statBadge, background: "#ecfdf5", color: "#047857" }}>
                        <Sparkles size={14} />
                        <span>Success</span>
                      </div>
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statLabel}>Distributed</div>
                      <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #047857 0%, #10b981 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.distributed_donations}</div>
                      <div style={styles.statChange}>
                        <span style={{ color: "#10b981", fontWeight: "700" }}>✓</span> Reached beneficiaries
                      </div>
                    </div>
                    <div style={{ ...styles.statProgress, background: "#d1fae5" }}>
                      <div style={{ ...styles.statProgressBar, width: "90%", background: "linear-gradient(90deg, #10b981 0%, #047857 100%)" }}></div>
                    </div>
                  </div>

                  <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statGlow} />
                    <div style={styles.statHeader}>
                      <div className="stat-icon-container" style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)" }}>
                        <Heart size={28} color="#ef4444" strokeWidth={2.5} />
                      </div>
                      <div style={{ ...styles.statBadge, background: "#fee2e2", color: "#b91c1c" }}>
                        <Heart size={14} />
                        <span>Impact</span>
                      </div>
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statLabel}>Meals Served</div>
                      <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.meals_served}</div>
                      <div style={styles.statChange}>
                        <span style={{ color: "#ef4444", fontWeight: "700" }}>♥</span> Total lives touched
                      </div>
                    </div>
                    <div style={{ ...styles.statProgress, background: "#fecaca" }}>
                      <div style={{ ...styles.statProgressBar, width: "95%", background: "linear-gradient(90deg, #ef4444 0%, #dc2626 100%)" }}></div>
                    </div>
                  </div>
                </div >

                < div style={styles.twoColumnGrid} >

                  < div style={styles.section} >
                    <div style={styles.sectionHeader}>
                      <div>
                        <h2 style={styles.sectionTitle}>
                          <span style={{ background: "linear-gradient(135deg, #84cc16 0%, #65a30d 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Upcoming Pickups</span>
                        </h2>
                        <p style={styles.sectionSubtitle}>Your scheduled donation pickups</p>
                      </div>
                    </div>
                    <div className="card" style={styles.card}>
                      <div style={styles.listContainer}>
                        {upcomingPickups.length === 0 ? (
                          <div style={styles.emptyState}>
                            <div className="empty-icon" style={styles.emptyIcon}>
                              <Calendar size={48} color="#84cc16" strokeWidth={1.5} />
                            </div>
                            <h3 style={styles.emptyTitle}>No Upcoming Pickups</h3>
                            <p style={styles.emptyText}>Your scheduled pickups will appear here</p>
                          </div>
                        ) : (
                          upcomingPickups.map((pickup) => (
                            <div key={pickup.id} className="list-item" style={styles.listItem}>
                              <div style={styles.listIconContainer}>
                                <Calendar size={20} color="#84cc16" strokeWidth={2.5} />
                              </div>
                              <div style={styles.listContent}>
                                <div style={styles.listTitle}>{pickup.items}</div>
                                <div style={styles.listSubtitle}>
                                  <Clock size={14} style={{ marginRight: "6px" }} />
                                  {pickup.date}
                                </div>
                                <div style={styles.listSubtitle}>
                                  <MapPin size={14} style={{ marginRight: "6px" }} />
                                  {pickup.location}
                                </div>
                              </div>
                              <div className="status-badge" style={styles.statusBadge}>Scheduled</div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div >

                  < div style={styles.section} >
                    <div style={styles.sectionHeader}>
                      <div>
                        <h2 style={styles.sectionTitle}>
                          <span style={{ background: "linear-gradient(135deg, #84cc16 0%, #65a30d 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Recent Activity</span>
                        </h2>
                        <p style={styles.sectionSubtitle}>Latest donation updates</p>
                      </div>
                    </div>
                    <div className="card" style={styles.card}>
                      <div style={styles.listContainer}>
                        {recentActivity.length === 0 ? (
                          <div style={styles.emptyState}>
                            <div className="empty-icon" style={styles.emptyIcon}>
                              <Activity size={48} color="#84cc16" strokeWidth={1.5} />
                            </div>
                            <h3 style={styles.emptyTitle}>No Recent Activity</h3>
                            <p style={styles.emptyText}>Your activity will appear here</p>
                          </div>
                        ) : (
                          recentActivity.map((activity) => (
                            <div key={activity.id} style={styles.activityItem}>
                              <div className="activity-dot" style={{
                                ...styles.activityDot,
                                background: activity.status === 'success' ? 'linear-gradient(135deg, #10b981 0%, #047857 100%)' :
                                  activity.status === 'pending' ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' : 'linear-gradient(135deg, #84cc16 0%, #65a30d 100%)'
                              }} />
                              <div style={styles.activityContent}>
                                <div style={styles.activityTitle}>{activity.action}</div>
                                <div style={styles.activityTime}>{activity.time}</div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div >
                </div >

                < div style={styles.quickStatsBar} >
                  <div className="quick-stat" style={styles.quickStat}>
                    <div className="quick-stat-icon" style={styles.quickStatIcon}>
                      <Activity size={24} color="#ffffff" strokeWidth={2.5} />
                    </div>
                    <div>
                      <div style={styles.quickStatValue}>89%</div>
                      <div style={styles.quickStatLabel}>Success Rate</div>
                    </div>
                  </div>
                  <div className="quick-stat" style={styles.quickStat}>
                    <div className="quick-stat-icon" style={styles.quickStatIcon}>
                      <Users size={24} color="#ffffff" strokeWidth={2.5} />
                    </div>
                    <div>
                      <div style={styles.quickStatValue}>{stats.ngo_helped}</div>
                      <div style={styles.quickStatLabel}>NGOs Helped</div>
                    </div>
                  </div>
                  <div className="quick-stat" style={styles.quickStat}>
                    <div className="quick-stat-icon" style={styles.quickStatIcon}>
                      <Award size={24} color="#ffffff" strokeWidth={2.5} />
                    </div>
                    <div>
                      <div style={styles.quickStatValue}>Gold</div>
                      <div style={styles.quickStatLabel}>Donor Status</div>
                    </div>
                  </div>
                  <div className="quick-stat" style={styles.quickStat}>
                    <div className="quick-stat-icon" style={styles.quickStatIcon}>
                      <TrendingUp size={24} color="#ffffff" strokeWidth={2.5} />
                    </div>
                    <div>
                      <div style={styles.quickStatValue}>{stats.food_saved}kg</div>
                      <div style={styles.quickStatLabel}>Food Saved</div>
                    </div>
                  </div>
                </div >

                < div style={styles.section} >
                  <div style={styles.sectionHeader}>
                    <div>
                      <h2 style={styles.sectionTitle}>
                        <span style={{ background: "linear-gradient(135deg, #84cc16 0%, #65a30d 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Impact Breakdown</span>
                      </h2>
                      <p style={styles.sectionSubtitle}>Understanding your contribution's reach</p>
                    </div>
                  </div>
                  <div style={styles.impactBreakdownGrid}>
                    <div className="badge-card" style={styles.impactCard}>
                      <div style={styles.impactCardHeader}>
                        <div className="badge-icon" style={{ ...styles.impactIconSmall, background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)", border: "2px solid #a7f3d0" }}>
                          <CheckCircle size={28} color="#059669" strokeWidth={2.5} />
                        </div>
                        <div style={styles.impactPercentage}>
                          <span style={{ background: "linear-gradient(135deg, #047857 0%, #059669 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                            {stats.distributed_donations > 0 ? Math.round((stats.distributed_donations / stats.total_donations) * 100) : 0}%
                          </span>
                        </div>
                      </div>
                      <div style={styles.impactCardContent}>
                        <div style={styles.impactCardTitle}>Completion Rate</div>
                        <div style={styles.impactCardValue}>{stats.distributed_donations} / {stats.total_donations}</div>
                        <div style={styles.impactCardDescription}>Donations successfully distributed to communities</div>
                      </div>
                      <div style={styles.impactProgressBar}>
                        <div className="impact-progress-fill" style={{ ...styles.impactProgressFill, width: `${stats.total_donations > 0 ? (stats.distributed_donations / stats.total_donations) * 100 : 0}%`, background: "linear-gradient(90deg, #059669 0%, #047857 100%)" }}></div>
                      </div>
                    </div>

                    <div className="badge-card" style={styles.impactCard}>
                      <div style={styles.impactCardHeader}>
                        <div className="badge-icon" style={{ ...styles.impactIconSmall, background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)", border: "2px solid #93c5fd" }}>
                          <Package size={28} color="#2563eb" strokeWidth={2.5} />
                        </div>
                        <div style={styles.impactPercentage}>
                          <span style={{ background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                            {stats.collected_donations > 0 ? Math.round((stats.collected_donations / stats.total_donations) * 100) : 0}%
                          </span>
                        </div>
                      </div>
                      <div style={styles.impactCardContent}>
                        <div style={styles.impactCardTitle}>Collection Rate</div>
                        <div style={styles.impactCardValue}>{stats.collected_donations} / {stats.total_donations}</div>
                        <div style={styles.impactCardDescription}>Donations picked up by NGO partners</div>
                      </div>
                      <div style={styles.impactProgressBar}>
                        <div className="impact-progress-fill" style={{ ...styles.impactProgressFill, width: `${stats.total_donations > 0 ? (stats.collected_donations / stats.total_donations) * 100 : 0}%`, background: "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)" }}></div>
                      </div>
                    </div>

                    <div className="badge-card" style={styles.impactCard}>
                      <div style={styles.impactCardHeader}>
                        <div className="badge-icon" style={{ ...styles.impactIconSmall, background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)", border: "2px solid #fcd34d" }}>
                          <Users size={28} color="#d97706" strokeWidth={2.5} />
                        </div>
                        <div style={styles.impactPercentage}>
                          <span style={{ background: "linear-gradient(135deg, #b45309 0%, #d97706 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                            {stats.ngo_helped}+
                          </span>
                        </div>
                      </div>
                      <div style={styles.impactCardContent}>
                        <div style={styles.impactCardTitle}>Partner Organizations</div>
                        <div style={styles.impactCardValue}>{stats.ngo_helped} NGOs</div>
                        <div style={styles.impactCardDescription}>Organizations benefiting from your generosity</div>
                      </div>
                      <div style={styles.impactProgressBar}>
                        <div className="impact-progress-fill" style={{ ...styles.impactProgressFill, width: "100%", background: "linear-gradient(90deg, #d97706 0%, #b45309 100%)" }}></div>
                      </div>
                    </div>

                    <div className="badge-card" style={styles.impactCard}>
                      <div style={styles.impactCardHeader}>
                        <div className="badge-icon" style={{ ...styles.impactIconSmall, background: "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)", border: "2px solid #fca5a5" }}>
                          <Heart size={28} color="#dc2626" strokeWidth={2.5} />
                        </div>
                        <div style={styles.impactPercentage}>
                          <span style={{ background: "linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                            {stats.meals_served}
                          </span>
                        </div>
                      </div>
                      <div style={styles.impactCardContent}>
                        <div style={styles.impactCardTitle}>Lives Impacted</div>
                        <div style={styles.impactCardValue}>{stats.meals_served} meals</div>
                        <div style={styles.impactCardDescription}>People fed through your contributions</div>
                      </div>
                      <div style={styles.impactProgressBar}>
                        <div className="impact-progress-fill" style={{ ...styles.impactProgressFill, width: "100%", background: "linear-gradient(90deg, #dc2626 0%, #b91c1c 100%)" }}></div>
                      </div>
                    </div>
                  </div>
                </div >
              </div >
            )
            }

            {
              activeTab === "donate" && (
                <DonateFoodPage onNavigate={handleNavigation} />
              )
            }

            {
              activeTab === "donations" && (
                <div className="content-section" style={styles.section}>
                  <div className="card" style={styles.card}>
                    <div style={styles.listContainer}>
                      {myDonations.length === 0 ? (
                        <div style={styles.emptyState}>
                          <div className="empty-icon" style={styles.emptyIcon}>
                            <Package size={48} color="#84cc16" strokeWidth={1.5} />
                          </div>
                          <h3 style={styles.emptyTitle}>No Donations Yet</h3>
                          <p style={styles.emptyText}>Start by sharing your surplus food!</p>
                        </div>
                      ) : (
                        myDonations.map((donation, index) => (
                          <div key={donation.id} className="list-item" style={{ ...styles.listItem, animationDelay: `${index * 0.1}s` }}>
                            <div style={styles.listIconContainer}>
                              <Package size={20} color="#84cc16" strokeWidth={2.5} />
                            </div>
                            <div style={styles.listContent}>
                              <div style={styles.listTitle}>{donation.food_type}</div>
                              <div style={styles.listSubtitle}>
                                <Clock size={14} style={{ marginRight: "6px" }} />
                                {new Date(donation.created_at).toLocaleDateString()}
                              </div>
                              <div style={styles.listSubtitle}>
                                <Activity size={14} style={{ marginRight: "6px" }} />
                                Quantity: {donation.quantity}
                              </div>
                            </div>
                            <div className="status-badge" style={{
                              ...styles.statusBadge,
                              background: donation.status === 'distributed' ? 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)' : 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
                              color: donation.status === 'distributed' ? '#047857' : '#4d7c0f',
                              border: donation.status === 'distributed' ? '2px solid #d1fae5' : '2px solid #ecfccb'
                            }}>
                              {donation.status.replace(/_/g, ' ').toUpperCase()}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )
            }

            {
              activeTab === "tracking" && (
                <div className="content-section" style={styles.section}>
                  <div className="card" style={styles.card}>
                    <div style={styles.listContainer}>
                      {myDonations.filter(d => ['assigned_to_ngo', 'accepted_by_ngo', 'ngo_on_the_way', 'collected'].includes(d.status)).length === 0 ? (
                        <div style={styles.emptyState}>
                          <div className="empty-icon" style={styles.emptyIcon}>
                            <MapPin size={48} color="#84cc16" strokeWidth={1.5} />
                          </div>
                          <h3 style={styles.emptyTitle}>No Active Pickups</h3>
                          <p style={styles.emptyText}>Your active donation tracking will appear here</p>
                        </div>
                      ) : (
                        myDonations.filter(d => ['assigned_to_ngo', 'accepted_by_ngo', 'ngo_on_the_way', 'collected'].includes(d.status)).map((donation, index) => (
                          <div key={donation.id} className="list-item" style={{ ...styles.listItem, animationDelay: `${index * 0.1}s` }}>
                            <div style={styles.listIconContainer}>
                              <TrendingUp size={20} color="#84cc16" strokeWidth={2.5} />
                            </div>
                            <div style={styles.listContent}>
                              <div style={styles.listTitle}>{donation.food_type}</div>
                              <p style={{ ...styles.listSubtitle, color: '#111827', fontWeight: '700' }}>
                                Status: {donation.status.replace(/_/g, ' ').toUpperCase()}
                              </p>
                              <div style={styles.listSubtitle}>
                                <Users size={14} style={{ marginRight: "6px" }} />
                                NGO: {donation.ngo_name || 'Assigning...'}
                              </div>
                            </div>
                            <button
                              className="track-button"
                              style={styles.trackButton}
                              onClick={() => navigate('/track-pickup')}
                            >
                              View Details
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )
            }

          </div >
        </div >
      </div >
      <FeedbackForm
        isOpen={showFeedbackForm}
        onClose={() => setShowFeedbackForm(false)}
        userRole="donor"
        user={user}
      />

      { }
      <button
        style={styles.fab}
        onClick={() => setShowFeedbackForm(true)}
        className="fab-btn"
      >
        <MessageSquare size={24} color="white" />
      </button>
      <style>{`
        .fab-btn {
          animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .fab-btn:hover {
          transform: scale(1.1) rotate(-5deg);
          box-shadow: 0 12px 28px rgba(245, 158, 11, 0.4) !important;
        }
        @keyframes scaleIn {
          from { transform: scale(0) rotate(90deg); opacity: 0; }
          to { transform: scale(1) rotate(0); opacity: 1; }
        }
      `}</style>
    </>
  );
}

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 50%, #d9f99d 100%)",
    fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
    overflow: "hidden",
    position: "relative"
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    width: "100%",
    height: "100vh"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "28px 40px",
    background: "linear-gradient(135deg, #ffffff 0%, #f7fee7 50%, #ecfccb 100%)",
    borderBottom: "1px solid #d9f99d",
    boxShadow: "0 4px 20px rgba(132, 204, 22, 0.08)",
    flexShrink: 0
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "20px"
  },
  menuBtn: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    border: "2px solid #d9f99d",
    background: "linear-gradient(135deg, #ecfccb 0%, #ffffff 100%)",
    color: "#84cc16",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(132, 204, 22, 0.1)"
  },
  pageTitle: {
    fontSize: "30px",
    fontWeight: "800",
    background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: "0 0 4px 0",
    letterSpacing: "-1px"
  },
  pageSubtitle: {
    fontSize: "14px",
    color: "#3f6212",
    margin: 0,
    fontWeight: "500"
  },
  headerRight: {
    display: "flex",
    gap: "12px",
    alignItems: "center"
  },
  iconBtn: {
    position: "relative",
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    border: "2px solid #d9f99d",
    background: "linear-gradient(135deg, #ecfccb 0%, #ffffff 100%)",
    color: "#65a30d",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(132, 204, 22, 0.1)"
  },
  notificationBadge: {
    position: "absolute",
    top: "-6px",
    right: "-6px",
    minWidth: "22px",
    height: "22px",
    borderRadius: "11px",
    background: "linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)",
    color: "#fff",
    fontSize: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    border: "3px solid #fff",
    padding: "0 6px",
    boxShadow: "0 6px 16px rgba(132, 204, 22, 0.5)"
  },
  donorAvatarSmall: {
    width: "48px",
    height: "48px",
    background: "linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
    fontWeight: "800",
    color: "#fff",
    boxShadow: "0 8px 24px rgba(132, 204, 22, 0.4)",
    cursor: "pointer",
    border: "2px solid rgba(255,255,255,0.3)",
    overflow: "hidden"
  },
  content: {
    flex: 1,
    overflowY: "auto",
    padding: "32px 40px 40px",
    background: "transparent",
    position: "relative"
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "24px",
    marginBottom: "32px"
  },
  statCard: {
    background: "#ffffff",
    padding: "28px",
    borderRadius: "24px",
    boxShadow: "0 8px 24px rgba(132, 204, 22, 0.1)",
    border: "1px solid rgba(132, 204, 22, 0.12)",
    position: "relative",
    overflow: "hidden",
    cursor: "pointer"
  },
  statGlow: {
    position: "absolute",
    top: "-50%",
    right: "-50%",
    width: "100%",
    height: "100%",
    background: "radial-gradient(circle, rgba(132, 204, 22, 0.15) 0%, transparent 70%)",
    pointerEvents: "none",
    opacity: 0.2
  },
  statHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "20px"
  },
  statIconContainer: {
    width: "64px",
    height: "64px",
    borderRadius: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    border: "2px solid rgba(255,255,255,0.5)",
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.08)"
  },
  statBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },
  statContent: {
    flex: 1,
    marginBottom: "16px"
  },
  statLabel: {
    fontSize: "12px",
    color: "#9ca3af",
    marginBottom: "10px",
    fontWeight: "700",
    letterSpacing: "1px",
    textTransform: "uppercase"
  },
  statValue: {
    fontSize: "42px",
    fontWeight: "900",
    color: "#111827",
    marginBottom: "8px",
    letterSpacing: "-2px",
    lineHeight: "1"
  },
  statChange: {
    fontSize: "13px",
    color: "#6b7280",
    fontWeight: "600"
  },
  statProgress: {
    width: "100%",
    height: "6px",
    borderRadius: "10px",
    overflow: "hidden",
    marginTop: "4px"
  },
  statProgressBar: {
    height: "100%",
    borderRadius: "10px",
    transition: "width 1s ease-in-out"
  },
  twoColumnGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "24px",
    marginBottom: "32px"
  },
  section: {
    marginBottom: "32px"
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "16px"
  },
  sectionTitle: {
    fontSize: "26px",
    fontWeight: "800",
    color: "#111827",
    margin: "0 0 8px 0",
    letterSpacing: "-0.8px"
  },
  sectionSubtitle: {
    fontSize: "14px",
    color: "#3f6212",
    margin: 0,
    fontWeight: "500"
  },
  card: {
    background: "#ffffff",
    borderRadius: "24px",
    boxShadow: "0 8px 24px rgba(132, 204, 22, 0.1)",
    overflow: "hidden",
    border: "1px solid rgba(132, 204, 22, 0.12)"
  },
  listContainer: {
    padding: "24px"
  },
  listItem: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "20px",
    background: "#ffffff",
    borderRadius: "16px",
    marginBottom: "12px",
    border: "2px solid #f7fee7",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(132, 204, 22, 0.04)",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
  },
  listIconContainer: {
    width: "50px",
    height: "50px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    border: "2px solid #d9f99d",
    boxShadow: "0 4px 12px rgba(132, 204, 22, 0.08)"
  },
  listContent: {
    flex: 1
  },
  listTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#111827",
    marginBottom: "6px",
    letterSpacing: "-0.3px"
  },
  listSubtitle: {
    fontSize: "13px",
    color: "#3f6212",
    display: "flex",
    alignItems: "center",
    marginBottom: "2px",
    fontWeight: "500"
  },
  statusBadge: {
    padding: "8px 18px",
    background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)",
    color: "#4d7c0f",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "700",
    border: "2px solid #ecfccb",
    letterSpacing: "0.5px",
    textTransform: "uppercase"
  },
  activityItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "16px",
    padding: "16px 20px",
    borderLeft: "3px solid #d9f99d",
    marginLeft: "8px",
    position: "relative",
    borderRadius: "0 12px 12px 0",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    cursor: "pointer"
  },
  activityDot: {
    width: "12px",
    height: "12px",
    borderRadius: "50%",
    flexShrink: 0,
    marginTop: "4px",
    position: "absolute",
    left: "-8px",
    border: "3px solid #fff",
    boxShadow: "0 2px 8px rgba(0,0,0,0.12)"
  },
  activityContent: {
    flex: 1,
    marginLeft: "16px"
  },
  activityTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#111827",
    marginBottom: "4px",
    letterSpacing: "-0.2px"
  },
  activityTime: {
    fontSize: "12px",
    color: "#9ca3af",
    fontWeight: "500"
  },
  quickStatsBar: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    padding: "32px",
    background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)",
    borderRadius: "24px",
    boxShadow: "0 12px 40px rgba(132, 204, 22, 0.3)",
    marginBottom: "32px",
    border: "1px solid rgba(255,255,255,0.2)"
  },
  quickStat: {
    display: "flex",
    alignItems: "center",
    gap: "16px"
  },
  quickStatIcon: {
    width: "56px",
    height: "56px",
    borderRadius: "16px",
    background: "rgba(255,255,255,0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid rgba(255,255,255,0.2)",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
  },
  quickStatValue: {
    fontSize: "22px",
    fontWeight: "900",
    color: "#ffffff",
    marginBottom: "2px",
    letterSpacing: "-0.5px"
  },
  quickStatLabel: {
    fontSize: "11px",
    color: "rgba(255,255,255,0.85)",
    fontWeight: "700",
    letterSpacing: "0.8px",
    textTransform: "uppercase"
  },
  impactBreakdownGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "24px"
  },
  impactCard: {
    background: "#ffffff",
    padding: "28px",
    borderRadius: "24px",
    boxShadow: "0 4px 16px rgba(132, 204, 22, 0.08)",
    border: "1px solid rgba(132, 204, 22, 0.12)",
    cursor: "pointer"
  },
  impactCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px"
  },
  impactIconSmall: {
    width: "56px",
    height: "56px",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 16px rgba(0, 0, 0, 0.08)"
  },
  impactPercentage: {
    fontSize: "24px",
    fontWeight: "900",
    letterSpacing: "-1px"
  },
  impactCardContent: {
    marginBottom: "16px"
  },
  impactCardTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#6b7280",
    marginBottom: "8px",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },
  impactCardValue: {
    fontSize: "28px",
    fontWeight: "900",
    color: "#111827",
    marginBottom: "8px",
    letterSpacing: "-1px"
  },
  impactCardDescription: {
    fontSize: "12px",
    color: "#9ca3af",
    lineHeight: "1.5",
    fontWeight: "500"
  },
  impactProgressBar: {
    width: "100%",
    height: "6px",
    background: "#f3f4f6",
    borderRadius: "10px",
    overflow: "hidden"
  },
  impactProgressFill: {
    height: "100%",
    borderRadius: "10px",
    transition: "width 0.3s ease"
  },
  emptyState: {
    textAlign: "center",
    padding: "60px 40px",
    maxWidth: "400px",
    margin: "0 auto"
  },
  emptyIcon: {
    width: "100px",
    height: "100px",
    background: "linear-gradient(135deg, #f7fee7, #ecfccb)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 24px",
    border: "3px solid #d9f99d",
    boxShadow: "0 8px 24px rgba(132, 204, 22, 0.15)"
  },
  emptyTitle: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#111827",
    margin: "0 0 12px 0",
    letterSpacing: "-0.5px"
  },
  emptyText: {
    fontSize: "14px",
    color: "#3f6212",
    margin: 0,
    lineHeight: "1.6",
    fontWeight: "500"
  },
  notificationDropdown: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: '12px',
    width: '340px',
    background: '#fff',
    borderRadius: '20px',
    boxShadow: '0 20px 60px rgba(132, 204, 22, 0.15)',
    border: '1px solid rgba(132, 204, 22, 0.12)',
    zIndex: 1000,
    overflow: 'hidden'
  },
  dropdownHeader: {
    padding: '20px',
    borderBottom: '2px solid #ecfccb',
    background: 'linear-gradient(135deg, #f7fee7, #ffffff)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  dropdownTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: '800',
    background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: '-0.3px'
  },
  dropdownSubtitle: {
    margin: '4px 0 0 0',
    fontSize: '12px',
    color: '#3f6212',
    fontWeight: '600',
    opacity: 0.8
  },
  markAllReadBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    background: 'linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 4px 12px rgba(132, 204, 22, 0.2)'
  },
  notificationList: {
    maxHeight: '400px',
    overflowY: 'auto'
  },
  notificationItem: {
    padding: '16px 18px',
    display: 'flex',
    gap: '14px',
    cursor: 'pointer',
    borderBottom: '1px solid #ecfccb',
    borderLeft: '3px solid transparent',
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
  },
  notificationDot: {
    marginTop: '4px'
  },
  activeDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    background: "linear-gradient(135deg, #84cc16, #4d7c0f)",
    boxShadow: '0 2px 8px rgba(132, 204, 22, 0.4)'
  },
  notificationText: {
    flex: 1
  },
  notificationMsg: {
    margin: '0 0 6px 0',
    fontSize: '13px',
    color: '#111827',
    lineHeight: '1.5',
    fontWeight: '600'
  },
  notificationTime: {
    fontSize: '11px',
    color: '#9ca3af',
    fontWeight: '500'
  },
  emptyNotifications: {
    padding: '40px 20px',
    textAlign: 'center'
  },
  notificationEmptyIcon: {
    width: "64px",
    height: "64px",
    background: "linear-gradient(135deg, #f7fee7, #ecfccb)",
    borderRadius: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
    border: "2px solid #d9f99d",
    boxShadow: "0 8px 20px rgba(132, 204, 22, 0.1)"
  },
  emptySubtext: {
    fontSize: "12px",
    color: "#9ca3af",
    margin: "4px 0 0 0",
    fontWeight: "500"
  },
  trackButton: {
    padding: "11px 22px",
    background: 'linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    fontSize: '13px',
    letterSpacing: '0.3px',
    boxShadow: '0 6px 20px rgba(132, 204, 22, 0.4)',
    position: 'relative'
  },
  fab: {
    position: 'fixed',
    bottom: '32px',
    right: '32px',
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    border: 'none',
    boxShadow: '0 8px 16px rgba(245, 158, 11, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 998
  }
};

export default DonorDashboard;