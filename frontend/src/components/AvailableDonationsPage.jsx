import React, { useState, useEffect, useContext, useRef } from "react";
import { Link2, MapPin, Calendar, Search, Filter, AlertCircle, CheckCircle, Clock, Bell, Menu, CheckCircle2 } from "lucide-react";
import NgoSidebar from "./NgoSidebar";
import UserContext from '../contexts/UserContext';
import { useNavigate } from "react-router-dom";

function AvailableDonationsPage() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [requesting, setRequesting] = useState(null);
    const { user } = useContext(UserContext);
    const navigate = useNavigate();
    const dropdownRef = useRef(null);
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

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
        } catch (err) { console.error(err); }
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
        } catch (err) { console.error(err); }
    };
    useEffect(() => {
        fetchDonations();
    }, []);

    const fetchDonations = async () => {
        try {
            const response = await fetch('http://127.0.0.1:8000/api/donations/all/', {
                headers: { 'Authorization': `Token ${localStorage.getItem('authToken')}` }
            });
            if (response.ok) {
                const data = await response.json();

                const verified = data.filter(d => d.status === 'verified');
                setDonations(verified);
            } else {
                setError("Failed to fetch donations");
            }
        } catch (err) {
            setError("Error connecting to server");
        } finally {
            setLoading(false);
        }
    };

    const handleRequestPickup = async (donationId) => {
        setRequesting(donationId);
        try {
            const response = await fetch(`http://127.0.0.1:8000/api/ngo/request-donation/${donationId}/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {

                fetchDonations();
            } else {
                alert("Failed to request pickup");
            }
        } catch (error) {
            console.error(error);
            alert("Error requesting pickup");
        } finally {
            setRequesting(null);
        }
    };

    const hasRequested = (donation) => {
        if (!donation.requests || !user) return false;
        return donation.requests.some(req => req.ngo === user.id);
    };

    const filteredDonations = donations.filter(d =>
        d.food_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.pickup_location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div style={styles.container}>
            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes scaleIn {
                    from { transform: scale(0.95); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                @keyframes bounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-5px); }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.05); opacity: 0.9; }
                }

                .donation-card {
                    animation: fadeInUp 0.5s ease-out forwards;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }
                .donation-card:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 20px 40px rgba(22, 163, 74, 0.15);
                    border-color: #86efac;
                }
                .donation-card:hover .action-btn {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3);
                }
                .search-focus:focus-within {
                    box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.15);
                    border-color: #16a34a;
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
                    cursor: pointer;
                }
                .ngo-avatar:hover {
                    transform: scale(1.2) rotate(-10deg);
                    box-shadow: 0 16px 40px rgba(22, 163, 74, 0.4) !important;
                    animation: bounce 0.6s ease-in-out;
                }

                .notification-badge-pulse {
                    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }
            `}</style>

            <NgoSidebar
                activePage="browse"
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
                            <h1 style={styles.pageTitle}>Available Donations</h1>
                            <p style={styles.pageSubtitle}>Find available food donations and request pickup</p>
                        </div>
                    </div>
                    <div style={styles.headerRight}>
                        <div style={{ position: 'relative' }} ref={dropdownRef}>
                            <button
                                style={styles.iconBtn}
                                className="icon-btn"
                                onClick={() => setShowNotifications(!showNotifications)}
                            >
                                <Bell size={24} />
                                {notifications.filter(n => !n.is_read).length > 0 && (
                                    <span style={styles.notificationBadge} className="notification-badge-pulse">
                                        {notifications.filter(n => !n.is_read).length}
                                    </span>
                                )}
                            </button>

                            {showNotifications && (
                                <div style={styles.notificationDropdown}>
                                    <div style={styles.dropdownHeader}>
                                        <div>
                                            <h3 style={styles.dropdownTitle}>Notifications</h3>
                                            {notifications.filter(n => !n.is_read).length > 0 && (
                                                <p style={styles.dropdownSubtitle}>
                                                    {notifications.filter(n => !n.is_read).length} unread
                                                </p>
                                            )}
                                        </div>
                                        {notifications.filter(n => !n.is_read).length > 0 && (
                                            <button onClick={markAllAsRead} style={styles.markAllReadBtn}>
                                                <CheckCircle2 size={14} /> Mark all read
                                            </button>
                                        )}
                                    </div>
                                    <div style={styles.notificationList}>
                                        {notifications.length === 0 ? (
                                            <div style={styles.emptyNotifications}>
                                                <Bell size={24} color="#9ca3af" />
                                                <p style={{ marginTop: 8, color: '#6b7280' }}>No notifications</p>
                                            </div>
                                        ) : (
                                            notifications.slice(0, 10).map(n => (
                                                <div
                                                    key={n.id}
                                                    style={{
                                                        ...styles.notificationItem,
                                                        background: n.is_read ? 'transparent' : '#f0fdf4'
                                                    }}
                                                    onClick={() => !n.is_read && markAsRead(n.id)}
                                                >
                                                    <div style={{ ...styles.notificationDot, background: n.is_read ? '#e5e7eb' : '#16a34a' }} />
                                                    <div style={{ flex: 1 }}>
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
                            )}
                        </div>

                        <div style={styles.userAvatar} className="ngo-avatar" onClick={() => navigate('/ngo-profile')}>
                            {user && user.profile_picture ? (
                                <img
                                    src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`}
                                    alt={user.name}
                                    style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                />
                            ) : (
                                (user && user.first_name) ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : (user && user.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'N')
                            )}
                        </div>
                    </div>
                </div>

                <div style={styles.content}>
                    {}
                    <div style={styles.controlsContainer}>
                        <div style={styles.searchContainer} className="search-focus">
                            <Search size={20} style={styles.searchIcon} />
                            <input
                                type="text"
                                placeholder="Search by food type or location..."
                                style={styles.searchInput}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div style={styles.filterBadge}>
                            <Filter size={16} />
                            <span>{filteredDonations.length} items found</span>
                        </div>
                    </div>

                    {loading ? (
                        <div style={styles.loadingState}>
                            <div style={styles.loadingSpinner}></div>
                            Loading available donations...
                        </div>
                    ) : error ? (
                        <div style={styles.errorState}>
                            <AlertCircle size={48} color="#ef4444" />
                            <p>{error}</p>
                        </div>
                    ) : filteredDonations.length === 0 ? (
                        <div style={styles.emptyState}>
                            <div style={styles.emptyIcon}>
                                <Search size={48} color="#16a34a" strokeWidth={1.5} />
                            </div>
                            <h3 style={styles.emptyTitle}>No Donations Found</h3>
                            <p style={styles.emptyText}>Try adjusting your search or check back later.</p>
                        </div>
                    ) : (
                        <div style={styles.grid}>
                            {filteredDonations.map((donation, index) => {
                                const requested = hasRequested(donation);
                                return (
                                    <div
                                        key={donation.id}
                                        style={{ ...styles.card, animationDelay: `${index * 0.1}s` }}
                                        className="donation-card"
                                    >
                                        <div style={styles.cardHeader}>
                                            <div style={styles.foodIconContainer}>
                                                <span style={{ fontSize: '24px' }}>🍱</span>
                                            </div>
                                            <div style={styles.headerText}>
                                                <h3 style={styles.foodType}>{donation.food_type}</h3>
                                                <span style={styles.quantityBadge}>{donation.quantity}</span>
                                            </div>
                                        </div>

                                        <div style={styles.cardBody}>
                                            <div style={styles.infoRow}>
                                                <div style={styles.iconBox}>
                                                    <MapPin size={16} color="#16a34a" />
                                                </div>
                                                <span style={styles.infoText}>{donation.pickup_location}</span>
                                            </div>
                                            <div style={styles.infoRow}>
                                                <div style={styles.iconBox}>
                                                    <Calendar size={16} color="#16a34a" />
                                                </div>
                                                <span style={styles.infoText}>Expires: {donation.expiry_date}</span>
                                            </div>
                                            <div style={styles.infoRow}>
                                                <div style={styles.iconBox}>
                                                    <Clock size={16} color="#16a34a" />
                                                </div>
                                                <span style={styles.infoText}>Pickup: {donation.pickup_time}</span>
                                            </div>
                                        </div>

                                        <div style={styles.cardFooter}>
                                            {requested ? (
                                                <button style={styles.requestedBtn} disabled>
                                                    <CheckCircle size={18} />
                                                    Requested
                                                </button>
                                            ) : (
                                                <button
                                                    style={styles.requestBtn}
                                                    onClick={() => handleRequestPickup(donation.id)}
                                                    disabled={requesting === donation.id}
                                                    className="action-btn"
                                                >
                                                    {requesting === donation.id ? "Requesting..." : "Request Pickup"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: "flex",
        height: "100vh",
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)",
        fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
        overflow: "hidden"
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
        flexShrink: 0,
        zIndex: 10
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
    content: {
        flex: 1,
        padding: "32px 40px",
        overflowY: "auto",
        background: "transparent"
    },
    controlsContainer: {
        display: "flex",
        alignItems: "center",
        gap: "16px",
        marginBottom: "32px",
        maxWidth: "800px"
    },
    searchContainer: {
        position: "relative",
        flex: 1,
        maxWidth: "500px",
        transition: "all 0.3s ease"
    },
    searchIcon: {
        position: "absolute",
        left: "16px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#16a34a",
        zIndex: 1
    },
    searchInput: {
        width: "100%",
        padding: "16px 16px 16px 48px",
        borderRadius: "16px",
        border: "2px solid #dcfce7",
        background: "#ffffff",
        fontSize: "15px",
        color: "#15803d",
        outline: "none",
        transition: "all 0.3s ease",
        boxShadow: "0 4px 12px rgba(22, 163, 74, 0.05)",
        fontWeight: "500"
    },
    filterBadge: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "12px 20px",
        background: "#ffffff",
        borderRadius: "16px",
        color: "#16a34a",
        fontSize: "14px",
        fontWeight: "600",
        boxShadow: "0 4px 12px rgba(22, 163, 74, 0.05)",
        border: "1px solid #dcfce7"
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
        gap: "24px",
        paddingBottom: "40px"
    },
    card: {
        background: "#ffffff",
        borderRadius: "24px",
        padding: "24px",
        boxShadow: "0 10px 30px -10px rgba(22, 163, 74, 0.1)",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        border: "1px solid rgba(255, 255, 255, 0.8)",
        position: "relative",
        overflow: "hidden"
    },
    cardHeader: {
        display: "flex",
        gap: "16px",
        alignItems: "flex-start"
    },
    foodIconContainer: {
        width: "56px",
        height: "56px",
        borderRadius: "16px",
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "2px solid #86efac",
        flexShrink: 0
    },
    headerText: {
        flex: 1
    },
    foodType: {
        fontSize: "18px",
        fontWeight: "700",
        color: "#15803d",
        margin: "0 0 8px 0",
        lineHeight: "1.3"
    },
    quantityBadge: {
        display: "inline-block",
        fontSize: "12px",
        fontWeight: "700",
        color: "#16a34a",
        background: "#f0fdf4",
        padding: "6px 12px",
        borderRadius: "10px",
        border: "1px solid #dcfce7"
    },
    cardBody: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        background: "#f8fafc",
        padding: "16px",
        borderRadius: "16px",
        border: "1px solid #f1f5f9"
    },
    infoRow: {
        display: "flex",
        alignItems: "center",
        gap: "12px"
    },
    iconBox: {
        width: "28px",
        height: "28px",
        borderRadius: "8px",
        background: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
    },
    infoText: {
        fontSize: "14px",
        color: "#475569",
        fontWeight: "500"
    },
    cardFooter: {
        marginTop: "auto",
        paddingTop: "8px"
    },
    requestBtn: {
        width: "100%",
        padding: "14px",
        background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
        color: "#fff",
        border: "none",
        borderRadius: "14px",
        fontWeight: "600",
        fontSize: "15px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        boxShadow: "0 4px 12px rgba(22, 163, 74, 0.2)"
    },
    requestedBtn: {
        width: "100%",
        padding: "14px",
        background: "#f0fdf4",
        color: "#16a34a",
        border: "2px solid #86efac",
        borderRadius: "14px",
        fontWeight: "700",
        fontSize: "15px",
        cursor: "default",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        opacity: 0.8
    },
    emptyState: {
        textAlign: "center",
        padding: "80px 20px",
        background: "rgba(255, 255, 255, 0.5)",
        borderRadius: "32px",
        border: "2px dashed #86efac",
        maxWidth: "500px",
        margin: "40px auto"
    },
    emptyIcon: {
        width: "80px",
        height: "80px",
        background: "#dcfce7",
        borderRadius: "24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 24px"
    },
    emptyTitle: {
        fontSize: "20px",
        fontWeight: "700",
        color: "#15803d",
        marginBottom: "8px"
    },
    emptyText: {
        color: "#15803d",
        fontSize: "15px"
    },
    loadingState: {
        textAlign: "center",
        padding: "60px",
        color: "#6b7280",
        fontSize: "16px",
        fontWeight: "500",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px"
    },
    loadingSpinner: {
        width: "40px",
        height: "40px",
        border: "3px solid #dcfce7",
        borderTop: "3px solid #16a34a",
        borderRadius: "50%",
        animation: "rotate 1s linear infinite"
    },
    errorState: {
        textAlign: "center",
        padding: "60px",
        color: "#ef4444",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px"
    },
    notificationDropdown: {
        position: 'absolute',
        top: '120%',
        right: 0,
        width: '360px',
        background: '#fff',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(22, 163, 74, 0.15)',
        border: '1px solid rgba(22, 163, 74, 0.12)',
        zIndex: 1000,
        overflow: 'hidden',
        animation: 'fadeInUp 0.2s ease-out'
    },
    dropdownHeader: {
        padding: '20px',
        borderBottom: '1px solid #f3f4f6',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#fff'
    },
    dropdownTitle: {
        fontSize: '18px',
        fontWeight: '700',
        color: '#111827',
        margin: 0
    },
    dropdownSubtitle: {
        fontSize: '13px',
        color: "#15803d",
        marginTop: '2px'
    },
    markAllReadBtn: {
        background: 'transparent',
        border: 'none',
        color: '#16a34a',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 12px',
        borderRadius: '8px',
        transition: 'all 0.2s'
    },
    notificationList: {
        maxHeight: '380px',
        overflowY: 'auto'
    },
    notificationItem: {
        padding: '16px 20px',
        display: 'flex',
        gap: '12px',
        borderBottom: '1px solid #f3f4f6',
        cursor: 'pointer',
        transition: 'all 0.2s'
    },
    notificationDot: {
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        marginTop: '6px',
        flexShrink: 0
    },
    notificationMsg: {
        fontSize: '14px',
        color: '#374151',
        margin: 0,
        lineHeight: '1.4'
    },
    notificationTime: {
        fontSize: '12px',
        color: '#9ca3af',
        marginTop: '4px',
        display: 'block'
    },
    emptyNotifications: {
        padding: '40px',
        textAlign: 'center',
        color: '#9ca3af',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
    }
};

export default AvailableDonationsPage;
