import React, { useState, useEffect, useContext } from "react";
import { Bell, Menu, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import UserContext from "../contexts/UserContext";

const AdminHeader = ({ title, subtitle, onMenuClick, extraHeaderContent }) => {
    const navigate = useNavigate();
    const { user } = useContext(UserContext);
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    const fetchNotifications = async () => {
        const token = localStorage.getItem('authToken');
        if (!token) return;

        try {
            const response = await fetch('http://127.0.0.1:8000/api/notifications/', {
                headers: { 'Authorization': `Token ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setNotifications(data);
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
            const response = await fetch(`http://127.0.0.1:8000/api/notifications/mark-all-read/`, {
                method: 'POST',
                headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
            });
            if (response.ok) {
                setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const notificationStyles = `
        @keyframes fadeInScale {
            from { opacity: 0; transform: scale(0.95) translateY(-10px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.05); opacity: 0.8; }
        }
        @keyframes glow {
            0%, 100% { box-shadow: 0 0 5px rgba(0, 213, 99, 0.2); }
            50% { box-shadow: 0 0 15px rgba(0, 213, 99, 0.6); }
        }
        .pulse-animation {
            animation: pulse 2s infinite ease-in-out;
        }
        .glow-effect {
            animation: glow 1.5s infinite ease-in-out;
        }
        .notification-dropdown-animated {
            animation: fadeInScale 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .notification-item {
            position: relative;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .notification-item::after {
            content: '→';
            position: absolute;
            right: 18px;
            top: 50%;
            transform: translateY(-50%) translateX(-10px);
            opacity: 0;
            color: #00D563;
            font-weight: bold;
            font-size: 18px;
            transition: all 0.3s ease;
        }
        .notification-item:hover::after {
            opacity: 1;
            transform: translateY(-50%) translateX(0);
        }
        .notification-item:hover {
            padding-right: 48px !important;
            background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%) !important;
            transform: translateX(4px);
        }
    `;

    const unreadCount = notifications.filter(n => !n.is_read).length;

    return (
        <div style={styles.header}>
            <style>{notificationStyles}</style>
            <div style={styles.headerLeft}>
                <button
                    style={styles.menuBtn}
                    onClick={onMenuClick}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)";
                        e.currentTarget.style.color = "#00D563";
                        e.currentTarget.style.transform = "scale(1.1) rotate(-8deg)";
                        e.currentTarget.style.boxShadow = "0 10px 28px rgba(0, 213, 99, 0.2)";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = "#ffffff";
                        e.currentTarget.style.color = "#00D563";
                        e.currentTarget.style.transform = "scale(1) rotate(0deg)";
                        e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)";
                    }}
                >
                    <Menu size={24} strokeWidth={2.5} />
                </button>
                <div>
                    <h1 style={styles.pageTitle}>{title}</h1>
                    <p style={styles.pageSubtitle}>{subtitle}</p>
                </div>
            </div>
            <div style={styles.headerRight}>
                {extraHeaderContent}

                <div style={{ position: 'relative' }}>
                    <button
                        style={styles.iconBtn}
                        onClick={() => setShowNotifications(!showNotifications)}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#f9fafb";
                            e.currentTarget.style.transform = "scale(1.15) rotate(-5deg)";
                            e.currentTarget.style.boxShadow = "0 10px 28px rgba(0, 213, 99, 0.2)";
                            e.currentTarget.style.color = "#00D563";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = "#ffffff";
                            e.currentTarget.style.transform = "scale(1)";
                            e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)";
                            e.currentTarget.style.color = "#6b7280";
                        }}
                    >
                        <Bell size={20} strokeWidth={2.5} />
                        {unreadCount > 0 && (
                            <span style={styles.notificationBadge} className="pulse-animation">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotifications && (
                        <>
                            <div
                                style={styles.notificationOverlay}
                                onClick={() => setShowNotifications(false)}
                            />
                            <div style={styles.notificationDropdown} className="notification-dropdown-animated">
                                <div style={styles.dropdownHeader}>
                                    <div>
                                        <h3 style={styles.dropdownTitle}>Notifications</h3>
                                        {unreadCount > 0 && (
                                            <p style={styles.dropdownSubtitle}>
                                                {unreadCount} unread message{unreadCount > 1 ? 's' : ''}
                                            </p>
                                        )}
                                    </div>
                                    {unreadCount > 0 && (
                                        <button
                                            onClick={markAllAsRead}
                                            style={styles.clearAllBtn}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.transform = "scale(1.05)";
                                                e.currentTarget.style.boxShadow = "0 6px 20px rgba(0, 213, 99, 0.4)";
                                                e.currentTarget.style.background = "linear-gradient(135deg, #059669 0%, #00D563 100%)";
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.transform = "scale(1)";
                                                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 213, 99, 0.2)";
                                                e.currentTarget.style.background = "linear-gradient(135deg, #00D563 0%, #059669 100%)";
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
                                            <div style={styles.emptyIcon}>
                                                <Bell size={32} color="#00D563" strokeWidth={2} />
                                            </div>
                                            <p style={styles.emptyText}>No notifications yet</p>
                                            <p style={styles.emptySubtext}>You're all caught up!</p>
                                        </div>
                                    ) : (
                                        notifications.map((n, idx) => (
                                            <div
                                                key={n.id}
                                                className="notification-item"
                                                style={{
                                                    ...styles.notificationItem,
                                                    backgroundColor: n.is_read ? 'transparent' : '#f0fdf4',
                                                    borderBottom: idx === notifications.length - 1 ? 'none' : '1px solid #f3f4f6'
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

                <div
                    style={styles.adminAvatarSmall}
                    onClick={() => navigate('/admin/profile')}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.1) rotate(5deg)";
                        e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,213,99,0.4)";
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1) rotate(0deg)";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,213,99,0.2)";
                    }}
                >
                    {user?.profile_picture ? (
                        <img
                            src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`}
                            alt="Profile"
                            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                        />
                    ) : (
                        user?.first_name ? user.first_name[0].toUpperCase() : 'A'
                    )}
                </div>
            </div>
        </div>
    );
};

const styles = {
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "32px 40px",
        background: "transparent",
        position: "sticky",
        top: 0,
        zIndex: 50,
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
        border: "1px solid #e5e7eb",
        background: "#ffffff",
        color: "#00D563",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
    },
    pageTitle: {
        fontSize: "32px",
        fontWeight: "900",
        background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        margin: "0 0 6px 0",
        letterSpacing: "-1px"
    },
    pageSubtitle: {
        fontSize: "15px",
        color: "#6b7280",
        margin: 0,
        fontWeight: "400"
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
        border: "1px solid #e5e7eb",
        background: "#ffffff",
        color: "#6b7280",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
    },
    notificationBadge: {
        position: "absolute",
        top: "-8px",
        right: "-8px",
        minWidth: "22px",
        height: "22px",
        borderRadius: "11px",
        background: "linear-gradient(135deg, #00D563 0%, #00b050 100%)",
        color: "white",
        fontSize: "10px",
        fontWeight: "800",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 6px",
        border: "3px solid #fff",
        boxShadow: "0 6px 16px rgba(0, 213, 99, 0.5)"
    },
    adminAvatarSmall: {
        width: "48px",
        height: "48px",
        background: "linear-gradient(135deg, #00D563 0%, #00b050 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "15px",
        fontWeight: "800",
        color: "#fff",
        boxShadow: "0 8px 24px rgba(0, 213, 99, 0.4)",
        cursor: "pointer",
        border: "2px solid rgba(255,255,255,0.3)",
        overflow: "hidden",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
    },
    notificationOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'transparent',
        zIndex: 999
    },
    notificationDropdown: {
        position: 'absolute',
        top: '100%',
        right: 0,
        marginTop: '12px',
        width: '320px',
        background: '#fff',
        borderRadius: "20px",
        boxShadow: '0 20px 60px rgba(0, 213, 99, 0.15)',
        border: '1px solid rgba(0, 213, 99, 0.12)',
        zIndex: 1000,
        overflow: 'hidden',
        maxHeight: '480px',
        display: 'flex',
        flexDirection: 'column'
    },
    dropdownHeader: {
        padding: '20px',
        borderBottom: '2px solid #ecfdf5',
        background: 'linear-gradient(135deg, #f0fdf4, #ffffff)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0
    },
    dropdownTitle: {
        margin: '0 0 2px 0',
        fontSize: '16px',
        fontWeight: '800',
        background: 'linear-gradient(135deg, #059669 0%, #00D563 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        letterSpacing: '-0.3px'
    },
    dropdownSubtitle: {
        margin: 0,
        fontSize: '12px',
        color: '#065f46',
        fontWeight: '600',
        opacity: 0.8
    },
    clearAllBtn: {
        background: 'linear-gradient(135deg, #00D563 0%, #059669 100%)',
        border: 'none',
        color: '#fff',
        fontSize: '11px',
        fontWeight: '700',
        cursor: 'pointer',
        padding: '6px 12px',
        borderRadius: '8px',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        boxShadow: '0 4px 12px rgba(0, 213, 99, 0.2)'
    },
    notificationList: {
        overflowY: 'auto',
        flex: 1
    },
    notificationItem: {
        padding: '16px 20px',
        display: 'flex',
        gap: '14px',
        cursor: 'pointer'
    },
    notificationDot: {
        marginTop: '4px',
        flexShrink: 0
    },
    activeDot: {
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        background: '#00D563',
        boxShadow: '0 0 0 3px rgba(0, 213, 99, 0.2)'
    },
    notificationText: {
        flex: 1
    },
    notificationMsg: {
        margin: '0 0 4px 0',
        fontSize: '14px',
        color: '#374151',
        lineHeight: '1.4'
    },
    notificationTime: {
        fontSize: '12px',
        color: '#9ca3af'
    },
    emptyNotifications: {
        padding: '32px',
        textAlign: 'center',
        color: '#6b7280',
        fontSize: '14px'
    },
    emptyIcon: {
        width: '64px',
        height: '64px',
        borderRadius: '20px',
        background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 16px',
        boxShadow: '0 8px 24px rgba(0, 213, 99, 0.15)',
        border: '2px solid #d1fae5'
    },
    emptyText: {
        fontSize: '15px',
        fontWeight: '600',
        color: '#111827',
        margin: '0 0 4px 0'
    },
    emptySubtext: {
        fontSize: '13px',
        color: '#6b7280',
        margin: 0
    }
};

export default AdminHeader;