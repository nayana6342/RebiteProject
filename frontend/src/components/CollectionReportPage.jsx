import React, { useState, useEffect, useContext, useRef } from 'react';
import { Package, Calendar, Clock, MapPin, User, Search, Filter, Download, Bell, Menu, CheckCircle, ChevronDown, ArrowRight, TrendingUp, Award, Target, Activity, Sparkles, CheckCircle2, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import NgoSidebar from './NgoSidebar';
import UserContext from '../contexts/UserContext';

const CollectionReportPage = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [donations, setDonations] = useState([]);
    const [filteredDonations, setFilteredDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const { user } = useContext(UserContext);
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchHistory();
        fetchNotifications();
        const interval = setInterval(() => {
            fetchHistory();
            fetchNotifications();
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        filterData();
    }, [donations, searchTerm, statusFilter]);

    const handleDownloadReport = () => {
        const originalTitle = document.title;
        document.title = `Rebite_Collection_Report_${new Date().toISOString().split('T')[0]}`;
        window.print();
        document.title = originalTitle;
    };

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchHistory = async () => {
        const token = localStorage.getItem('authToken');
        if (!token) {
            navigate('/login');
            return;
        }

        try {
            const response = await fetch('http://127.0.0.1:8000/api/ngo/donations/', {
                headers: { 'Authorization': `Token ${token}` }
            });

            if (response.status === 401) {
                localStorage.removeItem('authToken');
                localStorage.removeItem('userRole');
                navigate('/login');
                return;
            }

            if (response.ok) {
                const data = await response.json();

                const history = data.filter(d =>
                    d.assigned_ngo === user?.id &&
                    (d.status === 'collected' || d.status === 'distributed')
                );
                setDonations(history);
            }
        } catch (err) {
            console.error("Error fetching history:", err);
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
            }
        } catch (err) {
            console.error('Error marking all notifications as read:', err);
        }
    };

    const filterData = () => {
        let filtered = [...donations];

        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            filtered = filtered.filter(d =>
                d.food_type.toLowerCase().includes(lowerSearch) ||
                d.description.toLowerCase().includes(lowerSearch) ||
                d.pickup_location.toLowerCase().includes(lowerSearch)
            );
        }

        if (statusFilter !== 'all') {
            filtered = filtered.filter(d => d.status === statusFilter);
        }

        setFilteredDonations(filtered);
    };

    const getStatusStyle = (status) => {
        if (status === 'distributed') {
            return {
                bg: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                text: '#16a34a',
                border: '#86efac'
            };
        }
        return {
            bg: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            text: '#15803d',
            border: '#86efac'
        };
    };

    const totalCollected = donations.filter(d => d.status === 'collected').length;
    const totalDistributed = donations.filter(d => d.status === 'distributed').length;
    const completionRate = donations.length > 0 ? Math.round((totalDistributed / donations.length) * 100) : 0;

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
                }

                .stat-card:nth-child(1) { animation-delay: 0.1s; }
                .stat-card:nth-child(2) { animation-delay: 0.2s; }
                .stat-card:nth-child(3) { animation-delay: 0.3s; }
                .stat-card:nth-child(4) { animation-delay: 0.4s; }

                .stat-card:hover {
                    transform: translateY(-6px);
                    box-shadow: 0 12px 32px rgba(22, 163, 74, 0.15), 0 0 20px rgba(22, 163, 74, 0.05) !important;
                    transition: all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94);
                    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
                    border-color: #86efac !important;
                }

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

                .menu-btn {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .menu-btn:hover {
                    transform: scale(1.1) rotate(-8deg);
                    box-shadow: 0 10px 28px rgba(22, 163, 74, 0.2) !important;
                    background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%) !important;
                }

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

                .ngo-avatar {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .ngo-avatar:hover {
                    transform: scale(1.2) rotate(-10deg);
                    box-shadow: 0 16px 40px rgba(22, 163, 74, 0.4) !important;
                    animation: bounce 0.6s ease-in-out;
                }

                .table-row {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    animation: slideInRight 0.5s ease-out;
                }

                .table-row:hover {
                    background: linear-gradient(90deg, #f0fdf4 0%, #dcfce7 100%) !important;
                    box-shadow: 0 4px 12px rgba(22, 163, 74, 0.08);
                }

                .table-row:hover .food-icon {
                    transform: scale(1.1);
                    box-shadow: 0 6px 16px rgba(22, 163, 74, 0.2);
                }

                .food-icon {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .icon-btn:hover {
                    transform: scale(1.15) rotate(-5deg);
                    box-shadow: 0 10px 28px rgba(22, 163, 74, 0.2) !important;
                }

                .ngo-avatar:hover {
                    transform: scale(1.2) rotate(-10deg);
                    box-shadow: 0 16px 40px rgba(22, 163, 74, 0.4) !important;
                    animation: bounce 0.6s ease-in-out;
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
                    transform: translateX(6px);
                    border-left: 4px solid #16a34a !important;
                    box-shadow: 0 4px 12px rgba(22, 163, 74, 0.1);
                }

                .search-input-wrapper:focus-within {
                    border-color: #16a34a !important;
                    box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1) !important;
                }

                .export-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 24px rgba(17, 24, 39, 0.3) !important;
                }

                .filter-select:hover {
                    border-color: #16a34a !important;
                    box-shadow: 0 2px 8px rgba(22, 163, 74, 0.1);
                }

                .status-badge {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .status-badge:hover {
                    transform: scale(1.12) rotate(-2deg);
                    box-shadow: 0 8px 20px rgba(22, 163, 74, 0.25);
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

                .content-section {
                    animation: fadeInUp 0.6s ease-out;
                }

                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }

                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }

                @media print {
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        box-shadow: none !important;
                    }

                    nav, aside, .no-print, button, .filterBar, .headerRight, .floating-shape, .stat-card, .statsGrid, .pageSubtitle, svg, .food-icon, .donorAvatar, .search-input-wrapper, .filter-select, .export-btn {
                        display: none !important;
                    }

                    body, html, #root {
                        background: white !important;
                        color: black !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        height: auto !important;
                        overflow: visible !important;
                        font-size: 11pt !important;
                    }

                    .container, .main {
                        display: block !important;
                        background: white !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 100% !important;
                    }

                    .content {
                        padding: 0 !important;
                        overflow: visible !important;
                    }

                    .tableCard {
                        border: none !important;
                        box-shadow: none !important;
                        margin: 0 !important;
                        width: 100% !important;
                        overflow: visible !important;
                    }

                    .tableWrapper {
                        overflow: visible !important;
                    }

                    table {
                        width: 100% !important;
                        border-collapse: collapse !important;
                        table-layout: auto !important;
                        border: 1pt solid #000 !important;
                    }

                    th, td {
                        border: 0.5pt solid #000 !important;
                        padding: 8px !important;
                        min-width: 0 !important;
                        width: auto !important;
                        height: auto !important;
                        word-wrap: break-word !important;
                        white-space: normal !important;
                        overflow: visible !important;
                        color: black !important;
                    }

                    th {
                        background-color: #f2f2f2 !important;
                        color: black !important;
                        font-weight: bold !important;
                    }

                    .truncate {
                        white-space: normal !important;
                        overflow: visible !important;
                        text-overflow: clip !important;
                        max-width: none !important;
                    }

                    .pageTitle {
                        display: none !important; /* Managed by print-header */
                    }

                    .print-header {
                        display: block !important;
                        margin-bottom: 20px;
                        border-bottom: 3px solid black;
                        padding-bottom: 10px;
                    }

                    .print-header h1 {
                        font-size: 24pt !important;
                        margin: 0 !important;
                        color: black !important;
                    }

                    .print-date {
                        display: block !important;
                        text-align: right;
                        font-size: 10pt !important;
                        margin-bottom: 20px;
                    }

                    @page {
                        margin: 1cm;
                        size: A4 portrait;
                    }
                }

                .print-header {
                    display: none;
                }

                .print-date {
                    display: none;
                }
            `}</style>

            <div style={styles.container}>
                <div className="no-print">
                    <NgoSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activePage="accepted" />
                </div>

                <div style={styles.main}>
                    { }
                    <div style={styles.header} className="no-print">
                        <div style={styles.headerLeft}>
                            <button style={styles.menuBtn} onClick={() => setSidebarOpen(true)} className="menu-btn">
                                <Menu size={24} />
                            </button>
                            <div>
                                <h1 style={styles.pageTitle}>Collection Reports</h1>
                                <p style={styles.pageSubtitle}>Track your impact and donation history</p>
                            </div>
                        </div>
                        <div style={styles.headerRight}>
                            <div style={{ position: 'relative' }} ref={dropdownRef}>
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
                            <div style={styles.ngoAvatarSmall} className="ngo-avatar" onClick={() => navigate('/ngo-profile')}>
                                {user && user.profile_picture ? (
                                    <img
                                        src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`}
                                        alt={user.name || 'NGO'}
                                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                    />
                                ) : (
                                    (user && user.first_name) ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : (user && user.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'HF')
                                )}
                            </div>
                        </div>
                    </div>

                    <div style={styles.content} className="scrollbar-hide">
                        <div className="print-header">
                            <img src="/rebite_logo.png" alt="Rebite Logo" style={{ height: '60px', marginBottom: '10px' }} />
                            <h1 style={{
                                margin: 0,
                                fontSize: '28pt',
                                fontWeight: '600',
                                letterSpacing: '-0.5px',
                                marginLeft: '-8px',
                                color: '#00D563',
                                fontFamily: "'Outfit', sans-serif"
                            }}>REBITE</h1>
                            <p style={{ margin: '5px 0', fontSize: '14pt', fontWeight: 'bold' }}>COLLLECTION HISTORY REPORT</p>
                            <p style={{ margin: 0, fontSize: '12pt' }}>NGO Partner: {user?.name || 'Authorized NGO'}</p>
                        </div>
                        <div className="print-date">
                            Generated on: {new Date().toLocaleDateString('en-GB')} at {new Date().toLocaleTimeString('en-GB')}
                        </div>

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

                        <div className="content-section" style={{ position: 'relative', zIndex: 1 }}>

                            <div style={styles.statsGrid}>
                                <div className="stat-card" style={styles.statCard}>
                                    <div style={styles.statGlow} />
                                    <div style={styles.statHeader}>
                                        <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)" }}>
                                            <Package size={28} color="#16a34a" strokeWidth={2.5} />
                                        </div>
                                        <div style={{ ...styles.statBadge, background: "#f0fdf4", color: "#15803d" }}>
                                            <Activity size={14} />
                                            <span>Total</span>
                                        </div>
                                    </div>
                                    <div style={styles.statContent}>
                                        <div style={styles.statLabel}>Total Collections</div>
                                        <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{donations.length}</div>
                                        <div style={styles.statChange}>
                                            <span style={{ color: "#16a34a", fontWeight: "700" }}>✓</span> All-time pickups
                                        </div>
                                    </div>
                                    <div style={{ ...styles.statProgress, background: "#dcfce7" }}>
                                        <div className="impact-progress-fill" style={{ ...styles.statProgressBar, width: "100%", background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)" }}></div>
                                    </div>
                                </div>

                                <div className="stat-card" style={styles.statCard}>
                                    <div style={styles.statGlow} />
                                    <div style={styles.statHeader}>
                                        <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)" }}>
                                            <CheckCircle size={28} color="#16a34a" strokeWidth={2.5} />
                                        </div>
                                        <div style={{ ...styles.statBadge, background: "#f0fdf4", color: "#15803d" }}>
                                            <Sparkles size={14} />
                                            <span>Collected</span>
                                        </div>
                                    </div>
                                    <div style={styles.statContent}>
                                        <div style={styles.statLabel}>Collected</div>
                                        <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{totalCollected}</div>
                                        <div style={styles.statChange}>
                                            <span style={{ color: "#16a34a", fontWeight: "700" }}>✓</span> Successfully picked up
                                        </div>
                                    </div>
                                    <div style={{ ...styles.statProgress, background: "#dcfce7" }}>
                                        <div className="impact-progress-fill" style={{ ...styles.statProgressBar, width: donations.length > 0 ? `${(totalCollected / donations.length) * 100}%` : "0%", background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)" }}></div>
                                    </div>
                                </div>

                                <div className="stat-card" style={styles.statCard}>
                                    <div style={styles.statGlow} />
                                    <div style={styles.statHeader}>
                                        <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)" }}>
                                            <TrendingUp size={28} color="#16a34a" strokeWidth={2.5} />
                                        </div>
                                        <div style={{ ...styles.statBadge, background: "#f0fdf4", color: "#15803d" }}>
                                            <Target size={14} />
                                            <span>Distributed</span>
                                        </div>
                                    </div>
                                    <div style={styles.statContent}>
                                        <div style={styles.statLabel}>Distributed</div>
                                        <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{totalDistributed}</div>
                                        <div style={styles.statChange}>
                                            <span style={{ color: "#16a34a", fontWeight: "700" }}>✓</span> Delivered to people
                                        </div>
                                    </div>
                                    <div style={{ ...styles.statProgress, background: "#dcfce7" }}>
                                        <div className="impact-progress-fill" style={{ ...styles.statProgressBar, width: donations.length > 0 ? `${(totalDistributed / donations.length) * 100}%` : "0%", background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)" }}></div>
                                    </div>
                                </div>

                                <div className="stat-card" style={styles.statCard}>
                                    <div style={styles.statGlow} />
                                    <div style={styles.statHeader}>
                                        <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)" }}>
                                            <Award size={28} color="#16a34a" strokeWidth={2.5} />
                                        </div>
                                        <div style={{ ...styles.statBadge, background: "#f0fdf4", color: "#15803d" }}>
                                            <BarChart3 size={14} />
                                            <span>Rate</span>
                                        </div>
                                    </div>
                                    <div style={styles.statContent}>
                                        <div style={styles.statLabel}>Completion Rate</div>
                                        <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #15803d 0%, #16a34a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{completionRate}%</div>
                                        <div style={styles.statChange}>
                                            <span style={{ color: "#16a34a", fontWeight: "700" }}>✓</span> Distribution success
                                        </div>
                                    </div>
                                    <div style={{ ...styles.statProgress, background: "#dcfce7" }}>
                                        <div className="impact-progress-fill" style={{ ...styles.statProgressBar, width: `${completionRate}%`, background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)" }}></div>
                                    </div>
                                </div>
                            </div>

                            <div style={styles.filterBar}>
                                <div style={styles.searchWrapper} className="search-input-wrapper">
                                    <Search size={20} color="#9ca3af" />
                                    <input
                                        type="text"
                                        placeholder="Search food, location, donor..."
                                        style={styles.searchInput}
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                                <div style={styles.filterActions}>
                                    <select
                                        style={styles.selectFilter}
                                        className="filter-select"
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                    >
                                        <option value="all">All Status</option>
                                        <option value="collected">Collected</option>
                                        <option value="distributed">Distributed</option>
                                    </select>
                                    <button
                                        style={styles.exportBtn}
                                        className="export-btn no-print"
                                        onClick={handleDownloadReport}
                                    >
                                        <Download size={18} />
                                        <span>Export PDF</span>
                                    </button>
                                </div>
                            </div>

                            <div style={styles.tableCard}>
                                {loading ? (
                                    <div style={styles.loadingState}>
                                        <div style={styles.loadingIcon}>
                                            <Activity size={48} color="#16a34a" strokeWidth={1.5} className="pulse-animation" />
                                        </div>
                                        <div style={styles.loadingText}>Loading reports...</div>
                                    </div>
                                ) : filteredDonations.length === 0 ? (
                                    <div style={styles.emptyState}>
                                        <div style={styles.emptyIcon}>
                                            <Package size={56} color="#16a34a" strokeWidth={1.5} />
                                        </div>
                                        <h3 style={styles.emptyTitle}>No Collection Reports Found</h3>
                                        <p style={styles.emptyText}>
                                            {searchTerm || statusFilter !== 'all'
                                                ? 'Try adjusting your filters to see more results'
                                                : 'Your completed collections will appear here'}
                                        </p>
                                    </div>
                                ) : (
                                    <div style={styles.tableWrapper}>
                                        <table style={styles.table}>
                                            <thead>
                                                <tr>
                                                    <th style={{ ...styles.th, minWidth: '180px', width: '180px' }}>Date & Time</th>
                                                    <th style={{ ...styles.th, minWidth: '280px', width: '280px' }}>Food Details</th>
                                                    <th style={{ ...styles.th, minWidth: '200px', width: '200px' }}>Donor</th>
                                                    <th style={{ ...styles.th, minWidth: '250px', width: '250px' }}>Pickup Location</th>
                                                    <th style={{ ...styles.th, minWidth: '150px', width: '150px' }}>Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredDonations.map(donation => {
                                                    const statusStyle = getStatusStyle(donation.status);
                                                    return (
                                                        <tr key={donation.id} style={styles.tr} className="table-row">
                                                            <td style={{ ...styles.td, minWidth: '180px', width: '180px' }}>
                                                                <div style={styles.dateCell}>
                                                                    <Calendar size={16} color="#16a34a" />
                                                                    <span>{new Date(donation.created_at).toLocaleDateString()}</span>
                                                                </div>
                                                                <div style={styles.timeSubtext}>
                                                                    <Clock size={14} />
                                                                    {new Date(donation.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                </div>
                                                            </td>
                                                            <td style={{ ...styles.td, minWidth: '280px', width: '280px' }}>
                                                                <div style={styles.foodCell}>
                                                                    <div className="food-icon" style={styles.foodIcon}>
                                                                        🍱
                                                                    </div>
                                                                    <div>
                                                                        <div style={styles.foodName}>{donation.food_type}</div>
                                                                        <div style={styles.foodQty}>{donation.quantity}</div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td style={{ ...styles.td, minWidth: '200px', width: '200px' }}>
                                                                <div style={styles.donorInfo}>
                                                                    <div className="donorAvatar" style={styles.donorAvatar}>
                                                                        <User size={14} color="#fff" />
                                                                    </div>
                                                                    <span>{donation.donor_name || 'Guest Donor'}</span>
                                                                </div>
                                                            </td>
                                                            <td style={{ ...styles.td, minWidth: '250px', width: '250px' }}>
                                                                <div style={styles.locationCell}>
                                                                    <MapPin size={16} color="#6b7280" />
                                                                    <span style={styles.truncate}>{donation.pickup_location}</span>
                                                                </div>
                                                            </td>
                                                            <td style={{ ...styles.td, minWidth: '150px', width: '150px' }}>
                                                                <span className="status-badge" style={{
                                                                    ...styles.statusBadge,
                                                                    background: statusStyle.bg,
                                                                    color: statusStyle.text,
                                                                    borderColor: statusStyle.border
                                                                }}>
                                                                    {donation.status === 'distributed' ? <TrendingUp size={14} /> : <CheckCircle size={14} />}
                                                                    {donation.status.toUpperCase()}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

const styles = {
    container: {
        display: 'flex',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)',
        fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
        overflow: 'hidden',
        position: 'relative'
    },
    main: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        width: '100%',
        height: '100vh'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '28px 40px',
        background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 50%, #dcfce7 100%)',
        borderBottom: '1px solid #86efac',
        boxShadow: '0 4px 20px rgba(22, 163, 74, 0.08)',
        flexShrink: 0
    },
    headerLeft: { display: 'flex', alignItems: 'center', gap: '20px' },
    headerRight: { display: 'flex', alignItems: 'center', gap: '12px' },
    menuBtn: {
        width: '48px',
        height: '48px',
        borderRadius: '14px',
        border: '2px solid #86efac',
        background: 'linear-gradient(135deg, #dcfce7 0%, #ffffff 100%)',
        color: '#16a34a',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(22, 163, 74, 0.1)'
    },
    pageTitle: {
        fontSize: '30px',
        fontWeight: '800',
        background: 'linear-gradient(135deg, #15803d 0%, #16a34a 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        margin: '0 0 4px 0',
        letterSpacing: '-1px'
    },
    pageSubtitle: {
        fontSize: '14px',
        color: '#15803d',
        margin: 0,
        fontWeight: '500'
    },
    iconBtn: {
        position: 'relative',
        width: '48px',
        height: '48px',
        borderRadius: '14px',
        border: '2px solid #86efac',
        background: 'linear-gradient(135deg, #dcfce7 0%, #ffffff 100%)',
        color: '#15803d',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(22, 163, 74, 0.1)'
    },
    ngoAvatarSmall: {
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '800',
        fontSize: '15px',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.4)',
        cursor: 'pointer',
        border: '2px solid rgba(255,255,255,0.3)'
    },
    content: {
        flex: 1,
        overflowY: 'auto',
        padding: '32px 40px 40px',
        background: 'transparent',
        position: 'relative'
    },

    // Stats
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
    },
    statCard: {
        background: '#ffffff',
        padding: '28px',
        borderRadius: '24px',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.1)',
        border: '1px solid rgba(22, 163, 74, 0.12)',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer'
    },
    statGlow: {
        position: 'absolute',
        top: '-50%',
        right: '-50%',
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle, rgba(22, 163, 74, 0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
        opacity: 0.2,
        transition: 'all 0.4s ease'
    },
    statHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '20px'
    },
    statIconContainer: {
        width: '64px',
        height: '64px',
        borderRadius: '18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        border: '2px solid rgba(255,255,255,0.5)',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.08)'
    },
    statBadge: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 12px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    statContent: {
        flex: 1,
        marginBottom: '16px'
    },
    statLabel: {
        fontSize: '12px',
        color: '#9ca3af',
        marginBottom: '10px',
        fontWeight: '700',
        letterSpacing: '1px',
        textTransform: 'uppercase'
    },
    statValue: {
        fontSize: '42px',
        fontWeight: '900',
        color: '#111827',
        marginBottom: '8px',
        letterSpacing: '-2px',
        lineHeight: '1'
    },
    statChange: {
        fontSize: '13px',
        color: '#6b7280',
        fontWeight: '600'
    },
    statProgress: {
        width: '100%',
        height: '6px',
        borderRadius: '10px',
        overflow: 'hidden',
        marginTop: '4px'
    },
    statProgressBar: {
        height: '100%',
        borderRadius: '10px',
        transition: 'width 1s ease-in-out'
    },

    // Filters
    filterBar: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
    },
    searchWrapper: {
        display: 'flex',
        alignItems: 'center',
        background: '#fff',
        padding: '0 20px',
        borderRadius: '14px',
        border: '2px solid #e5e7eb',
        minWidth: '320px',
        height: '48px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        transition: 'all 0.3s ease'
    },
    searchInput: {
        border: 'none',
        outline: 'none',
        marginLeft: '12px',
        width: '100%',
        fontSize: '14px',
        fontWeight: '500',
        color: '#111827'
    },
    filterActions: { display: 'flex', gap: '12px' },
    selectFilter: {
        padding: '0 20px',
        borderRadius: '14px',
        border: '2px solid #e5e7eb',
        background: '#fff',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        height: '48px',
        color: '#374151',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        transition: 'all 0.3s ease'
    },
    exportBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '0 24px',
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
        color: '#fff',
        border: 'none',
        borderRadius: '14px',
        fontSize: '14px',
        fontWeight: '700',
        cursor: 'pointer',
        height: '48px',
        boxShadow: '0 4px 12px rgba(22, 163, 74, 0.2)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    },

    // Table
    tableCard: {
        background: '#fff',
        borderRadius: '24px',
        border: '1px solid rgba(22, 163, 74, 0.12)',
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.1)',
        minHeight: '400px'
    },
    tableWrapper: {
        overflow: 'hidden'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse'
    },
    th: {
        textAlign: 'left',
        padding: '18px 12px',
        borderBottom: '2px solid #f0f0f0',
        color: '#6b7280',
        fontSize: '13px',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        background: '#fafbfc'
    },
    tr: {
        borderBottom: '1px solid #f0f0f0'
    },
    td: {
        padding: '18px 12px',
        verticalAlign: 'middle'
    },

    dateCell: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '15px',
        color: '#111827',
        fontWeight: '600'
    },
    timeSubtext: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '13px',
        color: '#9ca3af',
        marginTop: '6px',
        fontWeight: '500'
    },
    foodCell: {
        display: 'flex',
        alignItems: 'center',
        gap: '14px'
    },
    foodIcon: {
        width: '48px',
        height: '48px',
        borderRadius: '14px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        border: '2px solid #86efac',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px',
        flexShrink: 0,
        boxShadow: '0 4px 12px rgba(22, 163, 74, 0.08)'
    },
    foodName: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#111827'
    },
    foodQty: {
        fontSize: '13px',
        color: '#6b7280',
        marginTop: '2px',
        fontWeight: '500'
    },
    donorInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '14px',
        color: '#374151',
        fontWeight: '600'
    },
    donorAvatar: {
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 2px 10px rgba(22, 163, 74, 0.2)'
    },
    locationCell: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '14px',
        color: '#4b5563',
        fontWeight: '500'
    },
    truncate: {
        maxWidth: '220px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
    },
    statusBadge: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 18px',
        borderRadius: '12px',
        fontSize: '11px',
        fontWeight: '700',
        border: '2px solid',
        letterSpacing: '0.5px',
        textTransform: 'uppercase'
    },

    // States
    loadingState: {
        padding: '80px 40px',
        textAlign: 'center'
    },
    loadingIcon: {
        width: '100px',
        height: '100px',
        background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 24px',
        border: '3px solid #86efac',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.15)'
    },
    loadingText: {
        fontSize: '16px',
        color: '#6b7280',
        fontWeight: '600'
    },
    emptyState: {
        padding: '80px 40px',
        textAlign: 'center',
        maxWidth: '400px',
        margin: '0 auto'
    },
    emptyIcon: {
        width: '120px',
        height: '120px',
        background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 24px',
        border: '3px solid #86efac',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.15)'
    },
    emptyTitle: {
        fontSize: '22px',
        fontWeight: '800',
        color: '#111827',
        margin: '0 0 12px 0',
        letterSpacing: '-0.5px'
    },
    emptyText: {
        fontSize: '15px',
        color: '#15803d',
        margin: 0,
        lineHeight: '1.6',
        fontWeight: '500'
    },

    // Notifications
    notificationBadge: {
        position: 'absolute',
        top: '-6px',
        right: '-6px',
        minWidth: '22px',
        height: '22px',
        borderRadius: '11px',
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
        color: '#fff',
        fontSize: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '800',
        border: '3px solid #fff',
        padding: '0 6px',
        boxShadow: '0 6px 16px rgba(22, 163, 74, 0.5)'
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
        background: 'linear-gradient(135deg, #15803d 0%, #16a34a 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        letterSpacing: '-0.3px'
    },
    dropdownSubtitle: {
        margin: '4px 0 0 0',
        fontSize: '12px',
        color: '#15803d',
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
        borderLeft: '3px solid transparent'
    },
    notificationDot: {
        marginTop: '4px'
    },
    activeDot: {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #16a34a, #15803d)',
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
        width: '64px',
        height: '64px',
        background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
        borderRadius: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 16px',
        border: '2px solid #86efac',
        boxShadow: '0 8px 20px rgba(22, 163, 74, 0.1)'
    },
    emptyNotificationText: {
        fontSize: '14px',
        color: '#6b7280',
        margin: '0 0 4px 0',
        fontWeight: '600'
    },
    emptyNotificationSubtext: {
        fontSize: '12px',
        color: '#9ca3af',
        margin: '4px 0 0 0',
        fontWeight: '500'
    }
};

export default CollectionReportPage;