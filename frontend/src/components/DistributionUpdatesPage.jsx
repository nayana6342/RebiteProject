import React, { useState, useEffect, useContext, useRef } from 'react';
import { Package, Calendar, Clock, MapPin, User, Search, Filter, Truck, Bell, Menu, CheckCircle, ChevronDown, ArrowRight, Heart, TrendingUp, Sparkles, CheckCircle2, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import NgoSidebar from './NgoSidebar';
import UserContext from '../contexts/UserContext';

const DistributionUpdatesPage = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(UserContext);
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchDonations();
        fetchNotifications();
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

    const fetchDonations = async () => {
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

                const relevant = data.filter(d =>
                    d.assigned_ngo === user?.id &&
                    (d.status === 'collected' || d.status === 'distributed')
                );
                setDonations(relevant);
            }
        } catch (err) {
            console.error("Error fetching donations:", err);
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

    const handleMarkDistributed = async (id) => {
        if (!window.confirm("Confirm distribution of this donation?")) return;

        try {
            const response = await fetch(`http://127.0.0.1:8000/api/ngo/donations/${id}/update-status/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: 'distributed' })
            });
            if (response.ok) {
                fetchDonations();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const pendingDistributions = donations.filter(d => d.status === 'collected');
    const completedDistributions = donations.filter(d => d.status === 'distributed');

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

                @keyframes float {
                    0%, 100% {
                        transform: translateY(0px);
                    }
                    50% {
                        transform: translateY(-10px);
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

                @keyframes glow {
                    0%, 100% {
                        opacity: 0.5;
                    }
                    50% {
                        opacity: 1;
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

                @keyframes shimmer {
                    0% {
                        background-position: -1000px 0;
                    }
                    100% {
                        background-position: 1000px 0;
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

                .floating-shape {
                    animation: float 6s ease-in-out infinite;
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

                .icon-btn:hover {
                    transform: scale(1.15) rotate(-5deg);
                    box-shadow: 0 10px 28px rgba(22, 163, 74, 0.2) !important;
                }

                .ngo-avatar {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .ngo-avatar:hover {
                    transform: scale(1.2) rotate(-10deg);
                    box-shadow: 0 16px 40px rgba(22, 163, 74, 0.5) !important;
                }

                .distribution-card {
                    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                    opacity: 0;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                    overflow: hidden;
                }

                .distribution-card:nth-child(1) { animation-delay: 0.1s; }
                .distribution-card:nth-child(2) { animation-delay: 0.2s; }
                .distribution-card:nth-child(3) { animation-delay: 0.3s; }
                .distribution-card:nth-child(4) { animation-delay: 0.4s; }
                .distribution-card:nth-child(5) { animation-delay: 0.5s; }
                .distribution-card:nth-child(6) { animation-delay: 0.6s; }

                .distribution-card::before {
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

                .distribution-card:hover::before {
                    animation: shine 0.8s ease-in-out;
                }

                .distribution-card:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 20px 48px rgba(22, 163, 74, 0.2) !important;
                }

                .distribute-btn {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                    overflow: hidden;
                }

                .distribute-btn::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
                    transition: left 0.5s ease;
                }

                .distribute-btn:hover::before {
                    left: 100%;
                }

                .distribute-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 12px 32px rgba(22, 163, 74, 0.4) !important;
                }

                .table-row {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    animation: slideInRight 0.5s ease-out;
                }

                .table-row:hover {
                    background: linear-gradient(90deg, #f0fdf4 0%, #dcfce7 100%) !important;
                    box-shadow: 0 4px 12px rgba(22, 163, 74, 0.08);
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

                .glow-effect {
                    animation: glow 2s ease-in-out infinite;
                }

                .pulse-animation {
                    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }

                .icon-btn:hover {
                    transform: scale(1.15) rotate(-5deg);
                    box-shadow: 0 10px 28px rgba(22, 163, 74, 0.2) !important;
                }

                .ngo-avatar:hover {
                    transform: scale(1.2) rotate(-10deg);
                    box-shadow: 0 16px 40px rgba(22, 163, 74, 0.5) !important;
                    animation: bounce 0.6s ease-in-out;
                }

                .section-header-animated {
                    animation: fadeInUp 0.6s ease-out;
                }

                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }

                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>

            <div style={styles.container}>
                <NgoSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activePage="distribution" />

                <div style={styles.main}>
                    {}
                    <div style={styles.header}>
                        <div style={styles.headerLeft}>
                            <button style={styles.menuBtn} onClick={() => setSidebarOpen(true)} className="menu-btn">
                                <Menu size={24} />
                            </button>
                            <div>
                                <h1 style={styles.pageTitle}>Distribution Updates</h1>
                                <p style={styles.pageSubtitle}>Manage and track food distribution to beneficiaries</p>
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

                        <div style={{ position: 'relative', zIndex: 1 }}>

                            <div style={styles.sectionHeader} className="section-header-animated">
                                <div style={styles.sectionIconContainer}>
                                    <Truck size={24} color="#16a34a" strokeWidth={2.5} />
                                </div>
                                <h2 style={styles.sectionTitle}>Ready for Distribution</h2>
                                <span style={styles.sectionBadge}>
                                    <Activity size={14} />
                                    {pendingDistributions.length} Items
                                </span>
                            </div>

                            {loading ? (
                                <div style={styles.loadingState}>
                                    <div style={styles.loadingIcon}>
                                        <Activity size={48} color="#16a34a" strokeWidth={1.5} className="pulse-animation" />
                                    </div>
                                    <div style={styles.loadingText}>Loading updates...</div>
                                </div>
                            ) : pendingDistributions.length === 0 ? (
                                <div style={styles.emptyStateCard}>
                                    <div style={styles.emptyIcon}>
                                        <CheckCircle size={48} color="#16a34a" strokeWidth={2} />
                                    </div>
                                    <h3 style={styles.emptyTitle}>All Caught Up!</h3>
                                    <p style={styles.emptyText}>No collected items pending distribution.</p>
                                </div>
                            ) : (
                                <div style={styles.grid}>
                                    {pendingDistributions.map(d => (
                                        <div key={d.id} style={styles.card} className="distribution-card">
                                            <div style={styles.cardGlow} />
                                            <div style={styles.cardHeader}>
                                                <div style={styles.foodIconWrapper}>
                                                    <div style={styles.foodIcon}>🍱</div>
                                                </div>
                                                <div style={styles.statusBadge}>
                                                    <Sparkles size={14} />
                                                    Ready
                                                </div>
                                            </div>
                                            <div style={styles.cardBody}>
                                                <div style={styles.foodInfo}>
                                                    <h3 style={styles.foodTitle}>{d.food_type}</h3>
                                                    <span style={styles.foodQty}>{d.quantity}</span>
                                                </div>
                                                <div style={styles.divider} />
                                                <div style={styles.infoRow}>
                                                    <div style={styles.infoIconContainer}>
                                                        <User size={16} color="#16a34a" />
                                                    </div>
                                                    <div style={styles.infoContent}>
                                                        <div style={styles.infoLabel}>Donor</div>
                                                        <div style={styles.infoValue}>{d.donor_name || 'Guest Donor'}</div>
                                                    </div>
                                                </div>
                                                <div style={styles.infoRow}>
                                                    <div style={styles.infoIconContainer}>
                                                        <MapPin size={16} color="#16a34a" />
                                                    </div>
                                                    <div style={styles.infoContent}>
                                                        <div style={styles.infoLabel}>Pickup Location</div>
                                                        <div style={styles.infoValue}>{d.pickup_location}</div>
                                                    </div>
                                                </div>
                                                <div style={styles.infoRow}>
                                                    <div style={styles.infoIconContainer}>
                                                        <Clock size={16} color="#16a34a" />
                                                    </div>
                                                    <div style={styles.infoContent}>
                                                        <div style={styles.infoLabel}>Collected On</div>
                                                        <div style={styles.infoValue}>{new Date(d.updated_at).toLocaleDateString()}</div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={styles.cardFooter}>
                                                <button
                                                    style={styles.distributeBtn}
                                                    className="distribute-btn"
                                                    onClick={() => handleMarkDistributed(d.id)}
                                                >
                                                    <Heart size={18} strokeWidth={2.5} />
                                                    <span>Mark as Distributed</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div style={{ ...styles.sectionHeader, marginTop: '48px' }} className="section-header-animated">
                                <div style={styles.sectionIconContainer}>
                                    <TrendingUp size={24} color="#db2777" strokeWidth={2.5} />
                                </div>
                                <h2 style={styles.sectionTitle}>Recent Distributions</h2>
                                <span style={{ ...styles.sectionBadge, background: '#fce7f3', color: '#be185d' }}>
                                    <CheckCircle size={14} />
                                    {completedDistributions.length} Completed
                                </span>
                            </div>

                            {completedDistributions.length > 0 ? (
                                <div style={styles.tableCard}>
                                    <table style={styles.table}>
                                        <thead>
                                            <tr>
                                                <th style={styles.th}>Date</th>
                                                <th style={styles.th}>Details</th>
                                                <th style={styles.th}>Beneficiaries</th>
                                                <th style={styles.th}>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {completedDistributions.slice(0, 5).map(d => (
                                                <tr key={d.id} style={styles.tr} className="table-row">
                                                    <td style={styles.td}>
                                                        <div style={styles.dateCell}>
                                                            <Calendar size={16} color="#16a34a" />
                                                            <span>{new Date(d.updated_at).toLocaleDateString()}</span>
                                                        </div>
                                                    </td>
                                                    <td style={styles.td}>
                                                        <div style={styles.tableFoodCell}>
                                                            <div style={styles.tableFoodIcon}>🍱</div>
                                                            <div>
                                                                <div style={styles.tableFoodName}>{d.food_type}</div>
                                                                <div style={styles.tableFoodQty}>{d.quantity}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={styles.td}>
                                                        <div style={styles.beneficiaryCell}>
                                                            <div style={styles.beneficiaryIcon}>
                                                                <User size={14} color="#fff" />
                                                            </div>
                                                            <span>{d.ngo_name || 'Community Center'}</span>
                                                        </div>
                                                    </td>
                                                    <td style={styles.td}>
                                                        <span style={styles.distributedBadge}>
                                                            <TrendingUp size={14} />
                                                            DISTRIBUTED
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div style={styles.emptyStateCard}>
                                    <div style={styles.emptyIcon}>
                                        <Package size={48} color="#16a34a" strokeWidth={2} />
                                    </div>
                                    <h3 style={styles.emptyTitle}>No Distribution History</h3>
                                    <p style={styles.emptyText}>Completed distributions will appear here</p>
                                </div>
                            )}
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

    // Section Headers
    sectionHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '24px'
    },
    sectionIconContainer: {
        width: '48px',
        height: '48px',
        borderRadius: '14px',
        background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
        border: '2px solid #86efac',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(22, 163, 74, 0.1)'
    },
    sectionTitle: {
        fontSize: '22px',
        fontWeight: '800',
        background: 'linear-gradient(135deg, #15803d 0%, #16a34a 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        margin: 0,
        letterSpacing: '-0.5px'
    },
    sectionBadge: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        background: '#f0fdf4',
        color: '#15803d',
        padding: '8px 16px',
        borderRadius: '12px',
        fontSize: '13px',
        fontWeight: '700',
        border: '2px solid #86efac',
        letterSpacing: '0.3px'
    },

    // Grid System
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
    },
    card: {
        background: '#ffffff',
        borderRadius: '24px',
        border: '1px solid rgba(22, 163, 74, 0.12)',
        padding: '28px',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.1)',
        position: 'relative',
        overflow: 'hidden'
    },
    cardGlow: {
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
    cardHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '20px'
    },
    foodIconWrapper: {
        width: '72px',
        height: '72px',
        borderRadius: '18px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        border: '2px solid #86efac',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 20px rgba(22, 163, 74, 0.15)'
    },
    foodIcon: {
        fontSize: '32px'
    },
    statusBadge: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
        color: '#047857',
        padding: '8px 16px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '700',
        border: '2px solid #a7f3d0',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    cardBody: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        marginBottom: '24px'
    },
    foodInfo: {
        marginBottom: '8px'
    },
    foodTitle: {
        fontSize: '20px',
        fontWeight: '800',
        color: '#111827',
        margin: '0 0 6px 0',
        letterSpacing: '-0.3px'
    },
    foodQty: {
        fontSize: '14px',
        color: '#6b7280',
        fontWeight: '600'
    },
    divider: {
        height: '1px',
        background: 'linear-gradient(90deg, transparent, #e5e7eb, transparent)',
        margin: '4px 0'
    },
    infoRow: {
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px'
    },
    infoIconContainer: {
        width: '36px',
        height: '36px',
        borderRadius: '10px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        border: '1px solid #86efac'
    },
    infoContent: {
        flex: 1
    },
    infoLabel: {
        fontSize: '11px',
        color: '#9ca3af',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        marginBottom: '4px'
    },
    infoValue: {
        fontSize: '14px',
        color: '#111827',
        fontWeight: '600',
        lineHeight: '1.4'
    },
    cardFooter: {
        marginTop: 'auto'
    },
    distributeBtn: {
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        padding: '14px',
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
        color: '#fff',
        border: 'none',
        borderRadius: '14px',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.3)',
        letterSpacing: '0.3px'
    },

    // Table
    tableCard: {
        background: '#fff',
        borderRadius: '24px',
        border: '1px solid rgba(22, 163, 74, 0.12)',
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.1)'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse'
    },
    th: {
        textAlign: 'left',
        padding: '18px 24px',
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
        padding: '18px 24px',
        verticalAlign: 'middle',
        fontSize: '14px',
        color: '#374151'
    },
    dateCell: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '14px',
        color: '#111827',
        fontWeight: '600'
    },
    tableFoodCell: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    tableFoodIcon: {
        width: '44px',
        height: '44px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        border: '2px solid #86efac',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        flexShrink: 0
    },
    tableFoodName: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#111827'
    },
    tableFoodQty: {
        fontSize: '13px',
        color: '#6b7280',
        marginTop: '2px',
        fontWeight: '500'
    },
    beneficiaryCell: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '14px',
        color: '#374151',
        fontWeight: '600'
    },
    beneficiaryIcon: {
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 2px 8px rgba(22, 163, 74, 0.2)'
    },
    distributedBadge: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        background: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)',
        color: '#be185d',
        padding: '8px 16px',
        borderRadius: '12px',
        fontSize: '11px',
        fontWeight: '700',
        border: '2px solid #fbcfe8',
        letterSpacing: '0.5px'
    },

    // Empty States
    emptyStateCard: {
        padding: '60px 40px',
        textAlign: 'center',
        background: '#ffffff',
        borderRadius: '24px',
        border: '1px solid rgba(22, 163, 74, 0.12)',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.1)',
        marginBottom: '32px'
    },
    emptyIcon: {
        width: '100px',
        height: '100px',
        background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 20px',
        border: '3px solid #86efac',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.15)'
    },
    emptyTitle: {
        fontSize: '20px',
        fontWeight: '800',
        color: '#111827',
        margin: '0 0 10px 0',
        letterSpacing: '-0.3px'
    },
    emptyText: {
        fontSize: '15px',
        color: '#15803d',
        margin: 0,
        fontWeight: '500'
    },
    loadingState: {
        padding: '60px 40px',
        textAlign: 'center',
        background: '#ffffff',
        borderRadius: '24px',
        border: '1px solid rgba(22, 163, 74, 0.12)',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.1)',
        marginBottom: '32px'
    },
    loadingIcon: {
        width: '100px',
        height: '100px',
        background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 20px',
        border: '3px solid #86efac',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.15)'
    },
    loadingText: {
        fontSize: '16px',
        color: '#6b7280',
        fontWeight: '600'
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
        borderBottom: '1px solid #dbeafe',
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

export default DistributionUpdatesPage;