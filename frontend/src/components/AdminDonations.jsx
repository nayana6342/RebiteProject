import { Search, Filter, MoreVertical, Calendar, User, Package, MapPin, Clock, TrendingUp, CheckCircle, AlertCircle, XCircle, Menu, Bell, X } from "lucide-react";
import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import AdminHeader from "./AdminHeader";
import { useNavigate } from "react-router-dom";

const premiumAdminStyles = `
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes slideInRight {
    from { opacity: 0; transform: translateX(30px); }
    to { opacity: 1; transform: translateX(0); }
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.02); }
  }

  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }

  @keyframes shine {
    0% { left: -100%; }
    100% { left: 100%; }
  }

  .stat-card-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
  }

  .stat-card-enhanced::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(0, 213, 99, 0.2), transparent);
    z-index: 1;
    pointer-events: none;
  }

  .stat-card-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .stat-card-enhanced:hover {
    transform: translateY(-4px) scale(1.01);
    box-shadow: 0 12px 32px rgba(0, 213, 99, 0.2), 0 0 20px rgba(0, 213, 99, 0.1) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .table-row-enhanced:hover {
    background: #f0fdf4 !important;
    transform: scale(1.01);
    box-shadow: 0 4px 12px rgba(0, 213, 99, 0.1);
  }

  .search-input-enhanced:focus {
    box-shadow: 0 0 0 4px rgba(0, 213, 99, 0.1), 0 8px 20px rgba(0, 0, 0, 0.1) !important;
    border-color: #00D563 !important;
  }

  .floating-shape {
    animation: float 6s ease-in-out infinite;
  }

  .loading-pulse {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  .filter-tab-enhanced:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 213, 99, 0.15);
  }

  .action-btn-enhanced:hover {
    background: #f0fdf4 !important;
    color: #00D563 !important;
    transform: scale(1.1);
  }

  .notification-enhanced {
    animation: slideInRight 0.3s ease;
  }
`;

