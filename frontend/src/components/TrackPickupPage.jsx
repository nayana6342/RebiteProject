import React, { useState, useEffect, useContext } from 'react';
import { Package, Truck, CheckCircle, Clock, ArrowRight, MapPin, Calendar, Heart, Bell, Settings, Menu, XCircle, Sparkles, TrendingUp, Activity, CheckCircle2 } from 'lucide-react';
import DonorSidebar from './DonorSidebar';
import UserContext from '../contexts/UserContext';
import { useNavigate } from 'react-router-dom';

const TrackPickupPage = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const { user } = useContext(UserContext);
    const navigate = useNavigate();

    const statuses = [
        { id: 'pending', label: 'Pending Admin', icon: <Clock size={20} />, color: '#f59e0b', gradient: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' },
        { id: 'verified', label: 'Verified', icon: <CheckCircle size={20} />, color: '#10b981', gradient: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' },
        { id: 'assigned_to_ngo', label: 'Assigned to NGO', icon: <ArrowRight size={20} />, color: '#3b82f6', gradient: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)' },
        { id: 'accepted_by_ngo', label: 'Accepted by NGO', icon: <CheckCircle size={20} />, color: '#8b5cf6', gradient: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)' },
        { id: 'ngo_on_the_way', label: 'NGO On The Way', icon: <Truck size={20} />, color: '#f97316', gradient: 'linear-gradient(135deg, #fed7aa 0%, #fdba74 100%)' },
        { id: 'collected', label: 'Collected', icon: <Package size={20} />, color: '#10b981', gradient: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' },
        { id: 'distributed', label: 'Distributed', icon: <Heart size={20} />, color: '#ec4899', gradient: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)' }
    ];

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

    const fetchDonations = async () => {
        try {
            const response = await fetch('http://127.0.0.1:8000/api/my-donations/', {
                headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
            });
            if (response.ok) {
                setDonations(await response.json());
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDonations();
        fetchNotifications();
        const interval = setInterval(() => {
            fetchDonations();
            fetchNotifications();
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    const getStatusIndex = (status) => {
        const index = statuses.findIndex(s => s.id === status);
        return index === -1 ? 0 : index;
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

                @keyframes spin {
                    from {
                        transform: rotate(0deg);
                    }
                    to {
                        transform: rotate(360deg);
                    }
                }

                @keyframes progressPulse {
                    0%, 100% {
                        opacity: 1;
                        transform: scaleX(1);
                    }
                    50% {
                        opacity: 0.8;
                        transform: scaleX(1.02);
                    }
                }

                @keyframes truckMove {
                    0%, 100% {
                        transform: translateX(-3px);
                    }
                    50% {
                        transform: translateX(3px);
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

                @keyframes checkmark {
                    0% {
                        transform: scale(0) rotate(-45deg);
                        opacity: 0;
                    }
                    50% {
                        transform: scale(1.2) rotate(0deg);
                        opacity: 1;
                    }
                    100% {
                        transform: scale(1) rotate(0deg);
                        opacity: 1;
                    }
                }

                @keyframes ripple {
                    0% {
                        transform: scale(0);
                        opacity: 1;
                    }
                    100% {
                        transform: scale(4);
                        opacity: 0;
                    }
                }

                .floating-shape {
                    animation: float 6s ease-in-out infinite;
                }

                .tracking-card {
                    animation: fadeInUp 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                    opacity: 0;
                    position: relative;
                    overflow: hidden;
                }

                .tracking-card:nth-child(1) { animation-delay: 0.1s; }
                .tracking-card:nth-child(2) { animation-delay: 0.2s; }
                .tracking-card:nth-child(3) { animation-delay: 0.3s; }

                .tracking-card::before {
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

                .tracking-card:hover::before {
                    animation: shine 0.8s ease-in-out;
                }

                .tracking-card:hover {
                    transform: translateY(-8px) scale(1.01);
                    box-shadow: 0 20px 60px rgba(132, 204, 22, 0.2), 0 0 60px rgba(132, 204, 22, 0.08) !important;
                    border-color: rgba(132, 204, 22, 0.3) !important;
                }

                .step-icon-wrapper {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .step-icon-wrapper.active {
                    animation: pulse 2s ease-in-out infinite;
                }

                .step-icon-wrapper.completed {
                    animation: checkmark 0.6s ease-out;
                }

                .step-icon-wrapper.truck-moving {
                    animation: truckMove 1s ease-in-out infinite;
                }

                .step-icon-wrapper.heart-beating {
                    animation: heartBeat 1.2s ease-in-out infinite;
                }

                .step-line {
                    position: relative;
                    transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .step-line.completed {
                    animation: progressPulse 2s ease-in-out infinite;
                }

                .step-line::after {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 0;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent);
                    animation: shimmer 2s infinite;
                }

                .step-line.completed::after {
                    width: 100%;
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

                .donor-avatar {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .donor-avatar:hover {
                    transform: scale(1.15) rotate(-8deg);
                    box-shadow: 0 12px 32px rgba(132, 204, 22, 0.4) !important;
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

                .partner-card {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .partner-card:hover {
                    transform: translateX(6px);
                    background: linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%) !important;
                    box-shadow: 0 8px 20px rgba(132, 204, 22, 0.15);
                    border-color: #d9f99d !important;
                }

                .partner-card:hover .partner-avatar {
                    transform: scale(1.15) rotate(-5deg);
                    box-shadow: 0 8px 20px rgba(132, 204, 22, 0.25);
                }

                .partner-avatar {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .status-badge-main {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .status-badge-main:hover {
                    transform: scale(1.1) rotate(-3deg);
                    box-shadow: 0 8px 24px rgba(0,0,0,0.15);
                }

                .empty-icon {
                    transition: all 0.4s ease;
                }

                .empty-state:hover .empty-icon {
                    transform: scale(1.15) rotate(5deg);
                    animation: float 3s ease-in-out infinite;
                    box-shadow: 0 12px 32px rgba(132, 204, 22, 0.2);
                }

                .loading-spinner {
                    animation: spin 1s linear infinite;
                }

                .glow-effect {
                    animation: glow 2s ease-in-out infinite;
                }

                .pulse-animation {
                    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }

                .step-ripple {
                    position: absolute;
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    background: currentColor;
                    opacity: 0;
                    pointer-events: none;
                }

                .step-icon-wrapper.active .step-ripple {
                    animation: ripple 2s ease-out infinite;
                }

                .cancelled-card-glow {
                    animation: glow 3s ease-in-out infinite;
                }
            `}</style>

            <div style={styles.container}>
                <DonorSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activeTab="tracking" />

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

                    <div style={styles.header}>
                        <div style={styles.headerLeft}>
                            <button className="menu-btn" style={styles.menuToggle} onClick={() => setSidebarOpen(true)}>
                                <Menu size={24} />
                            </button>
                            <div>
                                <h1 style={styles.pageTitle}>Track Pickup</h1>
                                <p style={styles.pageSubtitle}>Monitor the real-time journey of your contributions</p>
                            </div>
                        </div>

                        <div style={styles.headerRight}>
                            <div style={{ position: 'relative' }}>
                                <button className="icon-btn" style={styles.iconBtn} onClick={() => setShowNotifications(!showNotifications)}>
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
                                                        <div key={n.id} className="notification-item" style={{
                                                            ...styles.notificationItem,
                                                            background: n.is_read ? 'transparent' : 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
                                                            borderLeft: '3px solid transparent'
                                                        }} onClick={() => markAsRead(n.id)}>
                                                            <div style={styles.notificationDot}>
                                                                {!n.is_read && <div style={styles.activeDot} className="glow-effect" />}
                                                            </div>
                                                            <div style={styles.notificationText}>
                                                                <p style={styles.notificationMsg}>{n.message}</p>
                                                                <span style={styles.notificationTime}>{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="donor-avatar" style={styles.userAvatarSmall} onClick={() => navigate('/donor-profile')}>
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
                        {loading ? (
                            <div style={styles.loadingState}>
                                <div className="loading-spinner" style={styles.spinner}></div>
                                <p style={{ color: '#3f6212', fontWeight: '600', marginTop: '16px' }}>Fetching tracking updates...</p>
                            </div>
                        ) : donations.length === 0 ? (
                            <div className="empty-state" style={styles.emptyCard}>
                                <div className="empty-icon" style={styles.emptyIcon}><Package size={48} color="#84cc16" strokeWidth={1.5} /></div>
                                <h3 style={styles.emptyTitle}>No active donations</h3>
                                <p style={styles.emptyText}>Start your impact today by sharing surplus food with those in need.</p>
                                <button style={styles.primaryBtn} onClick={() => navigate('/donate-food')}>
                                    <Sparkles size={18} />
                                    Donate Now
                                </button>
                            </div>
                        ) : (
                            <div style={styles.trackingGrid}>
                                {donations.map(donation => {
                                    const currentIndex = getStatusIndex(donation.status);
                                    const currentStatus = statuses[currentIndex];
                                    return (
                                        <div key={donation.id} className="tracking-card" style={{
                                            ...styles.trackingCard,
                                            borderColor: donation.status === 'cancelled' ? '#fee2e2' : 'rgba(132, 204, 22, 0.15)',
                                            background: donation.status === 'cancelled' ? 'linear-gradient(135deg, #fffafb 0%, #fff5f5 100%)' : 'linear-gradient(135deg, #ffffff 0%, #f7fee7 100%)'
                                        }}>

                                            <div style={{
                                                position: 'absolute',
                                                top: '-50%',
                                                right: '-50%',
                                                width: '100%',
                                                height: '100%',
                                                background: `radial-gradient(circle, ${donation.status === 'cancelled' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(132, 204, 22, 0.08)'} 0%, transparent 70%)`,
                                                pointerEvents: 'none',
                                                opacity: 0.5
                                            }} />

                                            <div style={styles.cardHeader}>
                                                <div style={styles.donationInfo}>
                                                    <h3 style={styles.foodType}>{donation.food_type}</h3>
                                                    <div style={styles.metaRow}>
                                                        <span style={styles.metaItem}>
                                                            <Package size={14} /> {donation.quantity}
                                                        </span>
                                                        <span style={styles.metaItem}>
                                                            <Calendar size={14} /> {new Date(donation.created_at).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="status-badge-main" style={{
                                                    ...styles.statusBadge,
                                                    background: donation.status === 'cancelled'
                                                        ? 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)'
                                                        : currentStatus?.gradient || 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                                                    color: donation.status === 'cancelled' ? '#b91c1c' : currentStatus?.color || '#92400e',
                                                    border: donation.status === 'cancelled' ? '2px solid #fca5a5' : `2px solid ${encodeColor(currentStatus?.color || '#f59e0b', 0.3)}`
                                                }}>
                                                    {donation.status === 'cancelled' && <XCircle size={14} style={{ marginRight: '6px' }} />}
                                                    {donation.status !== 'cancelled' && <Activity size={14} style={{ marginRight: '6px' }} />}
                                                    {donation.status.replace(/_/g, ' ').toUpperCase()}
                                                </div>
                                            </div>

                                            {
                                                donation.status === 'cancelled' ? (
                                                    <div className="cancelled-card-glow" style={styles.cancelledStateHeader}>
                                                        <XCircle size={28} color="#dc2626" strokeWidth={2.5} />
                                                        <div>
                                                            <div style={styles.cancelledTitle}>Pickup Cancelled</div>
                                                            <p style={styles.cancelledText}>This collection has been cancelled by the partner organization.</p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div style={styles.stepperWrapper}>
                                                        {statuses.map((step, index) => {
                                                            const isCompleted = index < currentIndex;
                                                            const isActive = index === currentIndex;
                                                            const color = isCompleted || isActive ? step.color : '#e5e7eb';

                                                            // Special animations for specific statuses
                                                            let iconClass = '';
                                                            if (isActive && step.id === 'ngo_on_the_way') {
                                                                iconClass = 'truck-moving';
                                                            } else if (isActive && step.id === 'distributed') {
                                                                iconClass = 'heart-beating';
                                                            } else if (isActive) {
                                                                iconClass = 'active';
                                                            } else if (isCompleted) {
                                                                iconClass = 'completed';
                                                            }

                                                            return (
                                                                <div key={step.id} style={styles.stepItem}>
                                                                    <div style={styles.stepConnector}>
                                                                        <div className={`step-icon-wrapper ${iconClass}`} style={{
                                                                            ...styles.stepIconWrapper,
                                                                            background: isCompleted || isActive ? step.gradient : '#f9fafb',
                                                                            color: isCompleted || isActive ? step.color : '#9ca3af',
                                                                            border: `3px solid ${color}`,
                                                                            boxShadow: isCompleted || isActive ? `0 8px 24px ${encodeColor(color, 0.35)}` : '0 2px 8px rgba(0,0,0,0.05)'
                                                                        }}>
                                                                            {isActive && <div className="step-ripple" style={{ color }} />}
                                                                            {isCompleted ? <CheckCircle size={22} strokeWidth={2.5} /> : React.cloneElement(step.icon, { size: 22, strokeWidth: 2.5 })}
                                                                        </div>
                                                                        {index < statuses.length - 1 && (
                                                                            <div className={index < currentIndex ? 'step-line completed' : 'step-line'} style={{
                                                                                ...styles.stepLine,
                                                                                background: index < currentIndex
                                                                                    ? `linear-gradient(90deg, ${statuses[index].color} 0%, ${statuses[index + 1].color} 100%)`
                                                                                    : '#f1f5f9'
                                                                            }} />
                                                                        )}
                                                                    </div>
                                                                    <div style={{
                                                                        ...styles.stepLabel,
                                                                        color: isActive ? '#111827' : isCompleted ? '#6b7280' : '#9ca3af',
                                                                        fontWeight: isActive ? '800' : isCompleted ? '600' : '500'
                                                                    }}>
                                                                        {step.label}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )
                                            }

                                            {
                                                donation.ngo_name && (
                                                    <div className="partner-card" style={styles.partnerInfo}>
                                                        <div className="partner-avatar" style={styles.partnerAvatar}>{donation.ngo_name[0]}</div>
                                                        <div style={styles.partnerDetails}>
                                                            <div style={styles.partnerLabel}>Assigned Partner</div>
                                                            <div style={styles.partnerName}>{donation.ngo_name}</div>
                                                        </div>
                                                        <div style={styles.partnerBadge}>
                                                            <CheckCircle size={12} style={{ marginRight: '4px' }} />
                                                            Verified NGO
                                                        </div>
                                                    </div>
                                                )
                                            }
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div >
        </>
    );
};

const encodeColor = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const styles = {
    container: {
        display: 'flex',
        height: '100vh',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 50%, #d9f99d 100%)',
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
        height: '100vh',
        position: 'relative'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '28px 40px',
        background: 'linear-gradient(135deg, #ffffff 0%, #f7fee7 50%, #ecfccb 100%)',
        borderBottom: '1px solid #d9f99d',
        boxShadow: '0 4px 20px rgba(132, 204, 22, 0.08)',
        flexShrink: 0,
        zIndex: 10,
        position: 'relative'
    },
    headerLeft: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px'
    },
    menuToggle: {
        width: '48px',
        height: '48px',
        borderRadius: '14px',
        border: '2px solid #d9f99d',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ffffff 100%)',
        color: '#84cc16',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(132, 204, 22, 0.1)'
    },
    pageTitle: {
        fontSize: '30px',
        fontWeight: '800',
        background: 'linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        margin: '0 0 4px 0',
        letterSpacing: '-1px'
    },
    pageSubtitle: {
        fontSize: '14px',
        color: '#3f6212',
        margin: 0,
        fontWeight: '500'
    },
    headerRight: {
        display: 'flex',
        gap: '12px',
        alignItems: 'center'
    },
    iconBtn: {
        position: 'relative',
        width: '48px',
        height: '48px',
        borderRadius: '14px',
        border: '2px solid #d9f99d',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ffffff 100%)',
        color: '#84cc16',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(132, 204, 22, 0.1)'
    },
    notificationBadge: {
        position: 'absolute',
        top: '-6px',
        right: '-6px',
        minWidth: '22px',
        height: '22px',
        borderRadius: '11px',
        background: 'linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)',
        color: '#fff',
        fontSize: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '800',
        border: '3px solid #fff',
        padding: '0 6px',
        boxShadow: '0 6px 16px rgba(132, 204, 22, 0.5)'
    },
    userAvatarSmall: {
        width: '48px',
        height: '48px',
        background: 'linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '15px',
        fontWeight: '800',
        color: '#fff',
        boxShadow: '0 8px 24px rgba(132, 204, 22, 0.4)',
        cursor: 'pointer',
        border: '2px solid rgba(255,255,255,0.3)',
        overflow: 'hidden'
    },
    content: {
        flex: 1,
        overflowY: 'auto',
        padding: '32px 40px 40px',
        position: 'relative',
        zIndex: 1
    },
    loadingState: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '60vh',
        color: '#6b7280'
    },
    spinner: {
        width: '48px',
        height: '48px',
        border: '4px solid #f7fee7',
        borderTop: '4px solid #84cc16',
        borderRadius: '50%',
        boxShadow: '0 4px 12px rgba(132, 204, 22, 0.2)'
    },
    emptyCard: {
        background: 'linear-gradient(135deg, #ffffff 0%, #f7fee7 100%)',
        padding: '80px 40px',
        borderRadius: '28px',
        textAlign: 'center',
        boxShadow: '0 12px 32px rgba(132, 204, 22, 0.12)',
        border: '2px solid rgba(132, 204, 22, 0.15)',
        maxWidth: '600px',
        margin: '0 auto',
        position: 'relative',
        overflow: 'hidden'
    },
    emptyIcon: {
        width: '100px',
        height: '100px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 24px',
        border: '3px solid #d9f99d',
        boxShadow: '0 8px 24px rgba(132, 204, 22, 0.15)'
    },
    emptyTitle: {
        fontSize: '24px',
        fontWeight: '800',
        color: '#111827',
        marginBottom: '12px',
        letterSpacing: '-0.5px'
    },
    emptyText: {
        color: '#3f6212',
        marginBottom: '32px',
        lineHeight: '1.6',
        fontWeight: '500',
        fontSize: '15px'
    },
    primaryBtn: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        padding: '16px 32px',
        background: 'linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)',
        color: '#fff',
        border: 'none',
        borderRadius: '14px',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 8px 24px rgba(132, 204, 22, 0.35)',
        letterSpacing: '0.3px'
    },
    trackingGrid: {
        display: 'flex',
        flexDirection: 'column',
        gap: '32px'
    },
    trackingCard: {
        background: '#fff',
        padding: '36px',
        borderRadius: '28px',
        boxShadow: '0 8px 24px rgba(132, 204, 22, 0.1)',
        border: '2px solid #f3f4f6',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden'
    },
    cardHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '48px',
        position: 'relative',
        zIndex: 2
    },
    donationInfo: {
        flex: 1
    },
    foodType: {
        fontSize: '24px',
        fontWeight: '800',
        background: 'linear-gradient(135deg, #111827 0%, #1f2937 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: '12px',
        letterSpacing: '-0.5px'
    },
    metaRow: {
        display: 'flex',
        gap: '24px',
        color: '#3f6212',
        flexWrap: 'wrap'
    },
    metaItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        fontWeight: '600',
        padding: '6px 12px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
        borderRadius: '10px',
        border: '1px solid #d9f99d'
    },
    statusBadge: {
        display: 'flex',
        alignItems: 'center',
        padding: '10px 20px',
        borderRadius: '14px',
        fontSize: '12px',
        fontWeight: '800',
        letterSpacing: '0.5px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
    },
    stepperWrapper: {
        display: 'flex',
        justifyContent: 'space-between',
        position: 'relative',
        marginBottom: '48px',
        padding: '0 10px',
        zIndex: 2
    },
    stepItem: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
        position: 'relative'
    },
    stepConnector: {
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
    },
    stepIconWrapper: {
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2,
        position: 'relative',
        overflow: 'hidden'
    },
    stepLine: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: '100%',
        height: '4px',
        zIndex: 1,
        borderRadius: '2px'
    },
    stepLabel: {
        fontSize: '13px',
        fontWeight: '600',
        textAlign: 'center',
        maxWidth: '110px',
        lineHeight: '1.4',
        letterSpacing: '-0.2px'
    },
    partnerInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        padding: '24px',
        background: 'linear-gradient(135deg, #f9fafb 0%, #ffffff 100%)',
        borderRadius: '20px',
        border: '2px solid #f3f4f6',
        position: 'relative',
        zIndex: 2
    },
    partnerAvatar: {
        width: '52px',
        height: '52px',
        borderRadius: '14px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
        border: '2px solid #d9f99d',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '22px',
        fontWeight: '800',
        color: '#84cc16',
        boxShadow: '0 4px 12px rgba(132, 204, 22, 0.1)'
    },
    partnerDetails: {
        flex: 1
    },
    partnerLabel: {
        fontSize: '12px',
        color: '#9ca3af',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '0.8px',
        marginBottom: '4px'
    },
    partnerName: {
        fontSize: '17px',
        fontWeight: '800',
        color: '#111827',
        letterSpacing: '-0.3px'
    },
    partnerBadge: {
        display: 'flex',
        alignItems: 'center',
        padding: '6px 14px',
        background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
        color: '#1e40af',
        borderRadius: '10px',
        fontSize: '11px',
        fontWeight: '800',
        letterSpacing: '0.3px',
        border: '2px solid #93c5fd'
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
    },
    cancelledStateHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        padding: '28px',
        background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
        borderRadius: '20px',
        border: '2px solid #fecaca',
        marginBottom: '48px',
        position: 'relative',
        zIndex: 2
    },
    cancelledTitle: {
        fontSize: '20px',
        fontWeight: '800',
        color: '#b91c1c',
        marginBottom: '6px',
        letterSpacing: '-0.3px'
    },
    cancelledText: {
        fontSize: '14px',
        color: '#dc2626',
        margin: 0,
        lineHeight: '1.6',
        fontWeight: '500'
    }
};

export default TrackPickupPage;