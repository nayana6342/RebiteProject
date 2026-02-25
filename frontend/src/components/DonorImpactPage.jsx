import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Gift, Package, TrendingUp, CheckCircle, MapPin, Bell, Settings, Menu, Heart, Calendar, Clock, Award, Users, Activity, Star, Flame, Gem, Trophy, Sparkles, Leaf, Droplet, Globe, Sun, Zap, Target, ArrowUpRight, CheckCircle2 } from "lucide-react";
import DonorSidebar from "./DonorSidebar";
import UserContext from '../contexts/UserContext'

function DonorImpactPage() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const { user } = useContext(UserContext);
    const navigate = useNavigate();

    const [dashboardData, setDashboardData] = useState(null);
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

    const handleNavigation = (page) => {
        setSidebarOpen(false);
        if (page === "overview") navigate("/donor-dashboard");
        else if (page === "donate") navigate("/donate-food");
        else if (page === "donations") navigate("/donor-donations");
        else if (page === "tracking") navigate("/track-pickup");
        else if (page === "impact") navigate("/donor-dashboard/impact");
    };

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
                    }
                    100% {
                        left: 100%;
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

                @keyframes heartBeat {
                    0%, 100% {
                        transform: scale(1);
                    }
                    25% {
                        transform: scale(1.15);
                    }
                    50% {
                        transform: scale(1);
                    }
                    75% {
                        transform: scale(1.15);
                    }
                }

                @keyframes progressFill {
                    from {
                        width: 0%;
                    }
                }

                @keyframes countUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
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
                }

                .stat-card:nth-child(1) { animation-delay: 0.1s; }
                .stat-card:nth-child(2) { animation-delay: 0.2s; }
                .stat-card:nth-child(3) { animation-delay: 0.3s; }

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

                .stat-card:hover {
                    transform: translateY(-8px) scale(1.02);
                    box-shadow: 0 20px 60px rgba(132, 204, 22, 0.25), 0 0 60px rgba(132, 204, 22, 0.08) !important;
                    border-color: rgba(132, 204, 22, 0.4) !important;
                }

                .stat-card:hover .stat-icon-container {
                    transform: scale(1.15) rotate(-8deg);
                    box-shadow: 0 12px 32px rgba(132, 204, 22, 0.3);
                }

                .stat-icon-container {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .icon-btn {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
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

                .donor-avatar {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .donor-avatar:hover {
                    transform: scale(1.15) rotate(-8deg);
                    box-shadow: 0 12px 32px rgba(132, 204, 22, 0.4) !important;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .content-section {
                    animation: fadeInUp 0.6s ease-out;
                }

                .impact-hero {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                    overflow: hidden;
                }

                .impact-hero::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
                    z-index: 1;
                    pointer-events: none;
                }

                .impact-hero:hover::before {
                    animation: shine 1.2s ease-in-out;
                }

                .impact-hero:hover {
                    transform: scale(1.01);
                    box-shadow: 0 24px 64px rgba(132, 204, 22, 0.3) !important;
                }

                .milestone-card {
                    position: relative;
                    overflow: hidden;
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    animation: fadeInUp 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                    opacity: 0;
                }

                .milestone-card:nth-child(1) { animation-delay: 0.2s; }
                .milestone-card:nth-child(2) { animation-delay: 0.3s; }
                .milestone-card:nth-child(3) { animation-delay: 0.4s; }
                .milestone-card:nth-child(4) { animation-delay: 0.5s; }

                .milestone-card::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
                    z-index: 1;
                    pointer-events: none;
                }

                .milestone-card:hover::before {
                    animation: shine 0.8s ease-in-out;
                }

                .milestone-card:hover {
                    transform: translateY(-10px) scale(1.03);
                    box-shadow: 0 20px 48px rgba(132, 204, 22, 0.2) !important;
                    border-color: rgba(132, 204, 22, 0.3) !important;
                }

                .milestone-icon {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .milestone-card:hover .milestone-icon {
                    transform: scale(1.2) rotate(-8deg);
                    box-shadow: 0 12px 32px rgba(0,0,0,0.15);
                }

                .category-tag {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                }

                .category-tag::after {
                    content: '';
                    position: absolute;
                    inset: 0;
                    border-radius: 12px;
                    background: currentColor;
                    opacity: 0;
                    transition: opacity 0.3s ease;
                    z-index: -1;
                }

                .category-tag:hover::after {
                    opacity: 0.08;
                }

                .category-tag:hover {
                    transform: scale(1.08) translateY(-2px);
                    box-shadow: 0 8px 20px rgba(0,0,0,0.1);
                }

                .impact-metric {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .impact-metric:hover {
                    transform: translateY(-6px);
                    box-shadow: 0 12px 32px rgba(132, 204, 22, 0.15);
                    border-color: rgba(132, 204, 22, 0.3) !important;
                }

                .impact-metric:hover .metric-icon {
                    transform: scale(1.15) rotate(-5deg);
                    animation: pulse 1.5s ease-in-out infinite;
                }

                .metric-icon {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .progress-fill {
                    animation: progressFill 1.5s ease-out forwards;
                }

                .glow-effect {
                    animation: glow 2s ease-in-out infinite;
                }

                .pulse-animation {
                    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }

                .hero-sparkle {
                    animation: float 8s ease-in-out infinite, glow 3s ease-in-out infinite;
                }

                .achievement-badge {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                }

                .achievement-badge::before {
                    content: '';
                    position: absolute;
                    inset: -2px;
                    border-radius: 16px;
                    background: linear-gradient(135deg, #84cc16, #4d7c0f);
                    opacity: 0;
                    transition: opacity 0.3s ease;
                    z-index: -1;
                }

                .achievement-badge:hover::before {
                    opacity: 0.15;
                }

                .achievement-badge:hover {
                    transform: translateY(-8px) scale(1.05);
                    box-shadow: 0 16px 40px rgba(132, 204, 22, 0.3);
                }

                .achievement-badge:hover .badge-icon {
                    animation: rotate 0.6s ease-in-out;
                }

                .badge-icon {
                    transition: all 0.3s ease;
                }

                .ngo-partner-card {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .ngo-partner-card:hover {
                    transform: translateX(8px);
                    background: linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%) !important;
                    box-shadow: 0 8px 24px rgba(132, 204, 22, 0.15);
                    border-color: #d9f99d !important;
                }

                .ngo-partner-card:hover .ngo-avatar {
                    transform: scale(1.15) rotate(-5deg);
                    box-shadow: 0 8px 20px rgba(132, 204, 22, 0.25);
                }

                .ngo-avatar {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }
            `}</style>

            <div style={styles.container}>
                <DonorSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activeTab="impact" onNavigate={handleNavigation} />

                <div style={styles.main}>
                    {}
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
                            background: 'radial-gradient(circle, rgba(132, 204, 22, 0.1) 0%, rgba(132, 204, 22, 0.03) 40%, transparent 70%)',
                            borderRadius: '50%',
                            pointerEvents: 'none',
                            zIndex: 0,
                            animationDelay: '2s'
                        }}
                    />

                    {}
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
                                <h1 style={styles.pageTitle}>My Impact</h1>
                                <p style={styles.pageSubtitle}>See the difference you're making in the community</p>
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
                                                                background: n.is_read ? 'transparent' : 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
                                                                borderLeft: '3px solid transparent'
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

                    {}
                    <div style={styles.content}>
                        <div className="content-section" style={{ position: 'relative', zIndex: 1 }}>
                            {}
                            <div className="impact-hero" style={styles.impactHero}>
                                <div style={styles.impactHeroContent}>
                                    <div style={styles.heroLabel}>
                                        <Trophy size={18} />
                                        <span>Impact Dashboard</span>
                                    </div>
                                    <h2 style={styles.impactHeroTitle}>Every Donation Tells a Story</h2>
                                    <p style={styles.impactHeroText}>
                                        Your generosity has created a ripple effect of positive change. From feeding families to protecting our planet, every contribution matters.
                                    </p>
                                </div>
                                <div className="hero-sparkle" style={styles.impactHeroIcon}>
                                    <Sparkles size={100} color="#ffffff" strokeWidth={1.5} />
                                </div>
                            </div>

                            {}
                            <div style={styles.statsGrid}>
                                <div className="stat-card" style={styles.impactStatCard}>
                                    <div style={styles.statGlow} />
                                    <div className="stat-icon-container" style={{
                                        ...styles.statIconContainer,
                                        background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)",
                                        border: "2px solid #d9f99d"
                                    }}>
                                        <Gift size={36} color="#84cc16" strokeWidth={2.5} />
                                    </div>
                                    <div style={styles.impactStatContent}>
                                        <div style={{ ...styles.impactStatValue, background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                            {stats.total_donations}
                                        </div>
                                        <div style={styles.impactStatLabel}>Total Donations</div>
                                        <div style={styles.impactStatDescription}>Food contributions shared with communities</div>
                                    </div>
                                </div>

                                <div className="stat-card" style={styles.impactStatCard}>
                                    <div style={styles.statGlow} />
                                    <div className="stat-icon-container" style={{
                                        ...styles.statIconContainer,
                                        background: "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)",
                                        border: "2px solid #fca5a5"
                                    }}>
                                        <Heart size={36} color="#dc2626" strokeWidth={2.5} />
                                    </div>
                                    <div style={styles.impactStatContent}>
                                        <div style={{ ...styles.impactStatValue, background: "linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                            {stats.meals_served}
                                        </div>
                                        <div style={styles.impactStatLabel}>Meals Served</div>
                                        <div style={styles.impactStatDescription}>Hungry individuals fed through your kindness</div>
                                    </div>
                                </div>

                                <div className="stat-card" style={styles.impactStatCard}>
                                    <div style={styles.statGlow} />
                                    <div className="stat-icon-container" style={{
                                        ...styles.statIconContainer,
                                        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
                                        border: "2px solid #a7f3d0"
                                    }}>
                                        <Leaf size={36} color="#059669" strokeWidth={2.5} />
                                    </div>
                                    <div style={styles.impactStatContent}>
                                        <div style={{ ...styles.impactStatValue, background: "linear-gradient(135deg, #047857 0%, #059669 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                            {stats.food_saved}kg
                                        </div>
                                        <div style={styles.impactStatLabel}>Food Rescued</div>
                                        <div style={styles.impactStatDescription}>Prevented from ending up in landfills</div>
                                    </div>
                                </div>
                            </div>

                            {}
                            <div style={{ marginTop: '50px' }}>
                                <div style={styles.sectionHeader}>
                                    <div>
                                        <h2 style={styles.sectionTitle}>
                                            <span style={{ background: "linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                                Environmental Impact
                                            </span>
                                        </h2>
                                        <p style={styles.sectionSubtitle}>Your positive contribution to our planet's health</p>
                                    </div>
                                </div>
                                <div style={styles.milestoneGrid}>
                                    <div className="milestone-card" style={styles.milestoneCard}>
                                        <div className="milestone-icon" style={{
                                            ...styles.milestoneIcon,
                                            background: "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)",
                                            border: "2px solid #fca5a5"
                                        }}>
                                            <Flame size={36} color="#dc2626" strokeWidth={2.5} />
                                        </div>
                                        <h3 style={styles.milestoneTitle}>Carbon Footprint</h3>
                                        <div style={{ ...styles.milestoneValue, background: "linear-gradient(135deg, #b91c1c 0%, #dc2626 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                            -{(stats.food_saved * 2.8).toFixed(1)} kg
                                        </div>
                                        <p style={styles.milestoneText}>CO₂ emissions prevented from entering the atmosphere</p>
                                        <div style={styles.metricTag}>
                                            <ArrowUpRight size={14} color="#dc2626" />
                                            <span style={{ color: '#dc2626' }}>23% reduction</span>
                                        </div>
                                    </div>

                                    <div className="milestone-card" style={styles.milestoneCard}>
                                        <div className="milestone-icon" style={{
                                            ...styles.milestoneIcon,
                                            background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
                                            border: "2px solid #93c5fd"
                                        }}>
                                            <Droplet size={36} color="#2563eb" strokeWidth={2.5} />
                                        </div>
                                        <h3 style={styles.milestoneTitle}>Water Saved</h3>
                                        <div style={{ ...styles.milestoneValue, background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                            {(stats.food_saved * 150).toLocaleString()} L
                                        </div>
                                        <p style={styles.milestoneText}>Precious water resources conserved through food rescue</p>
                                        <div style={styles.metricTag}>
                                            <Droplet size={14} color="#2563eb" />
                                            <span style={{ color: '#2563eb' }}>Equivalent to {Math.floor(stats.food_saved * 1.2)} showers</span>
                                        </div>
                                    </div>

                                    <div className="milestone-card" style={styles.milestoneCard}>
                                        <div className="milestone-icon" style={{
                                            ...styles.milestoneIcon,
                                            background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
                                            border: "2px solid #a7f3d0"
                                        }}>
                                            <Globe size={36} color="#059669" strokeWidth={2.5} />
                                        </div>
                                        <h3 style={styles.milestoneTitle}>Landfill Diverted</h3>
                                        <div style={{ ...styles.milestoneValue, background: "linear-gradient(135deg, #047857 0%, #059669 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                            {(stats.total_donations * 1.2).toFixed(1)} m³
                                        </div>
                                        <p style={styles.milestoneText}>Waste diverted from landfills, protecting our soil</p>
                                        <div style={styles.metricTag}>
                                            <Leaf size={14} color="#059669" />
                                            <span style={{ color: '#059669' }}>98% diversion rate</span>
                                        </div>
                                    </div>

                                    <div className="milestone-card" style={styles.milestoneCard}>
                                        <div className="milestone-icon" style={{
                                            ...styles.milestoneIcon,
                                            background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                                            border: "2px solid #fcd34d"
                                        }}>
                                            <Sun size={36} color="#d97706" strokeWidth={2.5} />
                                        </div>
                                        <h3 style={styles.milestoneTitle}>Energy Conserved</h3>
                                        <div style={{ ...styles.milestoneValue, background: "linear-gradient(135deg, #b45309 0%, #d97706 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                            {(stats.food_saved * 4.5).toFixed(0)} kWh
                                        </div>
                                        <p style={styles.milestoneText}>Energy saved by preventing food production waste</p>
                                        <div style={styles.metricTag}>
                                            <Zap size={14} color="#d97706" />
                                            <span style={{ color: '#d97706' }}>Powers {Math.floor(stats.food_saved * 0.3)} homes/day</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: '50px' }}>
                                <div style={styles.sectionHeader}>
                                    <div>
                                        <h2 style={styles.sectionTitle}>
                                            <span style={{ background: "linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                                Community Reach
                                            </span>
                                        </h2>
                                        <p style={styles.sectionSubtitle}>Organizations and people you've helped support</p>
                                    </div>
                                </div>
                                <div style={styles.communityGrid}>
                                    <div className="impact-metric" style={styles.impactMetricCard}>
                                        <div className="metric-icon" style={{
                                            ...styles.metricIcon,
                                            background: "linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)",
                                            border: "2px solid #c4b5fd"
                                        }}>
                                            <Users size={28} color="#7c3aed" strokeWidth={2.5} />
                                        </div>
                                        <div style={styles.metricContent}>
                                            <div style={{ ...styles.metricValue, color: '#7c3aed' }}>{stats.ngo_helped}</div>
                                            <div style={styles.metricLabel}>NGO Partners</div>
                                            <div style={styles.metricDescription}>Organizations benefiting from your donations</div>
                                        </div>
                                    </div>

                                    <div className="impact-metric" style={styles.impactMetricCard}>
                                        <div className="metric-icon" style={{
                                            ...styles.metricIcon,
                                            background: "linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)",
                                            border: "2px solid #f9a8d4"
                                        }}>
                                            <Heart size={28} color="#db2777" strokeWidth={2.5} />
                                        </div>
                                        <div style={styles.metricContent}>
                                            <div style={{ ...styles.metricValue, color: '#db2777' }}>{stats.distributed_donations || stats.completed_donations}</div>
                                            <div style={styles.metricLabel}>Completed Deliveries</div>
                                            <div style={styles.metricDescription}>Successfully distributed to beneficiaries</div>
                                        </div>
                                    </div>

                                    <div className="impact-metric" style={styles.impactMetricCard}>
                                        <div className="metric-icon" style={{
                                            ...styles.metricIcon,
                                            background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)",
                                            border: "2px solid #d9f99d"
                                        }}>
                                            <Target size={28} color="#84cc16" strokeWidth={2.5} />
                                        </div>
                                        <div style={styles.metricContent}>
                                            <div style={{ ...styles.metricValue, color: '#84cc16' }}>89%</div>
                                            <div style={styles.metricLabel}>Success Rate</div>
                                            <div style={styles.metricDescription}>Donations successfully reaching communities</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {}
                            <div style={{ marginTop: '50px' }}>
                                <div style={styles.sectionHeader}>
                                    <div>
                                        <h2 style={styles.sectionTitle}>
                                            <span style={{ background: "linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                                                Your Achievements
                                            </span>
                                        </h2>
                                        <p style={styles.sectionSubtitle}>Milestones unlocked through your generosity</p>
                                    </div>
                                </div>
                                <div style={styles.achievementGrid}>
                                    <div className="achievement-badge" style={styles.achievementBadge}>
                                        <div className="badge-icon" style={{
                                            ...styles.badgeIconStyle,
                                            background: "linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)",
                                            border: "3px solid #d9f99d"
                                        }}>
                                            <Star size={40} color="#84cc16" strokeWidth={2} />
                                        </div>
                                        <div style={styles.badgeName}>First Step</div>
                                        <div style={styles.badgeDescription}>Made your first donation</div>
                                        <div style={{ ...styles.badgeStatus, color: '#84cc16' }}>✓ Unlocked</div>
                                    </div>

                                    <div className="achievement-badge" style={styles.achievementBadge}>
                                        <div className="badge-icon" style={{
                                            ...styles.badgeIconStyle,
                                            background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                                            border: "3px solid #fcd34d"
                                        }}>
                                            <Flame size={40} color="#d97706" strokeWidth={2} />
                                        </div>
                                        <div style={styles.badgeName}>On Fire</div>
                                        <div style={styles.badgeDescription}>10 consecutive donations</div>
                                        <div style={{ ...styles.badgeStatus, color: '#d97706' }}>✓ Unlocked</div>
                                    </div>

                                    <div className="achievement-badge" style={styles.achievementBadge}>
                                        <div className="badge-icon" style={{
                                            ...styles.badgeIconStyle,
                                            background: "linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)",
                                            border: "3px solid #c4b5fd"
                                        }}>
                                            <Gem size={40} color="#7c3aed" strokeWidth={2} />
                                        </div>
                                        <div style={styles.badgeName}>Community Hero</div>
                                        <div style={styles.badgeDescription}>50 total donations</div>
                                        <div style={{ ...styles.badgeStatus, color: '#7c3aed' }}>{stats.total_donations}/50</div>
                                    </div>

                                    <div className="achievement-badge" style={{
                                        ...styles.achievementBadge,
                                        opacity: stats.total_donations >= 100 ? 1 : 0.5
                                    }}>
                                        <div className="badge-icon" style={{
                                            ...styles.badgeIconStyle,
                                            background: stats.total_donations >= 100 ? "linear-gradient(135deg, #fef9c3 0%, #fef08a 100%)" : "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
                                            border: stats.total_donations >= 100 ? "3px solid #facc15" : "3px solid #d1d5db"
                                        }}>
                                            <Trophy size={40} color={stats.total_donations >= 100 ? "#ca8a04" : "#9ca3af"} strokeWidth={2} />
                                        </div>
                                        <div style={styles.badgeName}>Legendary Donor</div>
                                        <div style={styles.badgeDescription}>100 donations milestone</div>
                                        <div style={{ ...styles.badgeStatus, color: stats.total_donations >= 100 ? '#ca8a04' : '#9ca3af' }}>
                                            {stats.total_donations >= 100 ? '✓ Unlocked' : `${stats.total_donations}/100`}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {}
                            <div style={styles.impactQuoteBanner}>
                                <Award size={48} color="#ffffff" strokeWidth={2} />
                                <div style={styles.quoteContent}>
                                    <h3 style={styles.quoteTitle}>Making a Real Difference</h3>
                                    <p style={styles.quoteText}>
                                        "Your consistent contributions have helped feed <strong>{stats.meals_served} individuals</strong> and partnered with <strong>{stats.ngo_helped} organizations</strong>. Together, we're building a hunger-free community while protecting our planet."
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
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
        position: "relative"
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "28px 40px",
        background: "linear-gradient(135deg, #ffffff 0%, #f7fee7 50%, #ecfccb 100%)",
        borderBottom: "1px solid #d9f99d",
        boxShadow: "0 4px 20px rgba(132, 204, 22, 0.08)",
        flexShrink: 0,
        position: "relative",
        zIndex: 10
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
        position: "relative"
    },
    impactHero: {
        background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)",
        borderRadius: "28px",
        padding: "48px",
        marginBottom: "32px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 20px 60px rgba(132, 204, 22, 0.35)",
        border: "2px solid rgba(255,255,255,0.2)",
        position: "relative",
        overflow: "hidden"
    },
    impactHeroContent: {
        flex: 1,
        zIndex: 2
    },
    heroLabel: {
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 16px",
        background: "rgba(255,255,255,0.2)",
        borderRadius: "12px",
        fontSize: "13px",
        fontWeight: "700",
        color: "#ffffff",
        marginBottom: "20px",
        border: "1px solid rgba(255,255,255,0.3)"
    },
    impactHeroTitle: {
        fontSize: "38px",
        fontWeight: "900",
        color: "#fff",
        margin: "0 0 16px 0",
        letterSpacing: "-1.5px",
        textShadow: "0 4px 12px rgba(0,0,0,0.1)"
    },
    impactHeroText: {
        fontSize: "16px",
        color: "rgba(255,255,255,0.95)",
        margin: 0,
        lineHeight: "1.8",
        maxWidth: "600px",
        fontWeight: "500"
    },
    impactHeroIcon: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        filter: "drop-shadow(0 12px 32px rgba(255,255,255,0.3))",
        zIndex: 2
    },
    statsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: "24px",
        marginBottom: "32px"
    },
    impactStatCard: {
        background: "#ffffff",
        padding: "36px",
        borderRadius: "24px",
        boxShadow: "0 8px 24px rgba(132, 204, 22, 0.1)",
        border: "2px solid rgba(132, 204, 22, 0.12)",
        textAlign: "center",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden"
    },
    statGlow: {
        position: "absolute",
        top: "-50%",
        right: "-50%",
        width: "100%",
        height: "100%",
        background: "radial-gradient(circle, rgba(132, 204, 22, 0.15) 0%, transparent 70%)",
        pointerEvents: "none",
        opacity: 0.3
    },
    statIconContainer: {
        width: "72px",
        height: "72px",
        borderRadius: "18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 20px",
        boxShadow: "0 8px 20px rgba(0, 0, 0, 0.08)"
    },
    impactStatContent: {
        position: "relative",
        zIndex: 2
    },
    impactStatValue: {
        fontSize: "52px",
        fontWeight: "900",
        marginBottom: "12px",
        letterSpacing: "-2px",
        lineHeight: "1"
    },
    impactStatLabel: {
        fontSize: "17px",
        fontWeight: "800",
        color: "#6b7280",
        marginBottom: "10px",
        letterSpacing: "-0.3px"
    },
    impactStatDescription: {
        fontSize: "13px",
        color: "#9ca3af",
        lineHeight: "1.6",
        fontWeight: "500",
        maxWidth: "250px",
        margin: "0 auto"
    },
    sectionHeader: {
        marginBottom: "24px"
    },
    sectionTitle: {
        fontSize: "26px",
        fontWeight: "800",
        margin: "0 0 8px 0",
        letterSpacing: "-0.8px"
    },
    sectionSubtitle: {
        fontSize: "14px",
        color: "#3f6212",
        margin: 0,
        fontWeight: "500"
    },
    milestoneGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: "24px"
    },
    milestoneCard: {
        background: "#ffffff",
        padding: "32px",
        borderRadius: "24px",
        boxShadow: "0 8px 24px rgba(132, 204, 22, 0.1)",
        border: "2px solid rgba(132, 204, 22, 0.12)",
        textAlign: "center",
        position: "relative",
        overflow: "hidden"
    },
    milestoneIcon: {
        width: "80px",
        height: "80px",
        borderRadius: "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 20px",
        boxShadow: "0 8px 20px rgba(0, 0, 0, 0.08)"
    },
    milestoneTitle: {
        fontSize: "18px",
        fontWeight: "800",
        color: "#111827",
        marginBottom: "12px",
        letterSpacing: "-0.5px"
    },
    milestoneValue: {
        fontSize: "38px",
        fontWeight: "900",
        marginBottom: "12px",
        letterSpacing: "-1.5px",
        lineHeight: "1"
    },
    milestoneText: {
        fontSize: "13px",
        color: "#6b7280",
        lineHeight: "1.6",
        fontWeight: "500",
        margin: "0 0 16px 0"
    },
    metricTag: {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "6px 12px",
        background: "rgba(132, 204, 22, 0.05)",
        borderRadius: "10px",
        fontSize: "12px",
        fontWeight: "700",
        border: "1px solid rgba(132, 204, 22, 0.1)"
    },
    communityGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: "24px"
    },
    impactMetricCard: {
        background: "#ffffff",
        padding: "28px",
        borderRadius: "20px",
        boxShadow: "0 4px 16px rgba(132, 204, 22, 0.08)",
        border: "2px solid rgba(132, 204, 22, 0.12)",
        display: "flex",
        alignItems: "center",
        gap: "20px"
    },
    metricIcon: {
        width: "64px",
        height: "64px",
        borderRadius: "16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.06)"
    },
    metricContent: {
        flex: 1
    },
    metricValue: {
        fontSize: "32px",
        fontWeight: "900",
        marginBottom: "6px",
        letterSpacing: "-1px"
    },
    metricLabel: {
        fontSize: "15px",
        fontWeight: "700",
        color: "#6b7280",
        marginBottom: "4px"
    },
    metricDescription: {
        fontSize: "12px",
        color: "#9ca3af",
        lineHeight: "1.5",
        fontWeight: "500"
    },
    achievementGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "24px"
    },
    achievementBadge: {
        background: "#ffffff",
        padding: "32px 24px",
        borderRadius: "20px",
        boxShadow: "0 4px 16px rgba(132, 204, 22, 0.08)",
        border: "2px solid rgba(132, 204, 22, 0.12)",
        textAlign: "center"
    },
    badgeIconStyle: {
        width: "88px",
        height: "88px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 20px",
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)"
    },
    badgeName: {
        fontSize: "17px",
        fontWeight: "800",
        color: "#111827",
        marginBottom: "8px",
        letterSpacing: "-0.3px"
    },
    badgeDescription: {
        fontSize: "13px",
        color: "#6b7280",
        marginBottom: "12px",
        lineHeight: "1.5",
        fontWeight: "500"
    },
    badgeStatus: {
        fontSize: "13px",
        fontWeight: "800",
        letterSpacing: "0.3px"
    },
    impactQuoteBanner: {
        marginTop: "50px",
        background: "linear-gradient(135deg, #111827 0%, #1f2937 100%)",
        padding: "40px 48px",
        borderRadius: "28px",
        display: "flex",
        alignItems: "center",
        gap: "32px",
        boxShadow: "0 20px 60px rgba(17, 24, 39, 0.25)",
        border: "2px solid rgba(255,255,255,0.1)"
    },
    quoteContent: {
        flex: 1
    },
    quoteTitle: {
        fontSize: "24px",
        fontWeight: "800",
        color: "#ffffff",
        margin: "0 0 12px 0",
        letterSpacing: "-0.5px"
    },
    quoteText: {
        fontSize: "15px",
        color: "rgba(255,255,255,0.9)",
        margin: 0,
        fontWeight: "500",
        lineHeight: "1.8",
        fontStyle: "italic"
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
        border: '2px solid rgba(132, 204, 22, 0.12)',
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
    dropdownTitle: {
        margin: 0,
        fontSize: '16px',
        fontWeight: '800',
        background: 'linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        letterSpacing: '-0.3px'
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
        borderBottom: '1px solid #ecfccb'
    },
    notificationDot: {
        marginTop: '4px'
    },
    activeDot: {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #84cc16, #4d7c0f)',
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
    }
};

export default DonorImpactPage;