import { useState, useEffect, useContext, useRef } from "react";
import { Gift, Package, Calendar, Clock, CheckCircle, Menu, Bell, Settings, MoreVertical, Truck, ArrowRight, Heart, XCircle, Sparkles, Activity, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import NgoSidebar from "./NgoSidebar";
import UserContext from '../contexts/UserContext';
import React from 'react';

function AssignedPickupsPage() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [pickups, setPickups] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(UserContext);
    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    const statuses = [
        { id: 'pending_admin', label: 'Pending Admin', icon: <Clock size={20} />, color: '#f59e0b', gradient: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' },
        { id: 'assigned_to_ngo', label: 'Assigned to NGO', icon: <ArrowRight size={20} />, color: '#3b82f6', gradient: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)' },
        { id: 'accepted_by_ngo', label: 'Accepted by NGO', icon: <CheckCircle size={20} />, color: '#8b5cf6', gradient: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)' },
        { id: 'ngo_on_the_way', label: 'NGO On The Way', icon: <Truck size={20} />, color: '#f97316', gradient: 'linear-gradient(135deg, #fed7aa 0%, #fdba74 100%)' },
        { id: 'collected', label: 'Collected', icon: <Package size={20} />, color: '#10b981', gradient: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)' },
        { id: 'distributed', label: 'Distributed', icon: <Heart size={20} />, color: '#ec4899', gradient: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)' }
    ];

    const getStatusIndex = (status) => {
        const index = statuses.findIndex(s => s.id === status);
        return index === -1 ? 0 : index;
    };

    useEffect(() => {
        fetchPickups();
        fetchNotifications();
        const interval = setInterval(() => {
            fetchPickups();
            fetchNotifications();
        }, 30000);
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

    const fetchPickups = async () => {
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

                const filtered = data.filter(d =>
                    d.assigned_ngo === user?.id &&
                    d.status !== 'cancelled'
                );
                setPickups(filtered);
            }

        } catch (err) {
            console.error("Error fetching pickups:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, currentOrNewStatus) => {
        let nextStatus;
        if (currentOrNewStatus === 'cancelled') {
            nextStatus = 'cancelled';
        } else {
            const statusMap = {
                'assigned_to_ngo': 'accepted_by_ngo',
                'accepted_by_ngo': 'ngo_on_the_way',
                'ngo_on_the_way': 'collected',
                'collected': 'distributed'
            };
            nextStatus = statusMap[currentOrNewStatus];
        }

        if (!nextStatus) return;

        try {
            const response = await fetch(`http://127.0.0.1:8000/api/ngo/donations/${id}/update-status/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: nextStatus })
            });
            if (response.ok) {
                fetchPickups();
            } else {
                alert("Failed to update status");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const getStatusButtonText = (status) => {
        switch (status) {
            case 'assigned_to_ngo': return "Confirm & Accept";
            case 'accepted_by_ngo': return "Start Pickup";
            case 'ngo_on_the_way': return "I've Collected the Food";
            case 'collected': return "Mark as Distributed";
            default: return "Already Handled";
        }
    };

    const getStatusBtnColor = (status) => {
        switch (status) {
            case 'assigned_to_ngo': return "#3b82f6";
            case 'accepted_by_ngo': return "#8b5cf6";
            case 'ngo_on_the_way': return "#f97316";
            case 'collected': return "#10b981";
            default: return "#6b7280";
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'assigned_to_ngo': return <CheckCircle size={18} />;
            case 'accepted_by_ngo': return <ArrowRight size={18} />;
            case 'ngo_on_the_way': return <Truck size={18} />;
            case 'collected': return <Heart size={18} />;
            default: return <Clock size={18} />;
        }
    };

    const encodeColor = (hex, alpha) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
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

                .floating-shape {
                    animation: float 6s ease-in-out infinite;
                }

                .pickup-card {
                    animation: fadeInUp 0.7s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                    opacity: 0;
                    position: relative;
                    overflow: hidden;
                }

                .pickup-card:nth-child(1) { animation-delay: 0.1s; }
                .pickup-card:nth-child(2) { animation-delay: 0.2s; }
                .pickup-card:nth-child(3) { animation-delay: 0.3s; }

                .pickup-card::before {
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

                .pickup-card:hover::before {
                    animation: shine 0.8s ease-in-out;
                }

                .pickup-card:hover {
                    transform: translateY(-8px) scale(1.01);
                    box-shadow: 0 20px 60px rgba(22, 163, 74, 0.2), 0 0 60px rgba(22, 163, 74, 0.08) !important;
                    border-color: rgba(22, 163, 74, 0.3) !important;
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
                    transform: scale(1.15) rotate(-5deg);
                    box-shadow: 0 10px 28px rgba(22, 163, 74, 0.25) !important;
                }

                .menu-btn {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .menu-btn:hover {
                    transform: scale(1.1) rotate(-8deg);
                    box-shadow: 0 10px 28px rgba(22, 163, 74, 0.25) !important;
                    background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%) !important;
                }

                .ngo-avatar {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .ngo-avatar:hover {
                    transform: scale(1.2) rotate(-10deg);
                    box-shadow: 0 16px 40px rgba(22, 163, 74, 0.5) !important;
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
                    color: #2563eb;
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
                    background: linear-gradient(90deg, #f0fdf4 0%, #dcfce7 100%) !important;
                    box-shadow: 0 4px 12px rgba(22, 163, 74, 0.1);
                }

                .notification-item:hover .notification-dot {
                    transform: scale(1.2);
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
                    box-shadow: 0 12px 32px rgba(22, 163, 74, 0.2);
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

                .action-btn {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                    overflow: hidden;
                }

                .action-btn::before {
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

                .action-btn:hover::before {
                    width: 300px;
                    height: 300px;
                }

                .action-btn:hover {
                    transform: translateY(-4px) scale(1.05);
                    box-shadow: 0 16px 40px rgba(22, 163, 74, 0.4) !important;
                }
            `}</style>

            <div style={styles.container}>
                {}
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

                <NgoSidebar
                    activePage="available"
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
                                <h1 style={styles.pageTitle}>Assigned Pickups</h1>
                                <p style={styles.pageSubtitle}>Manage and track food pickups assigned to your organization</p>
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
                                                            <Bell size={32} color="#2563eb" strokeWidth={2} />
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
                                                                background: n.is_read ? 'transparent' : 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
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
                            <div style={styles.userAvatar} className="ngo-avatar" onClick={() => navigate('/ngo-profile')}>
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

                    <div style={styles.content}>
                        <div style={styles.section}>
                            <div style={styles.sectionHeader}>
                                <div>
                                    <h2 style={styles.sectionTitle}>
                                        <span style={{ background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Active Assignments</span>
                                    </h2>
                                    <p style={styles.sectionSubtitle}>Select a donation to mark as picked up</p>
                                </div>
                            </div>

                            {loading ? (
                                <div style={styles.loadingState}>Loading assignments...</div>
                            ) : pickups.length > 0 ? (
                                <div style={styles.donationsGrid}>
                                    {pickups.map(donation => {
                                        const currentIndex = getStatusIndex(donation.status);
                                        const currentStatus = statuses[currentIndex];
                                        return (
                                            <div key={donation.id} className="pickup-card" style={{
                                                ...styles.donationCard,
                                                borderColor: donation.status === 'cancelled' ? '#fee2e2' : 'rgba(22, 163, 74, 0.15)',
                                                background: donation.status === 'cancelled' ? 'linear-gradient(135deg, #fffafb 0%, #fff5f5 100%)' : 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)'
                                            }}>

                                                <div style={{
                                                    position: 'absolute',
                                                    top: '-50%',
                                                    right: '-50%',
                                                    width: '100%',
                                                    height: '100%',
                                                    background: `radial-gradient(circle, ${donation.status === 'cancelled' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(22, 163, 74, 0.08)'} 0%, transparent 70%)`,
                                                    pointerEvents: 'none',
                                                    opacity: 0.5
                                                }} />

                                                <div style={styles.donationHeader}>
                                                    <div className="status-badge-main" style={{
                                                        ...styles.donationBadge,
                                                        background: donation.status === 'cancelled'
                                                            ? 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)'
                                                            : currentStatus?.gradient || 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                                                        color: donation.status === 'cancelled' ? '#b91c1c' : currentStatus?.color || '#1e40af',
                                                        border: donation.status === 'cancelled' ? '2px solid #fca5a5' : `2px solid ${encodeColor(currentStatus?.color || '#2563eb', 0.3)}`
                                                    }}>
                                                        {donation.status === 'cancelled' && <XCircle size={14} style={{ marginRight: '6px' }} />}
                                                        {donation.status !== 'cancelled' && <Activity size={14} style={{ marginRight: '6px' }} />}
                                                        {donation.status.replace(/_/g, ' ').toUpperCase()}
                                                    </div>
                                                    <MoreVertical size={18} color="#93c5fd" style={{ cursor: "pointer" }} />
                                                </div>

                                                {donation.status === 'cancelled' ? (
                                                    <div className="cancelled-card-glow" style={styles.cancelledStateHeader}>
                                                        <XCircle size={28} color="#dc2626" strokeWidth={2.5} />
                                                        <div>
                                                            <div style={styles.cancelledTitle}>Pickup Cancelled</div>
                                                            <p style={styles.cancelledText}>This collection has been cancelled.</p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div style={styles.stepperWrapper}>
                                                        {statuses.map((step, index) => {
                                                            const isCompleted = index < currentIndex;
                                                            const isActive = index === currentIndex;
                                                            const color = isCompleted || isActive ? step.color : '#e5e7eb';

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
                                                )}

                                                <div style={styles.donationFood}>
                                                    <div style={{ ...styles.foodIcon, background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)", border: "2px solid #86efac" }}>🥗</div>
                                                    <div style={{ flex: 1 }}>
                                                        <h3 style={styles.donationFoodName}>{donation.food_type}</h3>
                                                        <p style={styles.donationFoodDetail}>{donation.description}</p>
                                                    </div>
                                                </div>

                                                <div style={styles.donationMeta}>
                                                    <div style={styles.donationMetaItem}>
                                                        <Package size={16} color="#6b7280" />
                                                        <span><strong>Quantity:</strong> {donation.quantity}</span>
                                                    </div>
                                                    <div style={styles.donationMetaItem}>
                                                        <Calendar size={16} color="#6b7280" />
                                                        <span><strong>Expires:</strong> {donation.expiry_date}</span>
                                                    </div>
                                                    <div style={styles.donationMetaItem}>
                                                        <Clock size={16} color="#6b7280" />
                                                        <span><strong>Pickup:</strong> {donation.pickup_time}</span>
                                                    </div>
                                                </div>

                                                <div style={styles.donationDonor}>
                                                    <div style={styles.donorAvatar}>{donation.donor_name?.[0] || 'D'}</div>
                                                    <div>
                                                        <div style={styles.donorName}>{donation.donor_name || 'Donor'}</div>
                                                        <div style={styles.donorLocation}>📍 {donation.pickup_location}</div>
                                                    </div>
                                                </div>

                                                <div style={styles.donationActions}>
                                                    {donation.status === 'distributed' ? (
                                                        <div style={styles.successMessage}>
                                                            <CheckCircle size={20} />
                                                            <span>Mission Accomplished! Distributed successfully.</span>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <button
                                                                className="action-btn"
                                                                style={{
                                                                    ...styles.primaryBtn,
                                                                    background: `linear-gradient(135deg, ${getStatusBtnColor(donation.status)} 0%, ${encodeColor(getStatusBtnColor(donation.status), 0.8)} 100%)`,
                                                                    boxShadow: `0 6px 20px ${encodeColor(getStatusBtnColor(donation.status), 0.35)}`
                                                                }}
                                                                onClick={() => handleUpdateStatus(donation.id, donation.status)}
                                                            >
                                                                {getStatusIcon(donation.status)}
                                                                <span>{getStatusButtonText(donation.status)}</span>
                                                            </button>

                                                            {['assigned_to_ngo', 'accepted_by_ngo', 'ngo_on_the_way'].includes(donation.status) && (
                                                                <button
                                                                    style={styles.cancelBtn}
                                                                    onClick={() => handleUpdateStatus(donation.id, 'cancelled')}
                                                                >
                                                                    Cancel
                                                                </button>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="empty-state" style={styles.emptyState}>
                                    <div className="empty-icon" style={styles.emptyIcon}>
                                        <Package size={48} color="#2563eb" strokeWidth={1.5} />
                                    </div>
                                    <h3 style={styles.emptyTitle}>No Pickups Assigned</h3>
                                    <p style={styles.emptyText}>New assignments from admin will appear here</p>
                                </div>
                            )}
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
        height: "100vh",
        position: "relative"
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "28px 40px",
        background: "linear-gradient(135deg, #ffffff 0%, #f0fdf4 50%, #dcfce7 100%)",
        borderBottom: "1px solid #86efac",
        boxShadow: "0 4px 20px rgba(22, 163, 74, 0.08)",
        flexShrink: 0,
        zIndex: 10,
        position: "relative"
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
        color: "#15803d",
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
        color: "#15803d",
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
        position: "relative",
        zIndex: 1
    },
    section: {
        marginBottom: "32px"
    },
    sectionHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "20px",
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
    donationsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
        gap: "24px"
    },
    donationCard: {
        background: "#ffffff",
        padding: "36px",
        borderRadius: "28px",
        boxShadow: "0 8px 24px rgba(22, 163, 74, 0.1)",
        border: "2px solid #f3f4f6",
        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        position: "relative",
        overflow: "hidden"
    },
    donationHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "48px",
        position: "relative",
        zIndex: 2
    },
    donationBadge: {
        display: "flex",
        alignItems: "center",
        padding: "10px 20px",
        borderRadius: "14px",
        fontSize: "12px",
        fontWeight: "800",
        letterSpacing: "0.5px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
    },
    donationFood: {
        display: "flex",
        alignItems: "center",
        gap: "20px",
        marginBottom: "32px",
        position: "relative",
        zIndex: 2
    },
    foodIcon: {
        width: "68px",
        height: "68px",
        borderRadius: "18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "32px",
        flexShrink: 0,
        boxShadow: "0 4px 12px rgba(13, 148, 136, 0.1)"
    },
    donationFoodName: {
        fontSize: "22px",
        fontWeight: "800",
        color: "#111827",
        margin: "0 0 8px 0",
        letterSpacing: "-0.5px"
    },
    donationFoodDetail: {
        fontSize: "14px",
        color: "#6b7280",
        margin: 0,
        lineHeight: "1.6",
        fontWeight: "500"
    },
    donationMeta: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        marginBottom: "24px",
        padding: "24px",
        background: "linear-gradient(135deg, #f9fafb 0%, #ffffff 100%)",
        borderRadius: "16px",
        border: "1px solid #f3f4f6",
        position: "relative",
        zIndex: 2
    },
    donationMetaItem: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        fontSize: "14px",
        color: "#6b7280",
        fontWeight: "600"
    },
    donationDonor: {
        display: "flex",
        alignItems: "center",
        gap: "16px",
        marginBottom: "24px",
        padding: "20px",
        background: "linear-gradient(135deg, #f9fafb 0%, #ffffff 100%)",
        borderRadius: "16px",
        border: "1px solid #f3f4f6",
        position: "relative",
        zIndex: 2
    },
    donorAvatar: {
        width: "48px",
        height: "48px",
        borderRadius: "14px",
        background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "18px",
        fontWeight: "800",
        boxShadow: "0 4px 12px rgba(22, 163, 74, 0.2)"
    },
    donorName: {
        fontSize: "15px",
        fontWeight: "700",
        color: "#111827",
        marginBottom: "4px"
    },
    donorLocation: {
        fontSize: "13px",
        color: "#6b7280",
        fontWeight: "500"
    },
    donationActions: {
        display: "flex",
        gap: "12px",
        position: "relative",
        zIndex: 2
    },
    primaryBtn: {
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        padding: "16px",
        color: "#fff",
        border: "none",
        borderRadius: "14px",
        fontSize: "15px",
        fontWeight: "700",
        cursor: "pointer",
        transition: "all 0.3s ease",
        letterSpacing: "0.3px"
    },
    cancelBtn: {
        flex: 0.4,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        background: "#fff",
        color: "#ef4444",
        border: "2px solid #fee2e2",
        borderRadius: "14px",
        fontSize: "15px",
        fontWeight: "700",
        cursor: "pointer",
        transition: "all 0.3s ease"
    },
    emptyState: {
        textAlign: "center",
        padding: "80px 40px",
        background: "linear-gradient(135deg, #ffffff 0%, #f0fdfa 100%)",
        borderRadius: "28px",
        border: "2px solid rgba(13, 148, 136, 0.15)",
        boxShadow: "0 12px 32px rgba(13, 148, 136, 0.12)",
        maxWidth: "600px",
        margin: "0 auto"
    },
    emptyIcon: {
        width: "100px",
        height: "100px",
        background: "linear-gradient(135deg, #ccfbf1 0%, #99f6e4 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 24px",
        border: "3px solid #5eead4",
        boxShadow: "0 8px 24px rgba(13, 148, 136, 0.15)"
    },
    emptyTitle: {
        fontSize: "20px",
        fontWeight: "800",
        color: "#111827",
        marginBottom: "12px",
        letterSpacing: "-0.5px"
    },
    emptyText: {
        fontSize: "14px",
        color: "#115e59",
        margin: 0,
        lineHeight: "1.6",
        fontWeight: "500"
    },
    loadingState: {
        textAlign: "center",
        padding: "60px",
        color: "#6b7280",
        fontSize: "16px",
        fontWeight: "600"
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
    },
    successMessage: {
        width: '100%',
        padding: '16px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        color: '#16a34a',
        borderRadius: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        fontWeight: '800',
        fontSize: '15px',
        border: '2px solid #86efac',
        letterSpacing: '0.3px'
    },
    notificationDropdown: {
        position: 'absolute',
        top: '100%',
        right: 0,
        marginTop: '12px',
        width: '340px',
        background: '#fff',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(13, 148, 136, 0.15)',
        border: '2px solid rgba(13, 148, 136, 0.12)',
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
        borderBottom: '1px solid #ccfbf1'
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
    }
};

export default AssignedPickupsPage;