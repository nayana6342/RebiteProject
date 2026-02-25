import { useState, useEffect, useContext, useRef } from "react";
import { Gift, Users, TrendingUp, MapPin, Bell, Settings, LogOut, CheckCircle, Clock, Search, Filter, Calendar, Phone, Mail, Package, Award, Heart, Star, Eye, Plus, UserPlus, Menu, MoreVertical, Map, Download, Truck, Activity, Sparkles, CheckCircle2, MessageSquare } from "lucide-react";
import NgoSidebar from "./NgoSidebar";
import UserContext from '../contexts/UserContext';
import { useNavigate } from "react-router-dom";
import FeedbackForm from "./FeedbackForm";

function NgoDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({ assigned_pickups: 0, completed_collections: 0, total_handled: 0, meals_saved: 0, availability_status: 'available' });
  const [activities, setActivities] = useState([]);
  const [historyDonations, setHistoryDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
      }
    } catch (err) {
      console.error(err);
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
      }
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {

    if (activeTab === "accepted") {
      fetchHistoryDonations();
    }
  }, [activeTab]);

  const fetchHistoryDonations = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/ngo/donations/?status=completed', {
        headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
      });
      if (response.ok) {
        setHistoryDonations(await response.json());
      }
    } catch (err) { console.error(err); }
  };

  const fetchDashboardData = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await fetch('http://127.0.0.1:8000/api/ngo/dashboard-data/', {
        headers: {
          'Authorization': `Token ${token}`
        }
      });

      if (response.status === 401) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userRole');
        navigate('/login');
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setActivities(data.activities);
      }
    } catch (err) {
      console.error("NGO Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async () => {
    const newStatus = stats.availability_status === 'available' ? 'busy' : 'available';
    try {
      const response = await fetch('http://127.0.0.1:8000/api/profile/update/', {
        method: 'PATCH',
        headers: {
          'Authorization': `Token ${localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ availability_status: newStatus })
      });
      if (response.ok) {
        setStats(prev => ({ ...prev, availability_status: newStatus }));
      }
    } catch (err) {
      console.error("Error updating availability:", err);
    }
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

        /* Smooth Card Movement on Hover */
        .stat-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 12px 32px rgba(22, 163, 74, 0.15), 0 0 20px rgba(22, 163, 74, 0.05) !important;
          transition: all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
          border-color: #86efac !important;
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
        .list-item, .activity-item-hover {
          animation: slideInRight 0.5s ease-out;
          position: relative;
          overflow: hidden;
        }

        .list-item::before, .activity-item-hover::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 4px;
          height: 0;
          background: linear-gradient(180deg, #16a34a, #15803d);
          transition: height 0.3s ease;
          z-index: 1;
        }

        .list-item:hover::before, .activity-item-hover:hover::before {
          height: 100%;
        }

        .list-item:hover, .activity-item-hover:hover {
          transform: translateX(4px);
          box-shadow: 0 8px 24px rgba(22, 163, 74, 0.12) !important;
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
          border-color: #86efac !important;
        }

        .list-item:hover .list-icon-container, .activity-item-hover:hover .activity-type-icon {
          transform: scale(1.1);
          background: linear-gradient(135deg, #dcfce7 0%, #86efac 100%) !important;
          box-shadow: 0 6px 16px rgba(22, 163, 74, 0.2);
          border-color: #86efac !important;
        }

        .list-icon-container, .activity-type-icon {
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
          background: linear-gradient(135deg, rgba(22, 163, 74, 0.05), transparent);
          opacity: 0;
          transition: opacity 0.3s ease;
          border-radius: 24px;
          pointer-events: none;
        }

        .card:hover::before {
          opacity: 1;
        }

        .card:hover {
          box-shadow: 0 20px 48px rgba(22, 163, 74, 0.15), 0 0 60px rgba(22, 163, 74, 0.1) !important;
          transform: translateY(-6px) scale(1.01);
          border-color: rgba(22, 163, 74, 0.3) !important;
        }

        /* Icon Button Effects */
        .icon-btn {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }

        .icon-btn::after {
          content: '';
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          border-radius: 14px;
          background: linear-gradient(135deg, #16a34a, #15803d);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .icon-btn:hover::after {
          opacity: 0.1;
        }

        .icon-btn:hover {
          transform: scale(1.15) rotate(-5deg);
          box-shadow: 0 10px 28px rgba(22, 163, 74, 0.2) !important;
        }

        .menu-btn {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .menu-btn:hover {
          transform: scale(1.1) rotate(-8deg);
          box-shadow: 0 10px 28px rgba(22, 163, 74, 0.2) !important;
          background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%) !important;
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
          color: #16a34a;
          font-weight: bold;
          font-size: 18px;
          transition: all 0.3s ease;
        }

        .notification-item:hover::after {
          opacity: 1;
          transform: translateY(-50%) translateX(0);
        }

        .notification-item:hover {
          transform: translateX(4px);
          border-left: 4px solid #16a34a !important;
          background: linear-gradient(90deg, #f0fdf4 0%, #dcfce7 100%) !important;
          box-shadow: 0 4px 12px rgba(22, 163, 74, 0.1);
        }

        .notification-item:hover .notification-dot {
          transform: scale(1.2);
        }

        /* Activity Dot Animation */
        .activity-dot {
          animation: pulse 2s ease-in-out infinite;
          transition: all 0.3s ease;
        }

        /* Avatar with Bounce */
        .ngo-avatar {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .ngo-avatar:hover {
          transform: scale(1.2) rotate(-10deg);
          box-shadow: 0 16px 40px rgba(22, 163, 74, 0.5) !important;
          animation: bounce 0.6s ease-in-out;
        }

        /* Status Badge Pop */
        .status-badge {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .status-badge:hover {
          transform: scale(1.12) rotate(-2deg);
          box-shadow: 0 8px 20px rgba(22, 163, 74, 0.25);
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
          box-shadow: 0 12px 32px rgba(22, 163, 74, 0.2);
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

        .table-row {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .table-row:hover {
          background: linear-gradient(90deg, #f0fdf4 0%, #dcfce7 100%) !important;
          transform: translateX(4px);
          box-shadow: 0 4px 12px rgba(22, 163, 74, 0.08);
        }

        .table-row:hover .food-icon {
          transform: scale(1.1);
          box-shadow: 0 6px 16px rgba(22, 163, 74, 0.2);
        }

        .food-icon {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>

      <div style={styles.container}>
        <NgoSidebar
          activePage="overview"
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        <div style={styles.main}>
          <div style={styles.header}>
            <div style={styles.headerLeft}>
              <button
                style={styles.menuToggle}
                onClick={() => setSidebarOpen(true)}
                className="menu-btn"
              >
                <Menu size={24} />
              </button>
              <div>
                <h1 style={styles.pageTitle}>
                  {activeTab === "overview" && "Dashboard Overview"}
                  {activeTab === "available" && "Assigned Pickups"}
                  {activeTab === "accepted" && "Collection History"}
                  {activeTab === "distribution" && "Distribution Updates"}
                  {activeTab === "profile" && "NGO Profile"}
                </h1>
                <p style={styles.pageSubtitle}>
                  {activeTab === "overview" && "Monitor your operations and impact"}
                  {activeTab === "available" && "View and manage pickups assigned to you"}
                  {activeTab === "accepted" && "View your previous food collections"}
                  {activeTab === "distribution" && "Track food distribution to beneficiaries"}
                  {activeTab === "profile" && "Manage your organization profile"}
                </p>
              </div>
            </div>
            <div style={styles.headerRight}>
              <div style={styles.notificationWrapper} ref={dropdownRef}>
                <button
                  style={styles.iconBtn}
                  className="icon-btn"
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
                            onClick={markAllAsRead}
                            style={styles.markAllReadBtn}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "scale(1.05)";
                              e.currentTarget.style.boxShadow = "0 6px 20px rgba(22, 163, 74, 0.4)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "scale(1)";
                              e.currentTarget.style.boxShadow = "0 4px 12px rgba(22, 163, 74, 0.2)";
                            }}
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
                              <Bell size={32} color="#16a34a" strokeWidth={2} />
                            </div>
                            <p style={styles.emptyNotificationText}>No notifications yet</p>
                            <p style={styles.emptyNotificationSubtext}>You're all caught up!</p>
                          </div>
                        ) : (
                          notifications.slice(0, 10).map(n => (
                            <div
                              key={n.id}
                              className="notification-item"
                              style={{
                                ...styles.notificationItem,
                                background: n.is_read ? 'transparent' : 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)'
                              }}
                              onClick={() => !n.is_read && markAsRead(n.id)}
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

              <div style={styles.userAvatar} className="ngo-avatar" onClick={() => navigate('/ngo-profile')}>
                {user && user.profile_picture ? (
                  <img
                    src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`}
                    alt={user.name || 'NGO'}
                    style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  (user && user.first_name) ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : (user && user.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'N')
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
              background: 'radial-gradient(circle, rgba(22, 163, 74, 0.12) 0%, rgba(22, 163, 74, 0.04) 40%, transparent 70%)',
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
                background: 'radial-gradient(circle, rgba(21, 128, 61, 0.1) 0%, rgba(21, 128, 61, 0.03) 40%, transparent 70%)',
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
                background: 'radial-gradient(circle, rgba(34, 197, 94, 0.08) 0%, transparent 70%)',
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
                      <div className="stat-icon-container" style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)" }}>
                        <Gift size={28} color="#16a34a" strokeWidth={2.5} />
                      </div>
                      <div style={{ ...styles.statBadge, background: "#f0fdfa", color: "#0f766e" }}>
                        <Activity size={14} />
                        <span>Active</span>
                      </div>
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statLabel}>Assigned Pickups</div>
                      <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.assigned_pickups}</div>
                      <div style={styles.statChange}>
                        <span style={{ color: "#16a34a", fontWeight: "700" }}>✓</span> Active assignments
                      </div>
                    </div>
                    <div style={{ ...styles.statProgress, background: "#dcfce7" }}>
                      <div style={{ ...styles.statProgressBar, width: "100%", background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)" }}></div>
                    </div>
                  </div>

                  <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statGlow} />
                    <div style={styles.statHeader}>
                      <div className="stat-icon-container" style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)" }}>
                        <CheckCircle size={28} color="#16a34a" strokeWidth={2.5} />
                      </div>
                      <div style={{ ...styles.statBadge, background: "#f0fdfa", color: "#0f766e" }}>
                        <Sparkles size={14} />
                        <span>Success</span>
                      </div>
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statLabel}>Completed Collections</div>
                      <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.completed_collections}</div>
                      <div style={styles.statChange}>
                        <span style={{ color: "#16a34a", fontWeight: "700" }}>✓</span> Successfully delivered
                      </div>
                    </div>
                    <div style={{ ...styles.statProgress, background: "#dcfce7" }}>
                      <div style={{ ...styles.statProgressBar, width: "90%", background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)" }}></div>
                    </div>
                  </div>

                  <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statGlow} />
                    <div style={styles.statHeader}>
                      <div className="stat-icon-container" style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)" }}>
                        <Package size={28} color="#16a34a" strokeWidth={2.5} />
                      </div>
                      <div style={{ ...styles.statBadge, background: "#f0fdfa", color: "#0f766e" }}>
                        <TrendingUp size={14} />
                        <span>Total</span>

                      </div>
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statLabel}>Total Handled</div>
                      <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.total_handled}</div>
                      <div style={styles.statChange}>
                        <span style={{ color: "#16a34a", fontWeight: "700" }}>✓</span> All-time donations
                      </div>
                    </div>
                    <div style={{ ...styles.statProgress, background: "#dcfce7" }}>
                      <div style={{ ...styles.statProgressBar, width: "85%", background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)" }}></div>
                    </div>
                  </div>

                  <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statGlow} />
                    <div style={styles.statHeader}>
                      <div className="stat-icon-container" style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)" }}>
                        <Heart size={28} color="#ec4899" strokeWidth={2.5} />
                      </div>
                      <div style={{ ...styles.statBadge, background: "#fce7f3", color: "#be185d" }}>
                        <Heart size={14} />
                        <span>Impact</span>
                      </div>
                    </div>
                    <div style={styles.statContent}>
                      <div style={styles.statLabel}>Total Impact</div>
                      <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #db2777 0%, #ec4899 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.meals_saved}</div>
                      <div style={styles.statChange}>
                        <span style={{ color: "#ec4899", fontWeight: "700" }}>♥</span> Estimated meals saved
                      </div>
                    </div>
                    <div style={{ ...styles.statProgress, background: "#fbcfe8" }}>
                      <div style={{ ...styles.statProgressBar, width: "95%", background: "linear-gradient(90deg, #ec4899 0%, #db2777 100%)" }}></div>
                    </div>
                  </div>
                </div>

                <div style={styles.section}>
                  <div style={styles.sectionHeader}>
                    <div>
                      <h2 style={styles.sectionTitle}>
                        <span style={{ background: "linear-gradient(135deg, #16a34a 0%, #22c55e 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Recent Activities</span>
                      </h2>
                      <p style={styles.sectionSubtitle}>Latest updates on your assignments and collections</p>
                    </div>

                    <button
                      onClick={handleToggleAvailability}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        borderRadius: '12px',
                        border: stats.availability_status === 'available' ? '1px solid #86efac' : '1px solid #fecaca',
                        background: stats.availability_status === 'available' ? '#f0fdf4' : '#fef2f2',
                        color: stats.availability_status === 'available' ? '#16a34a' : '#ef4444',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '14px',
                        outline: 'none',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-1px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                      title={`Mark as ${stats.availability_status === 'available' ? 'Busy' : 'Available'}`}
                    >
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: stats.availability_status === 'available' ? '#16a34a' : '#ef4444',
                      }} />
                      <span style={{ textTransform: 'capitalize' }}>
                        {stats.availability_status}
                      </span>
                    </button>
                  </div>

                  <div className="card" style={styles.activityCard}>
                    {loading ? (
                      <div style={styles.loadingState}>Loading activity...</div>
                    ) : activities.length > 0 ? (
                      <div style={styles.activityList}>
                        {activities.map((item, idx) => (
                          <div key={item.id}
                            className="activity-item-hover"
                            style={{
                              ...styles.activityItem,
                              borderBottom: idx === activities.length - 1 ? 'none' : '1px solid #f3f4f6'
                            }}
                          >
                            <div className="activity-type-icon" style={{
                              ...styles.activityTypeIcon,
                              background: item.status === 'completed' ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' : 'linear-gradient(135deg, #dcfce7 0%, #86efac 100%)',
                              border: item.status === 'completed' ? '2px solid #dcfce7' : '2px solid #86efac'
                            }}>
                              {item.status === 'completed' ? <CheckCircle size={18} color="#16a34a" strokeWidth={2.5} /> : <Gift size={18} color="#16a34a" strokeWidth={2.5} />}
                            </div>
                            <div style={styles.activityInfo}>
                              <div style={styles.activityDesc}>{item.description}</div>
                              <div style={styles.activityTime}>{item.time_label}</div>
                            </div>
                            <div style={{
                              ...styles.activityStatus,
                              color: item.status === 'completed' ? '#16a34a' : '#15803d'
                            }}>
                              {(item.status || 'pending').toUpperCase().replace('-', ' ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={styles.emptyState}>
                        <div className="empty-icon" style={styles.emptyIcon}>
                          <Activity size={48} color="#16a34a" strokeWidth={1.5} />
                        </div>
                        <h3 style={styles.emptyTitle}>No Recent Activity</h3>
                        <p style={styles.emptyText}>Activity will appear here as you manage donations</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "available" && (
              <div style={styles.section}>
                <div style={styles.loadingState}>Redirecting to Assigned Pickups...</div>
              </div>
            )}

            {activeTab === "accepted" && (
              <div className="content-section" style={styles.section}>
                <div style={styles.sectionHeader}>
                  <div>
                    <h2 style={styles.sectionTitle}>
                      <span style={{ background: "linear-gradient(135deg, #16a34a 0%, #22c55e 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Collection History</span>
                    </h2>
                    <p style={styles.sectionSubtitle}>History of your completed food collections</p>
                  </div>
                </div>

                <div className="card" style={styles.card}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.tableHeader}>Donation</th>
                        <th style={styles.tableHeader}>Donor</th>
                        <th style={styles.tableHeader}>Quantity</th>
                        <th style={styles.tableHeader}>Date</th>
                        <th style={styles.tableHeader}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {historyDonations.length > 0 ? historyDonations.map(donation => (
                        <tr key={donation.id} className="table-row" style={styles.tableRow}>
                          <td style={styles.tableCell}>
                            <div style={styles.foodCell}>
                              <div className="food-icon" style={{ ...styles.foodIcon, background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)", border: "2px solid #86efac" }}>🍱</div>
                              <div>
                                <div style={styles.foodName}>{donation.food_type}</div>
                              </div>
                            </div>
                          </td>
                          <td style={styles.tableCell}>{donation.donor_name || 'Donor'}</td>
                          <td style={styles.tableCell}>{donation.quantity}</td>
                          <td style={styles.tableCell}>{new Date(donation.created_at).toLocaleDateString()}</td>
                          <td style={styles.tableCell}>
                            <span className="status-badge" style={styles.statusCompleted}>
                              <CheckCircle size={14} /> Completed
                            </span>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan="5" style={{ padding: '80px 40px', textAlign: 'center', color: '#6b7280' }}>
                          <div style={{ marginBottom: '16px' }}><CheckCircle size={48} color="#86efac" /></div>
                          <div style={{ fontSize: '18px', fontWeight: '600', color: '#374151' }}>No Collections Yet</div>
                          <div style={{ fontSize: '14px' }}>Your completed pickups will appear here</div>
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "distribution" && (
              <div className="content-section" style={styles.section}>
                <div style={styles.sectionHeader}>
                  <div>
                    <h2 style={styles.sectionTitle}>
                      <span style={{ background: "linear-gradient(135deg, #16a34a 0%, #22c55e 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Distribution Updates</span>
                    </h2>
                    <p style={styles.sectionSubtitle}>Record and track food distribution to people in need</p>
                  </div>
                  <button style={styles.primaryBtn}>
                    <Plus size={18} />
                    <span>Log Distribution</span>
                  </button>
                </div>
                <div className="card" style={styles.card}>
                  <div style={styles.emptyState}>
                    <div className="empty-icon" style={styles.emptyIcon}>
                      <Truck size={48} color="#16a34a" strokeWidth={1.5} />
                    </div>
                    <h3 style={styles.emptyTitle}>No Distribution Records</h3>
                    <p style={styles.emptyText}>Start logging your food distribution to track your impact</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "profile" && (
              <div className="content-section" style={styles.section}>
                <div style={styles.sectionHeader}>
                  <div>
                    <h2 style={styles.sectionTitle}>
                      <span style={{ background: "linear-gradient(135deg, #16a34a 0%, #22c55e 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>NGO Profile</span>
                    </h2>
                    <p style={styles.sectionSubtitle}>Manage your organization's information</p>
                  </div>
                </div>
                <div className="card" style={styles.card}>
                  <div style={{ padding: '32px' }}>
                    <div style={{ display: 'flex', gap: '24px', marginBottom: '32px' }}>
                      <div style={{ ...styles.ngoAvatarLarge, width: '100px', height: '100px', fontSize: '48px' }}>
                        {user?.organization_name?.[0] || '🤝'}
                      </div>
                      <div>
                        <h3 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>{user?.organization_name || 'Organization Name'}</h3>
                        <p style={{ color: '#6b7280', marginBottom: '12px' }}>Verified Partner • {user?.address || 'Location'}</p>
                        <span className="status-badge" style={styles.statusCompleted}>
                          <CheckCircle size={14} /> Account Verified
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>Officer Name</label>
                        <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '12px', border: '1px solid #e5e7eb' }}>{user?.name || 'Contact Person'}</div>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>Email Address</label>
                        <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '12px', border: '1px solid #e5e7eb' }}>{user?.email || 'email@example.com'}</div>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>Phone Number</label>
                        <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '12px', border: '1px solid #e5e7eb' }}>{user?.phone || 'Not provided'}</div>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>Organization Address</label>
                        <div style={{ padding: '12px', background: '#f9fafb', borderRadius: '12px', border: '1px solid #e5e7eb' }}>{user?.address || 'Not provided'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div >

      <FeedbackForm
        isOpen={showFeedbackForm}
        onClose={() => setShowFeedbackForm(false)}
        userRole="ngo"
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
    background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)",
    fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
    overflow: "hidden",
    position: "relative"
  },
  menuToggle: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    border: "2px solid #86efac",
    background: "linear-gradient(135deg, #dcfce7 0%, #ffffff 100%)",
    color: "#16a34a",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(22, 163, 74, 0.1)"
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
    background: "linear-gradient(135deg, #ffffff 0%, #f0fdf4 50%, #dcfce7 100%)",
    borderBottom: "1px solid #86efac",
    boxShadow: "0 4px 20px rgba(22, 163, 74, 0.08)",
    flexShrink: 0
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "20px"
  },
  pageTitle: {
    fontSize: "30px",
    fontWeight: "800",
    background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: "0 0 4px 0",
    letterSpacing: "-1px"
  },
  pageSubtitle: {
    fontSize: "14px",
    color: "#14532d",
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
    border: "2px solid #86efac",
    background: "linear-gradient(135deg, #dcfce7 0%, #ffffff 100%)",
    color: "#16a34a",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(22, 163, 74, 0.1)"
  },
  notificationBadge: {
    position: "absolute",
    top: "-6px",
    right: "-6px",
    minWidth: "22px",
    height: "22px",
    borderRadius: "11px",
    background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
    color: "#fff",
    fontSize: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    border: "3px solid #fff",
    padding: "0 6px",
    boxShadow: "0 6px 16px rgba(22, 163, 74, 0.5)"
  },
  userAvatar: {
    width: "48px",
    height: "48px",
    background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
    fontWeight: "800",
    color: "#fff",
    boxShadow: "0 8px 24px rgba(22, 163, 74, 0.4)",
    cursor: "pointer",
    border: "2px solid rgba(255,255,255,0.3)"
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
    boxShadow: "0 8px 24px rgba(22, 163, 74, 0.1)",
    border: "1px solid rgba(22, 163, 74, 0.12)",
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
    background: "radial-gradient(circle, rgba(22, 163, 74, 0.15) 0%, transparent 70%)",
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
  activityCard: {
    background: "#ffffff",
    borderRadius: "24px",
    boxShadow: "0 8px 24px rgba(22, 163, 74, 0.1)",
    border: "1px solid rgba(22, 163, 74, 0.12)",
    minHeight: "200px",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden"
  },
  activityList: {
    padding: "8px 0"
  },
  activityItem: {
    display: "flex",
    alignItems: "center",
    padding: "20px 32px",
    gap: "20px",
    transition: "background 0.2s ease"
  },
  activityTypeIcon: {
    width: "50px",
    height: "50px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 4px 12px rgba(22, 163, 74, 0.08)"
  },
  activityInfo: {
    flex: 1
  },
  activityDesc: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#111827",
    marginBottom: "4px"
  },
  activityTime: {
    fontSize: "13px",
    color: "#6b7280"
  },
  activityStatus: {
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "0.5px"
  },
  loadingState: {
    padding: "60px",
    textAlign: "center",
    color: "#6b7280",
    fontWeight: "500"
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
    color: "#15803d",
    margin: 0,
    fontWeight: "500"
  },
  card: {
    background: "#ffffff",
    borderRadius: "24px",
    boxShadow: "0 8px 24px rgba(22, 163, 74, 0.1)",
    overflow: "hidden",
    border: "1px solid rgba(22, 163, 74, 0.12)"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse"
  },
  tableHeader: {
    padding: "18px 20px",
    textAlign: "left",
    fontSize: "13px",
    fontWeight: "600",
    color: "#6b7280",
    borderBottom: "2px solid #f0f0f0",
    background: "#fafbfc",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },
  tableRow: {
    borderBottom: "1px solid #f0f0f0"
  },
  tableCell: {
    padding: "18px 20px",
    fontSize: "14px",
    color: "#111827",
    verticalAlign: "middle"
  },
  foodCell: {
    display: "flex",
    alignItems: "center",
    gap: "14px"
  },
  foodIcon: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    flexShrink: 0,
    boxShadow: "0 4px 12px rgba(22, 163, 74, 0.08)"
  },
  foodName: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#111827",
    marginBottom: "4px"
  },
  statusCompleted: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 18px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "700",
    background: "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)",
    color: "#047857",
    border: "2px solid #a7f3d0",
    letterSpacing: "0.5px",
    textTransform: "uppercase"
  },
  primaryBtn: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 24px",
    background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
    boxShadow: "0 6px 20px rgba(22, 163, 74, 0.3)"
  },
  secondaryBtn: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "10px 20px",
    background: "#fff",
    color: "#16a34a",
    border: "2px solid #86efac",
    borderRadius: "12px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 2px 8px rgba(22, 163, 74, 0.1)"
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
    background: "linear-gradient(135deg, #f0fdf4, #dcfce7)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 24px",
    border: "3px solid #86efac",
    boxShadow: "0 8px 24px rgba(22, 163, 74, 0.15)"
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
    color: "#15803d",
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
    boxShadow: '0 20px 60px rgba(22, 163, 74, 0.15)',
    border: '1px solid rgba(22, 163, 74, 0.12)',
    zIndex: 1000,
    overflow: 'hidden'
  },
  dropdownHeader: {
    padding: '20px',
    borderBottom: '2px solid #dcfce7',
    background: 'linear-gradient(135deg, #f0fdf4, #ffffff)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  dropdownTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: '800',
    background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: '-0.3px'
  },
  dropdownSubtitle: {
    margin: '4px 0 0 0',
    fontSize: '12px',
    color: "#15803d",
    fontWeight: '600',
    opacity: 0.8
  },
  markAllReadBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 4px 12px rgba(22, 163, 74, 0.2)'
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
    borderBottom: '1px solid #dcfce7',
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
    background: "linear-gradient(135deg, #16a34a, #15803d)",
    boxShadow: '0 2px 8px rgba(22, 163, 74, 0.4)'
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
    background: "linear-gradient(135deg, #f0fdf4, #dcfce7)",
    borderRadius: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
    border: "2px solid #86efac",
    boxShadow: "0 8px 20px rgba(22, 163, 74, 0.1)"
  },
  emptyNotificationText: {
    fontSize: "14px",
    color: "#6b7280",
    margin: "0 0 4px 0",
    fontWeight: "600"
  },
  emptyNotificationSubtext: {
    fontSize: "12px",
    color: "#9ca3af",
    margin: "4px 0 0 0",
    fontWeight: "500"
  },
  ngoAvatarLarge: {
    background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
    borderRadius: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    fontWeight: "800",
    boxShadow: "0 12px 32px rgba(22, 163, 74, 0.3)",
    border: "3px solid rgba(255,255,255,0.3)"
  },
  availabilityToggle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    borderRadius: '12px',
    border: '1px solid',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    marginRight: '12px',
    outline: 'none'
  },
  notificationWrapper: {
    position: 'relative'
  },
  feedbackBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(245, 158, 11, 0.2)'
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

export default NgoDashboard;