const AdminDonations = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activePage, setActivePage] = useState("donations");
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [previewImage, setPreviewImage] = useState(null);
    const navigate = useNavigate();

    const handleNavigation = (page) => {
        setActivePage(page);
        setSidebarOpen(false);
        if (page === 'overview') return navigate('/admin-dashboard');
        if (page === 'manage-users') return navigate('/manage-users');
        if (page === 'approve-users') return navigate('/approve-users');
        if (page === 'food-approvals') return navigate('/food-approvals');
        if (page === 'assign-ngos') return navigate('/assign-ngos');
        if (page === 'donations') return navigate('/admin-donations');
        if (page === 'reports') return navigate('/system-reports');
        return navigate('/admin-dashboard');
    };

    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = premiumAdminStyles;
        document.head.appendChild(style);
        return () => document.head.removeChild(style);
    }, []);

    useEffect(() => {
        fetchDonations();
    }, []);

    const fetchDonations = async () => {
        try {
            const response = await fetch("http://127.0.0.1:8000/api/admin/donations/", {
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                setDonations(data);
            }
        } catch (error) {
            console.error("Error fetching donations:", error);
        } finally {
            setLoading(false);
        }
    };

    const statusConfig = {
        pending_admin: { color: "#f59e0b", bg: "#fffbeb", icon: Clock },
        verified: { color: "#10b981", bg: "#ecfdf5", icon: CheckCircle },
        accepted_by_ngo: { color: "#3b82f6", bg: "#eff6ff", icon: CheckCircle },
        collected: { color: "#10b981", bg: "#ecfdf5", icon: Package },
        distributed: { color: "#10b981", bg: "#ecfdf5", icon: CheckCircle },
        cancelled: { color: "#ef4444", bg: "#fef2f2", icon: XCircle },
        rejected: { color: "#ef4444", bg: "#fef2f2", icon: XCircle }
    };

    const getStatusStyle = (status) => {
        const config = statusConfig[status] || { color: "#6b7280", bg: "#f3f4f6" };
        return {
            background: config.bg,
            color: config.color,
            border: `1px solid ${config.color}20`
        };
    };

    const stats = [
        { label: "Total Donations", value: donations.length, icon: Package, color: "#00D563", bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)" },
        { label: "Pending", value: donations.filter(d => d.status === 'pending_admin').length, icon: Clock, color: "#f59e0b", bg: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)" },
        { label: "Completed", value: donations.filter(d => d.status === 'collected' || d.status === 'distributed').length, icon: CheckCircle, color: "#10b981", bg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)" },
    ];

    const filteredDonations = donations.filter(donation => {
        const matchesStatus = filterStatus === "all" || donation.status === filterStatus;
        const matchesSearch =
            donation.food_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
            donation.pickup_location.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <div style={styles.container}>
            <Sidebar
                activePage={activePage}
                onNavigate={handleNavigation}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            <div style={styles.main}>
                <AdminHeader
                    title="Donations Management"
                    subtitle="Track and manage food donations across the platform"
                    onMenuClick={() => setSidebarOpen(true)}
                />

                { }
                {previewImage && (
                    <div style={styles.previewOverlay} onClick={() => setPreviewImage(null)}>
                        <div style={styles.previewModal} onClick={e => e.stopPropagation()}>
                            <button style={styles.previewCloseBtn} onClick={() => setPreviewImage(null)}>
                                <X size={24} />
                            </button>
                            <img src={previewImage} alt="Food Full Preview" style={styles.fullPreviewImage} />
                        </div>
                    </div>
                )}

                <div style={styles.content} className="scrollbar-hide">
                    { }
                    <div style={{
                        position: 'absolute',
                        top: '10%',
                        right: '5%',
                        width: '400px',
                        height: '400px',
                        background: 'radial-gradient(circle, rgba(0, 213, 99, 0.15) 0%, rgba(0, 213, 99, 0.05) 40%, transparent 70%)',
                        borderRadius: '50%',
                        pointerEvents: 'none',
                        zIndex: 0
                    }} className="floating-shape" />
                    <div
                        className="floating-shape"
                        style={{
                            position: 'absolute',
                            bottom: '15%',
                            left: '8%',
                            width: '350px',
                            height: '350px',
                            background: 'radial-gradient(circle, rgba(5, 150, 105, 0.12) 0%, rgba(5, 150, 105, 0.04) 40%, transparent 70%)',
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
                            top: '50%',
                            left: '50%',
                            width: '300px',
                            height: '300px',
                            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 70%)',
                            borderRadius: '50%',
                            pointerEvents: 'none',
                            zIndex: 0,
                            transform: 'translate(-50%, -50%)',
                            animationDelay: '4s'
                        }}
                    />

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        { }
                        <div style={styles.statsGrid}>
                            {stats.map((stat, index) => (
                                <div
                                    key={index}
                                    className="stat-card-enhanced"
                                    style={{
                                        ...styles.statCard,
                                        animationDelay: `${index * 0.1}s`
                                    }}
                                >
                                    <div style={{ ...styles.statInfo, position: 'relative', zIndex: 2 }}>
                                        <p style={styles.statLabel}>{stat.label}</p>
                                        <p style={{
                                            ...styles.statValue,
                                            background: `linear-gradient(135deg, ${stat.color} 0%, ${stat.color}dd 100%)`,
                                            WebkitBackgroundClip: "text",
                                            WebkitTextFillColor: "transparent"
                                        }}>{stat.value}</p>
                                    </div>
                                    <div style={{ ...styles.statIcon, background: stat.bg, color: stat.color, position: 'relative', zIndex: 2 }}>
                                        <stat.icon size={28} strokeWidth={2.5} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={styles.tableSection}>
                            { }
                            <div style={styles.controls}>
                                <div style={styles.searchContainer}>
                                    <Search size={20} style={styles.searchIcon} />
                                    <input
                                        type="text"
                                        placeholder="Search by food item or location..."
                                        className="search-input-enhanced"
                                        style={styles.searchInput}
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                    {searchTerm && (
                                        <button
                                            style={styles.clearSearchBtn}
                                            onClick={() => setSearchTerm('')}
                                        >
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>

                                <div style={styles.filterTabs}>
                                    {["all", "pending_admin", "verified", "accepted_by_ngo", "collected", "distributed", "rejected"].map(status => (
                                        <button
                                            key={status}
                                            className="filter-tab-enhanced"
                                            style={{
                                                ...styles.filterTab,
                                                ...(filterStatus === status ? styles.filterTabActive : {})
                                            }}
                                            onClick={() => setFilterStatus(status)}
                                        >
                                            {status === 'pending_admin' ? 'Pending' : status === 'accepted_by_ngo' ? 'Accepted' : status.charAt(0).toUpperCase() + status.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            { }
                            <div style={styles.tableCard}>
                                <table style={styles.table}>
                                    <thead>
                                        <tr>
                                            <th style={styles.th}>Details</th>
                                            <th style={styles.th}>Quantity</th>
                                            <th style={styles.th}>Location & Time</th>
                                            <th style={styles.th}>Donor Contact</th>
                                            <th style={styles.th}>Status</th>

                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr><td colSpan="5" style={styles.loadingCell}>
                                                <div style={styles.loadingState}>
                                                    <div style={styles.loadingSpinner} className="loading-pulse"></div>
                                                    <p style={{ marginTop: "16px", color: "#6b7280", fontWeight: "600" }}>Loading donations...</p>
                                                </div>
                                            </td></tr>
                                        ) : filteredDonations.length > 0 ? (
                                            filteredDonations.map(donation => (
                                                <tr key={donation.id} className="table-row-enhanced" style={styles.tr}>
                                                    <td style={styles.td}>
                                                        <div style={styles.foodInfo}>
                                                            {donation.food_image ? (
                                                                <div
                                                                    style={styles.foodImageCircle}
                                                                    onClick={() => setPreviewImage(donation.food_image)}
                                                                >
                                                                    <img src={donation.food_image} alt="Food" style={styles.foodCircleImg} />
                                                                </div>
                                                            ) : (
                                                                <div style={styles.foodIcon}>
                                                                    <Package size={20} color="#059669" strokeWidth={2.5} />
                                                                </div>
                                                            )}
                                                            <div>
                                                                <div style={styles.foodName}>{donation.food_type}</div>
                                                                <div style={styles.donationId}>ID: #{donation.id}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={styles.td}>
                                                        <span style={styles.quantityBadge}>{donation.quantity}</span>
                                                    </td>
                                                    <td style={styles.td}>
                                                        <div style={styles.locationInfo}>
                                                            <div style={styles.infoRow}>
                                                                <MapPin size={14} strokeWidth={2.5} />
                                                                <span>{donation.pickup_location}</span>
                                                            </div>
                                                            <div style={styles.infoRow}>
                                                                <Calendar size={14} strokeWidth={2.5} />
                                                                <span>{donation.expiry_date}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td style={styles.td}>
                                                        <div style={styles.infoRow}>
                                                            <User size={14} strokeWidth={2.5} />
                                                            <span>{donation.contact_number}</span>
                                                        </div>
                                                    </td>
                                                    <td style={styles.td}>
                                                        <span style={{
                                                            ...styles.statusBadge,
                                                            ...getStatusStyle(donation.status)
                                                        }}>
                                                            {donation.status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                        </span>
                                                    </td>

                                                </tr>
                                            ))
                                        ) : (
                                            <tr><td colSpan="5" style={styles.emptyCell}>
                                                <div style={styles.emptyState}>
                                                    <div style={styles.emptyIcon}>
                                                        <Package size={56} color="#00D563" strokeWidth={2} />
                                                    </div>
                                                    <h3 style={styles.emptyTitle}>No Donations Found</h3>
                                                    <p style={styles.emptyText}>
                                                        {searchTerm
                                                            ? `No donations match your search "${searchTerm}"`
                                                            : "No donations found matching your filters"}
                                                    </p>
                                                </div>
                                            </td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: "flex",
        height: "100vh",
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)",
        fontFamily: "'Outfit', sans-serif",
        overflow: "hidden",
        position: "relative"
    },
    main: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
    },
    content: {
        flex: 1,
        padding: "32px 40px 40px 40px",
        overflowY: "auto",
        position: "relative"
    },
    statsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: "24px",
        marginBottom: "32px"
    },
    statCard: {
        background: "#fff",
        padding: "28px",
        borderRadius: "20px",
        border: "1px solid rgba(0, 213, 99, 0.15)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 8px 24px rgba(0, 213, 99, 0.1)",
        position: "relative",
        overflow: "hidden",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
    },
    statInfo: {
        flex: 1
    },
    statLabel: {
        fontSize: "13px",
        color: "#6b7280",
        marginBottom: "10px",
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        margin: 0
    },
    statValue: {
        fontSize: "36px",
        fontWeight: "900",
        color: "#111827",
        lineHeight: 1,
        margin: "10px 0 0 0",
        letterSpacing: "-1px"
    },
    statIcon: {
        width: "64px",
        height: "64px",
        borderRadius: "18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 8px 16px rgba(0, 0, 0, 0.08)"
    },
    tableSection: {
        background: "#fff",
        borderRadius: "24px",
        border: "1px solid rgba(0, 213, 99, 0.15)",
        overflow: "hidden",
        boxShadow: "0 8px 28px rgba(0, 213, 99, 0.1)"
    },
    controls: {
        padding: "28px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #f3f4f6",
        gap: "24px",
        flexWrap: "wrap"
    },
    searchContainer: {
        position: "relative",
        flex: 1,
        minWidth: "300px"
    },
    searchIcon: {
        position: "absolute",
        left: "20px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#a8b3c1",
        pointerEvents: "none"
    },
    searchInput: {
        width: "100%",
        padding: "16px 54px 16px 54px",
        borderRadius: "16px",
        border: "2px solid #e5e7eb",
        fontSize: "15px",
        outline: "none",
        transition: "all 0.3s ease",
        background: "#fff",
        fontFamily: "'Outfit', sans-serif",
        fontWeight: "500",
        color: "#111827"
    },
    clearSearchBtn: {
        position: "absolute",
        right: "16px",
        top: "50%",
        transform: "translateY(-50%)",
        background: "#f3f4f6",
        border: "none",
        color: "#6b7280",
        cursor: "pointer",
        padding: "8px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "10px",
        transition: "all 0.2s ease"
    },
    filterTabs: {
        display: "flex",
        background: "#f9fafb",
        padding: "6px",
        borderRadius: "14px",
        border: "1px solid #f3f4f6",
        gap: "4px",
        flexWrap: "wrap"
    },
    filterTab: {
        padding: "10px 18px",
        borderRadius: "10px",
        border: "none",
        background: "transparent",
        color: "#6b7280",
        fontSize: "13px",
        fontWeight: "700",
        cursor: "pointer",
        transition: "all 0.3s ease",
        fontFamily: "'Outfit', sans-serif"
    },
    filterTabActive: {
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        color: "#00D563",
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.15)"
    },
    tableCard: {
        overflowX: "auto"
    },
    table: {
        width: "100%",
        borderCollapse: "collapse",
        textAlign: "left"
    },
    th: {
        padding: "20px 28px",
        background: "#fafbfc",
        color: "#6b7280",
        fontSize: "12px",
        fontWeight: "800",
        textTransform: "uppercase",
        letterSpacing: "0.8px",
        borderBottom: "2px solid #f3f4f6"
    },
    td: {
        padding: "24px 28px",
        borderBottom: "1px solid #f3f4f6",
        fontSize: "14px",
        color: "#374151"
    },
    tr: {
        transition: "all 0.2s ease"
    },
    foodInfo: {
        display: "flex",
        alignItems: "center",
        gap: "16px"
    },
    foodIcon: {
        width: "48px",
        height: "48px",
        borderRadius: "50%",
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.1)"
    },
    foodName: {
        fontWeight: "800",
        color: "#111827",
        fontSize: "15px",
        letterSpacing: "-0.2px"
    },
    donationId: {
        fontSize: "12px",
        color: "#9ca3af",
        marginTop: "4px",
        fontWeight: "500"
    },
    quantityBadge: {
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
        padding: "8px 14px",
        borderRadius: "10px",
        fontWeight: "700",
        fontSize: "13px",
        color: "#059669",
        border: "1px solid rgba(0, 213, 99, 0.2)",
        display: "inline-block",
        lineHeight: "1.4",
        textAlign: "center",
        minWidth: "60px"
    },
    locationInfo: {
        display: "flex",
        flexDirection: "column",
        gap: "8px"
    },
    infoRow: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        color: "#6b7280",
        fontSize: "13px",
        fontWeight: "500"
    },
    statusBadge: {
        padding: "8px 14px",
        borderRadius: "12px",
        fontSize: "12px",
        fontWeight: "800",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        letterSpacing: "0.3px"
    },
    actionBtn: {
        padding: "10px",
        borderRadius: "10px",
        border: "none",
        background: "transparent",
        color: "#9ca3af",
        cursor: "pointer",
        transition: "all 0.2s ease",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
    },
    emptyCell: {
        padding: "0"
    },
    emptyState: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px",
        padding: "80px 40px",
        textAlign: "center"
    },
    emptyIcon: {
        width: "112px",
        height: "112px",
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 8px",
        boxShadow: "0 12px 32px rgba(0, 213, 99, 0.15)"
    },
    emptyTitle: {
        fontSize: "24px",
        fontWeight: "800",
        color: "#111827",
        margin: "0 0 12px 0",
        letterSpacing: "-0.5px"
    },
    emptyText: {
        fontSize: "15px",
        color: "#6b7280",
        margin: 0,
        lineHeight: "1.7",
        fontWeight: "500"
    },
    loadingCell: {
        padding: "0"
    },
    loadingState: {
        padding: "80px",
        textAlign: "center",
        color: "#6b7280",
        fontWeight: "500",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center"
    },
    loadingSpinner: {
        width: "56px",
        height: "56px",
        borderRadius: "50%",
        background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
    },
    foodImageCircle: {
        width: "48px",
        height: "48px",
        borderRadius: "50%",
        overflow: "hidden",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.3s ease",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
    },
    foodCircleImg: {
        width: "100%",
        height: "100%",
        objectFit: "cover"
    },
    previewOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.85)",
        zIndex: 5000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backdropFilter: "blur(8px)"
    },
    previewModal: {
        position: "relative",
        maxWidth: "600px",
        width: "90%",
        background: "transparent",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        animation: " fadeInUp 0.3s ease-out"
    },
    previewCloseBtn: {
        position: "absolute",
        top: "16px",
        right: "16px",
        background: "rgba(0, 0, 0, 0.5)",
        border: "none",
        color: "#fff",
        cursor: "pointer",
        padding: "8px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.2s ease",
        backdropFilter: "blur(4px)",
        zIndex: 10
    },
    fullPreviewImage: {
        width: "100%",
        borderRadius: "24px",
        boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
        maxHeight: "80vh",
        objectFit: "contain"
    }
};

export default AdminDonations;