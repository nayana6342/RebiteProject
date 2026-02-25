import React, { useState, useEffect, useContext } from "react";
import { Package, Clock, MapPin, Search, Filter, ArrowRight, Bell, Settings, Menu, Calendar, Building2, CheckCircle, AlertCircle, Trash2, Gift, Activity, Star, Sparkles, CheckCircle2 } from "lucide-react";
import DonorSidebar from "./DonorSidebar";
import UserContext from '../contexts/UserContext';
import { useNavigate } from "react-router-dom";

const DonorDonationsPage = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activePage, setActivePage] = useState("donations");
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedDonation, setSelectedDonation] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const { user } = useContext(UserContext);
    const navigate = useNavigate();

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
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        fetchDonations();

        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeInUp {
                from { opacity: 0; transform: translateY(30px); }
                to { opacity: 1; transform: translateY(0); }
            }
            @keyframes zoomIn {
                from { opacity: 0; transform: scale(0.9); }
                to { opacity: 1; transform: scale(1); }
            }
            @keyframes slideInRight {
                from { opacity: 0; transform: translateX(-20px); }
                to { opacity: 1; transform: translateX(0); }
            }
            @keyframes float {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-10px); }
            }
            @keyframes pulse {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.05); opacity: 0.9; }
            }
            @keyframes glow {
                0%, 100% { opacity: 0.5; }
                50% { opacity: 1; }
            }
            @keyframes shine {
                0% { left: -100%; }
                100% { left: 100%; }
            }
            @keyframes shimmer {
                0% { background-position: -1000px 0; }
                100% { background-position: 1000px 0; }
            }
            .donation-card {
                animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                position: relative;
                overflow: hidden;
            }
            .donation-card::before {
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
            .donation-card:hover::before {
                animation: shine 0.8s ease-in-out;
            }
            .donation-card:hover {
                transform: translateY(-8px) scale(1.02);
                box-shadow: 0 20px 48px rgba(132, 204, 22, 0.2), 0 0 40px rgba(132, 204, 22, 0.1) !important;
                border-color: #d9f99d !important;
            }
            .donation-card:hover .card-glow {
                opacity: 0.4;
                transform: scale(1.1);
            }
            .modal-content {
                animation: zoomIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            }
            .notification-item {
                transition: all 0.3s ease;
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
            .donor-avatar {
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }
            .donor-avatar:hover {
                transform: scale(1.15) rotate(-8deg);
                box-shadow: 0 12px 32px rgba(132, 204, 22, 0.4) !important;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }
            .details-btn {
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                position: relative;
                overflow: hidden;
            }
            .details-btn::before {
                content: '';
                position: absolute;
                top: 50%;
                left: 50%;
                width: 0;
                height: 0;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                transform: translate(-50%, -50%);
                transition: width 0.6s, height 0.6s;
            }
            .details-btn:hover::before {
                width: 300px;
                height: 300px;
            }
            .details-btn:hover {
                transform: translateY(-2px) scale(1.05);
                box-shadow: 0 12px 32px rgba(132, 204, 22, 0.4) !important;
            }
            .delete-btn {
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }
            .delete-btn:hover {
                transform: scale(1.1) rotate(-5deg);
                box-shadow: 0 8px 24px rgba(239, 68, 68, 0.3) !important;
            }
            .floating-shape {
                animation: float 6s ease-in-out infinite;
            }
            .pulse-animation {
                animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
            }
            .glow-effect {
                animation: glow 2s ease-in-out infinite;
            }
            .search-box:focus-within {
                border-color: #84cc16;
                box-shadow: 0 0 0 3px rgba(132, 204, 22, 0.1);
            }
            .filter-group:hover {
                border-color: #84cc16;
                box-shadow: 0 4px 12px rgba(132, 204, 22, 0.1);
            }
            .loader {
                width: 40px;
                height: 40px;
                border: 3px solid #f7fee7;
                border-top: 3px solid #84cc16;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
        return () => document.head.removeChild(style);
    }, []);

    const fetchDonations = async () => {
        const token = localStorage.getItem('authToken');
        console.log("DEBUG: fetchDonations token:", token);

        if (!token) {
            setError("No authentication token found. Please login again.");
            setLoading(false);
            setTimeout(() => navigate('/login'), 3000);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('http://127.0.0.1:8000/api/my-donations/', {
                headers: {
                    'Authorization': `Token ${token}`,
                },
            });

            if (response.status === 401) {
                localStorage.removeItem('authToken');
                setError("Your session has expired. Redirecting to login...");
                setTimeout(() => navigate('/login'), 2000);
                return;
            }

            if (response.ok) {
                const data = await response.json();
                setDonations(data);
            } else {
                throw new Error("Failed to fetch donations");
            }
        } catch (err) {
            setError("Could not load your donations. Please try again later.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelDonation = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this donation? This action cannot be undone.")) return;

        setIsDeleting(true);
        try {
            const response = await fetch(`http://127.0.0.1:8000/api/donations/${id}/delete/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`,
                },
            });
            if (response.ok) {
                fetchDonations();
                if (selectedDonation?.id === id) setShowModal(false);
            } else {
                alert("Failed to cancel donation. It might have already been processed.");
            }
        } catch (err) {
            console.error(err);
            alert("Network error. Please try again.");
        } finally {
            setIsDeleting(false);
        }
    };

    const handleNavigation = (page) => {
        if (page === "overview") navigate("/donor-dashboard");
        else if (page === "donate") navigate("/donate-food");
        else if (page === "donations") navigate("/donor-donations");
        else if (page === "tracking") navigate("/track-pickup");
        else if (page === "impact") navigate("/donor-dashboard/impact");
        setSidebarOpen(false);
        setActivePage(page);
    };

    const getStatusStyle = (status) => {
        switch (status.toLowerCase()) {
            case 'pending':
                return { bg: '#fef3c7', color: '#92400e', border: '#fbbf24', label: 'Pending Approval' };
            case 'verified':
                return { bg: '#d1fae5', color: '#065f46', border: '#10b981', label: 'Verified' };
            case 'accepted':
                return { bg: '#dbeafe', color: '#1e40af', border: '#3b82f6', label: 'NGO Matched' };
            case 'picked-up':
                return { bg: '#e9d5ff', color: '#6b21a8', border: '#a855f7', label: 'Picked Up' };
            case 'completed':
                return { bg: '#bbf7d0', color: '#14532d', border: '#22c55e', label: 'Completed' };
            case 'cancelled':
                return { bg: '#fee2e2', color: '#991b1b', border: '#ef4444', label: 'Cancelled' };
            case 'distributed':
                return { bg: '#cffafe', color: '#164e63', border: '#06b6d4', label: 'Distributed' };
            case 'assigned_to_ngo':
                return { bg: '#e0e7ff', color: '#3730a3', border: '#6366f1', label: 'Assigned to NGO' };
            case 'accepted_by_ngo':
                return { bg: '#ddd6fe', color: '#5b21b6', border: '#8b5cf6', label: 'Accepted by NGO' };
            case 'ngo_on_the_way':
                return { bg: '#fce7f3', color: '#831843', border: '#ec4899', label: 'NGO On The Way' };
            case 'collected':
                return { bg: '#d1fae5', color: '#065f46', border: '#10b981', label: 'Collected' };
            default:
                return { bg: '#f3f4f6', color: '#374151', border: '#9ca3af', label: status };
        }
    };

    const filteredDonations = donations.filter(d => {
        const matchesSearch = d.food_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || d.status.toLowerCase() === statusFilter.toLowerCase();
        return matchesSearch && matchesStatus;
    });

    const openDetails = (donation) => {
        setSelectedDonation(donation);
        setShowModal(true);
    };

    return (
        <div style={styles.container}>
            <DonorSidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activeTab="donations"
                onNavigate={handleNavigation}
            />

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
                        <button className="menu-btn" style={styles.menuBtn} onClick={() => setSidebarOpen(true)}>
                            <Menu size={24} />
                        </button>
                        <div>
                            <h1 style={styles.pageTitle}>My Donations</h1>
                            <p style={styles.pageSubtitle}>Track and manage your contributions</p>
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
                                                            position: 'relative'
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

                <div style={styles.content}>

                    <div style={styles.filterBar}>
                        <div className="search-box" style={styles.searchBox}>
                            <Search size={18} color="#84cc16" />
                            <input
                                type="text"
                                placeholder="Search by food type or description..."
                                style={styles.searchInput}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="filter-group" style={styles.filterGroup}>
                            <Filter size={18} color="#84cc16" />
                            <select
                                style={styles.filterSelect}
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="verified">Verified</option>
                                <option value="accepted">Matched</option>
                                <option value="picked-up">Picked Up</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div style={styles.loadingContainer}>
                            <div className="loader"></div>
                            <p style={styles.loadingText}>Loading your donations...</p>
                        </div>
                    ) : error ? (
                        <div style={styles.errorContainer}>
                            <div style={styles.errorIcon}>
                                <AlertCircle size={48} color="#ef4444" />
                            </div>
                            <h3 style={styles.errorTitle}>Oops! Something went wrong</h3>
                            <p style={styles.errorText}>{error}</p>
                            <button onClick={fetchDonations} style={styles.retryBtn}>
                                <Activity size={16} style={{ marginRight: '8px' }} />
                                Try Again
                            </button>
                        </div>
                    ) : filteredDonations.length === 0 ? (
                        <div style={styles.emptyState}>
                            <div style={styles.emptyIcon}>
                                <Package size={56} color="#84cc16" strokeWidth={1.5} />
                            </div>
                            <h3 style={styles.emptyTitle}>No donations found</h3>
                            <p style={styles.emptyText}>
                                {searchQuery || statusFilter !== 'all'
                                    ? "Try adjusting your filters or search query"
                                    : "You haven't made any donations yet. Start by sharing surplus food!"}
                            </p>
                            {!searchQuery && statusFilter === 'all' && (
                                <button onClick={() => navigate('/donate-food')} style={styles.donateBtn}>
                                    <Gift size={18} style={{ marginRight: '10px' }} />
                                    Donate Now
                                </button>
                            )}
                        </div>
                    ) : (
                        <div style={styles.donationsGrid}>
                            {filteredDonations.map((donation, index) => {
                                const status = getStatusStyle(donation.status);
                                return (
                                    <div key={donation.id} className="donation-card" style={{ ...styles.donationCard, animationDelay: `${index * 0.08}s` }}>
                                        <div style={styles.cardGlow} className="card-glow" />

                                        <div style={styles.cardHeader}>
                                            <div style={styles.foodTypeTag}>
                                                <Package size={14} style={{ marginRight: '6px' }} />
                                                {donation.food_type.split(',')[0]}
                                            </div>
                                            <div style={{
                                                ...styles.statusBadge,
                                                background: status.bg,
                                                color: status.color,
                                                border: `2px solid ${status.border}`
                                            }}>
                                                <span>{status.label}</span>
                                            </div>
                                        </div>

                                        <div style={styles.cardBody}>
                                            <h3 style={styles.description}>{donation.description}</h3>

                                            <div style={styles.metaInfo}>
                                                <div style={styles.metaItem}>
                                                    <Calendar size={16} color="#84cc16" />
                                                    <span>{new Date(donation.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                                </div>
                                                <div style={styles.metaItem}>
                                                    <Gift size={16} color="#84cc16" />
                                                    <span>{donation.quantity}</span>
                                                </div>
                                            </div>

                                            <div style={styles.locationRow}>
                                                <MapPin size={14} color="#9a3412" />
                                                <span style={styles.locationText}>{donation.pickup_location}</span>
                                            </div>

                                            {donation.assigned_ngo && (
                                                <div style={styles.ngoMatch}>
                                                    <Building2 size={16} color="#2563eb" />
                                                    <span>Matched with <b>{donation.ngo_name || 'Partner NGO'}</b></span>
                                                </div>
                                            )}
                                        </div>

                                        <div style={styles.cardFooter}>
                                            <button className="details-btn" style={styles.detailsBtn} onClick={() => openDetails(donation)}>
                                                View Details
                                                <ArrowRight size={16} style={{ marginLeft: '6px' }} />
                                            </button>
                                            {donation.status === 'pending' && (
                                                <button
                                                    className="delete-btn"
                                                    style={styles.deleteBtn}
                                                    title="Cancel Donation"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleCancelDonation(donation.id);
                                                    }}
                                                >
                                                    <Trash2 size={16} />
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

            {showModal && selectedDonation && (
                <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
                    <div className="modal-content" style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <div>
                                <h2 style={styles.modalTitle}>Donation Details</h2>
                                <p style={styles.modalSubtitle}>
                                    <span style={{ color: '#84cc16', fontWeight: '700' }}>ID #{selectedDonation.id}</span>
                                    <span style={{ margin: '0 8px', color: '#d1d5db' }}>•</span>
                                    Posted {new Date(selectedDonation.created_at).toLocaleDateString()}
                                </p>
                            </div>
                            <button style={styles.modalCloseBtn} onClick={() => setShowModal(false)}>
                                <ArrowRight size={24} style={{ transform: 'rotate(180deg)' }} />
                            </button>
                        </div>

                        <div style={styles.modalBody}>
                            <div style={styles.modalStatusSection}>
                                <div style={{
                                    ...styles.modalStatusBadge,
                                    background: getStatusStyle(selectedDonation.status).bg,
                                    color: getStatusStyle(selectedDonation.status).color,
                                    border: `2px solid ${getStatusStyle(selectedDonation.status).border}`
                                }}>
                                    <span>{getStatusStyle(selectedDonation.status).label}</span>
                                </div>
                                {selectedDonation.status === 'pending' && (
                                    <button
                                        style={styles.modalCancelBtn}
                                        onClick={() => handleCancelDonation(selectedDonation.id)}
                                        disabled={isDeleting}
                                    >
                                        <Trash2 size={16} />
                                        <span>Cancel Request</span>
                                    </button>
                                )}
                            </div>

                            <div style={styles.detailsGrid}>
                                <div style={styles.detailSection}>
                                    <h4 style={styles.detailHeading}>
                                        <Package size={18} color="#84cc16" />
                                        Food Breakdown
                                    </h4>
                                    <div style={styles.foodList}>
                                        {selectedDonation.food_type.split(',').map((type, idx) => {
                                            const qty = selectedDonation.quantity.split(',')[idx] || 'N/A';
                                            return (
                                                <div key={idx} style={styles.foodRow}>
                                                    <span style={styles.foodType}>{type.trim()}</span>
                                                    <span style={styles.foodQty}>{qty.trim()}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div style={styles.detailSection}>
                                    <h4 style={styles.detailHeading}>
                                        <Clock size={18} color="#84cc16" />
                                        Pickup Schedule
                                    </h4>
                                    <div style={styles.infoBox}>
                                        <div style={styles.infoRow}>
                                            <label>Date:</label>
                                            <span>{selectedDonation.expiry_date}</span>
                                        </div>
                                        <div style={styles.infoRow}>
                                            <label>Preferred Time:</label>
                                            <span>{selectedDonation.pickup_time}</span>
                                        </div>
                                    </div>
                                </div>

                                <div style={styles.detailSection}>
                                    <h4 style={styles.detailHeading}>
                                        <MapPin size={18} color="#84cc16" />
                                        Pickup Location
                                    </h4>
                                    <div style={styles.infoBox}>
                                        <p style={styles.locationInfoText}>{selectedDonation.pickup_location}</p>
                                        <div style={styles.infoRow}>
                                            <label>Contact:</label>
                                            <span>{selectedDonation.contact_number}</span>
                                        </div>
                                    </div>
                                </div>

                                {selectedDonation.assigned_ngo && (
                                    <div style={styles.detailSection}>
                                        <h4 style={styles.detailHeading}>
                                            <Building2 size={18} color="#2563eb" />
                                            NGO Information
                                        </h4>
                                        <div style={styles.ngoCard}>
                                            <p style={styles.ngoName}>{selectedDonation.ngo_name}</p>
                                            <p style={styles.ngoStatus}>Will contact you shortly for pickup</p>
                                        </div>
                                    </div>
                                )}

                                <div style={{ ...styles.detailSection, gridColumn: '1 / -1' }}>
                                    <h4 style={styles.detailHeading}>
                                        <Sparkles size={18} color="#84cc16" />
                                        Additional Notes
                                    </h4>
                                    <p style={styles.notesText}>{selectedDonation.description || "No description provided."}</p>
                                    {selectedDonation.special_instructions && (
                                        <div style={styles.specialInstructions}>
                                            <label style={{ fontWeight: '700', color: '#4d7c0f', marginBottom: '8px', display: 'block' }}>Special Instructions:</label>
                                            <p style={{ margin: 0, lineHeight: '1.6' }}>{selectedDonation.special_instructions}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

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
        padding: "28px 40px",
        background: "linear-gradient(135deg, #ffffff 0%, #f7fee7 50%, #ecfccb 100%)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #d9f99d",
        boxShadow: "0 4px 20px rgba(132, 204, 22, 0.08)",
        flexShrink: 0,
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
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    iconBtn: {
        position: "relative",
        width: '48px',
        height: '48px',
        borderRadius: '14px',
        border: '2px solid #d9f99d',
        background: 'linear-gradient(135deg, #ecfccb 0%, #ffffff 100%)',
        color: '#65a30d',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(132, 204, 22, 0.1)'
    },
    donorAvatarSmall: {
        width: "48px",
        height: "48px",
        background: "linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: "800",
        fontSize: "15px",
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
        maxWidth: "1400px",
        margin: "0 auto",
        width: "100%",
        boxSizing: "border-box",
        position: "relative",
        zIndex: 1
    },
    filterBar: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px',
        gap: '20px',
        flexWrap: 'wrap'
    },
    searchBox: {
        flex: 1,
        minWidth: '320px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '0 20px',
        background: '#fff',
        border: '2px solid #d9f99d',
        borderRadius: '16px',
        height: '56px',
        boxShadow: '0 4px 12px rgba(132, 204, 22, 0.08)',
        transition: 'all 0.3s ease'
    },
    searchInput: {
        border: 'none',
        outline: 'none',
        width: '100%',
        fontSize: '15px',
        fontFamily: 'inherit',
        color: '#111827',
        fontWeight: '500',
        background: 'transparent'
    },
    filterGroup: {
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '0 20px',
        background: '#fff',
        border: '2px solid #d9f99d',
        borderRadius: '16px',
        height: '56px',
        boxShadow: '0 4px 12px rgba(132, 204, 22, 0.08)',
        transition: 'all 0.3s ease'
    },
    filterSelect: {
        border: 'none',
        outline: 'none',
        background: 'transparent',
        fontSize: '14px',
        fontWeight: '600',
        color: '#374151',
        cursor: 'pointer',
        minWidth: '120px',
        fontFamily: 'inherit'
    },
    donationsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '24px'
    },
    donationCard: {
        background: '#ffffff',
        borderRadius: '24px',
        border: '1px solid rgba(132, 204, 22, 0.12)',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 8px 24px rgba(132, 204, 22, 0.1)',
        cursor: 'default',
        overflow: 'hidden',
        position: 'relative'
    },
    cardGlow: {
        position: "absolute",
        top: "-50%",
        right: "-50%",
        width: "100%",
        height: "100%",
        background: "radial-gradient(circle, rgba(132, 204, 22, 0.15) 0%, transparent 70%)",
        pointerEvents: "none",
        opacity: 0.2,
        transition: 'all 0.4s ease'
    },
    cardHeader: {
        padding: '20px 20px 12px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: '12px',
        flexWrap: 'wrap'
    },
    foodTypeTag: {
        display: 'flex',
        alignItems: 'center',
        padding: '8px 14px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
        color: '#4d7c0f',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '700',
        border: '2px solid #d9f99d',
        letterSpacing: '0.3px'
    },
    statusBadge: {
        display: 'flex',
        alignItems: 'center',
        padding: '6px 12px',
        borderRadius: '10px',
        fontSize: '11px',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    cardBody: {
        padding: '0 20px 16px',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '14px'
    },
    description: {
        fontSize: '16px',
        fontWeight: '700',
        color: '#111827',
        margin: 0,
        lineHeight: '1.4',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        letterSpacing: '-0.3px'
    },
    metaInfo: {
        display: 'flex',
        gap: '16px',
        flexWrap: 'wrap'
    },
    metaItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        color: '#3f6212',
        fontSize: '13px',
        fontWeight: '600'
    },
    locationRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 14px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
        borderRadius: '12px',
        border: '1px solid #d9f99d'
    },
    locationText: {
        fontSize: '13px',
        color: '#3f6212',
        fontWeight: '500',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        flex: 1
    },
    ngoMatch: {
        padding: '12px 14px',
        background: 'linear-gradient(to right, #eff6ff, #ffffff)',
        color: '#1e40af',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '13px',
        border: '1px solid #dbeafe',
        fontWeight: '600'
    },
    cardFooter: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 20px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ffffff 100%)',
        borderTop: '1px solid rgba(132, 204, 22, 0.1)'
    },
    detailsBtn: {
        display: 'flex',
        alignItems: 'center',
        color: '#fff',
        background: 'linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)',
        border: 'none',
        borderRadius: '12px',
        fontWeight: '700',
        fontSize: '13px',
        cursor: 'pointer',
        padding: '10px 18px',
        transition: 'all 0.3s ease',
        boxShadow: '0 6px 20px rgba(132, 204, 22, 0.3)',
        letterSpacing: '0.3px'
    },
    deleteBtn: {
        width: '40px',
        height: '40px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
        color: '#ef4444',
        border: '2px solid #fee2e2',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        flexShrink: 0
    },
    loadingContainer: {
        height: '400px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
        background: '#fff',
        borderRadius: '24px',
        boxShadow: '0 8px 24px rgba(132, 204, 22, 0.1)',
        border: '1px solid rgba(132, 204, 22, 0.12)'
    },
    loadingText: {
        color: '#3f6212',
        fontSize: '15px',
        fontWeight: '600'
    },
    emptyState: {
        textAlign: 'center',
        padding: '80px 40px',
        background: '#fff',
        borderRadius: '24px',
        border: '2px dashed #d9f99d',
        boxShadow: '0 8px 24px rgba(132, 204, 22, 0.08)'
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
        background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        margin: '0 0 12px 0',
        letterSpacing: '-0.5px'
    },
    emptyText: {
        fontSize: '15px',
        color: '#3f6212',
        maxWidth: '450px',
        margin: '0 auto 28px',
        lineHeight: '1.6',
        fontWeight: '500'
    },
    donateBtn: {
        display: 'inline-flex',
        alignItems: 'center',
        padding: '14px 32px',
        background: 'linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%)',
        color: '#fff',
        border: 'none',
        borderRadius: '16px',
        fontWeight: '700',
        fontSize: '15px',
        cursor: 'pointer',
        boxShadow: '0 10px 28px rgba(132, 204, 22, 0.4)',
        transition: 'all 0.3s ease',
        letterSpacing: '0.3px'
    },
    errorContainer: {
        textAlign: 'center',
        padding: '80px 40px',
        background: '#fff',
        borderRadius: '24px',
        boxShadow: '0 8px 24px rgba(132, 204, 22, 0.08)',
        border: '1px solid rgba(132, 204, 22, 0.12)'
    },
    errorIcon: {
        width: '100px',
        height: '100px',
        background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 24px',
        border: '3px solid #fee2e2'
    },
    errorTitle: {
        fontSize: '24px',
        fontWeight: '800',
        color: '#111827',
        margin: '0 0 12px 0',
        letterSpacing: '-0.5px'
    },
    errorText: {
        fontSize: '15px',
        color: '#ef4444',
        margin: '0 0 28px 0',
        lineHeight: '1.6',
        fontWeight: '500'
    },
    retryBtn: {
        display: 'inline-flex',
        alignItems: 'center',
        padding: '12px 28px',
        background: '#fff',
        border: '2px solid #ef4444',
        borderRadius: '12px',
        color: '#ef4444',
        cursor: 'pointer',
        fontWeight: '700',
        fontSize: '14px',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 12px rgba(239, 68, 68, 0.1)'
    },
    // Modal Styles
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(17, 24, 39, 0.7)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '24px'
    },
    modalContent: {
        background: '#fff',
        width: '100%',
        maxWidth: '700px',
        borderRadius: '28px',
        boxShadow: '0 25px 50px -12px rgba(132, 204, 22, 0.25)',
        overflow: 'hidden',
        maxHeight: '85vh',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid rgba(132, 204, 22, 0.12)'
    },
    modalHeader: {
        padding: '28px 32px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ffffff 100%)',
        borderBottom: '2px solid #d9f99d',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    modalTitle: {
        fontSize: '24px',
        fontWeight: '800',
        background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        margin: '0 0 6px 0',
        letterSpacing: '-0.5px'
    },
    modalSubtitle: {
        fontSize: '13px',
        color: '#3f6212',
        margin: 0,
        fontWeight: '500'
    },
    modalCloseBtn: {
        width: '44px',
        height: '44px',
        borderRadius: '14px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ffffff 100%)',
        border: '2px solid #d9f99d',
        color: '#65a30d',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 12px rgba(132, 204, 22, 0.1)'
    },
    modalBody: {
        padding: '32px',
        overflowY: 'auto'
    },
    modalStatusSection: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '28px',
        padding: '18px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
        borderRadius: '16px',
        border: '1px solid #d9f99d',
        flexWrap: 'wrap',
        gap: '12px'
    },
    modalStatusBadge: {
        display: 'flex',
        alignItems: 'center',
        padding: '10px 18px',
        borderRadius: '12px',
        fontSize: '13px',
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    modalCancelBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
        color: '#ef4444',
        border: '2px solid #fee2e2',
        padding: '10px 18px',
        borderRadius: '12px',
        fontSize: '13px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        letterSpacing: '0.3px'
    },
    detailsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '24px'
    },
    detailSection: {
        display: 'flex',
        flexDirection: 'column',
        gap: '14px'
    },
    detailHeading: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#111827',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        margin: 0,
        letterSpacing: '-0.2px'
    },
    foodList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    foodRow: {
        display: 'flex',
        justifyContent: 'space-between',
        padding: '12px 16px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
        borderRadius: '12px',
        fontSize: '13px',
        border: '1px solid #d9f99d'
    },
    foodType: {
        fontWeight: '600',
        color: '#4d7c0f'
    },
    foodQty: {
        fontWeight: '700',
        color: '#111827'
    },
    infoBox: {
        padding: '18px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
        borderRadius: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        border: '1px solid #d9f99d'
    },
    infoRow: {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '13px',
        fontWeight: '600',
        color: '#374151'
    },
    locationInfoText: {
        fontSize: '14px',
        color: '#374151',
        margin: 0,
        lineHeight: '1.5',
        fontWeight: '500'
    },
    ngoCard: {
        padding: '18px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        borderRadius: '14px',
        border: '1px solid #86efac'
    },
    ngoName: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#16a34a',
        margin: '0 0 6px 0',
        letterSpacing: '-0.2px'
    },
    ngoStatus: {
        fontSize: '12px',
        color: '#15803d',
        margin: 0,
        fontWeight: '500'
    },
    notesText: {
        fontSize: '14px',
        color: '#4b5563',
        margin: 0,
        lineHeight: '1.6',
        fontWeight: '500'
    },
    specialInstructions: {
        marginTop: '14px',
        padding: '16px',
        background: 'linear-gradient(135deg, #f7fee7 0%, #ecfccb 100%)',
        borderRadius: '12px',
        border: '1px solid #d9f99d',
        fontSize: '13px',
        color: '#365314'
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
        background: "linear-gradient(135deg, #4d7c0f 0%, #84cc16 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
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
        borderBottom: '1px solid #ecfccb',
        borderLeft: '3px solid transparent',
        transition: "all 0.3s ease"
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
    }
};

export default DonorDonationsPage;