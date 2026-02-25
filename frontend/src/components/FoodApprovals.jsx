import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Gift, Package, Bell, Settings, Menu, X, CheckCircle, XCircle, Search, Filter, MapPin, Calendar, Clock, User, Phone, Info } from "lucide-react";
import Sidebar from './Sidebar';
import AdminHeader from './AdminHeader';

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

  .donation-card-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
    z-index: 1;
  }

  .donation-card-enhanced::before {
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

  .donation-card-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .donation-card-enhanced:hover {
    transform: translateY(-4px) scale(1.01);
    box-shadow: 0 12px 32px rgba(0, 213, 99, 0.2), 0 0 20px rgba(0, 213, 99, 0.1) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .food-image-circle-hover:hover {
    transform: scale(1.05) rotate(3deg);
    box-shadow: 0 8px 16px rgba(0, 213, 99, 0.2);
  }

  .search-input-enhanced:focus {
    border-color: #00D563 !important;
    box-shadow: 0 0 0 4px rgba(0, 213, 99, 0.1) !important;
  }

  .filter-tab-enhanced:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 213, 99, 0.15);
  }

  .approve-btn-enhanced:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 24px rgba(0, 213, 99, 0.4) !important;
  }

  .reject-btn-enhanced:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 24px rgba(239, 68, 68, 0.3) !important;
  }

  .floating-shape {
    animation: float 6s ease-in-out infinite;
  }

  .stat-badge-pulse {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  .notification-enhanced {
    animation: slideInRight 0.3s ease;
  }
`;

function FoodApprovals() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [filterStatus, setFilterStatus] = useState("pending_admin");
    const [searchQuery, setSearchQuery] = useState("");
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [confirmDialog, setConfirmDialog] = useState({ show: false, type: '', donation: null });
    const [notification, setNotification] = useState({ show: false, message: '', type: '' });
    const [activePage, setActivePage] = useState("food-approvals");
    const [previewImage, setPreviewImage] = useState(null);
    const navigate = useNavigate();

    const handleNavigation = (page) => {
        setActivePage(page);
        setSidebarOpen(false);
        if (page === 'overview') return navigate('/admin-dashboard');
        if (page === 'approve-users') return navigate('/approve-users');
        if (page === 'manage-users') return navigate('/manage-users');
        if (page === 'food-approvals') return navigate('/food-approvals');
        if (page === 'assign-ngos') return navigate('/assign-ngos');
        if (page === 'donations') return navigate('/admin-donations');
        if (page === 'reports') return navigate('/system-reports');
        return navigate('/admin-dashboard');
    };

    const showNotification = (message, type) => {
        setNotification({ show: true, message, type });
        setTimeout(() => {
            setNotification({ show: false, message: '', type: '' });
        }, 3000);
    };

    const fetchDonations = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch('http://127.0.0.1:8000/api/admin/donations/', {
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`
                }
            });
            if (!res.ok) throw new Error('Failed to fetch donations');
            const data = await res.json();
            setDonations(data || []);
        } catch (err) {
            setError('Could not load donations');
        } finally {
            setLoading(false);
        }
    };

    const approveDonation = async (id) => {
        if (loading) return;
        setLoading(true);
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/admin/approve-donation/${id}/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`
                }
            });
            if (!res.ok) throw new Error('Approve failed');

            setDonations(prev => prev.map(d => d.id === id ? { ...d, status: 'verified' } : d));
            setConfirmDialog({ show: false, type: '', donation: null });
            showNotification('Donation verified successfully!', 'success');
        } catch (err) {
            showNotification('Failed to verify donation', 'error');
        } finally {
            setLoading(false);
        }
    };

    const rejectDonation = async (id) => {
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/admin/reject-donation/${id}/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`
                }
            });
            if (!res.ok) throw new Error('Reject failed');

            setDonations(prev => prev.map(d => d.id === id ? { ...d, status: 'rejected' } : d));
            setConfirmDialog({ show: false, type: '', donation: null });
            showNotification('Donation rejected!', 'error');
        } catch (err) {
            showNotification('Failed to reject donation', 'error');
        }
    };

    useEffect(() => {
        fetchDonations();

        const style = document.createElement('style');
        style.textContent = premiumAdminStyles;
        document.head.appendChild(style);
        return () => document.head.removeChild(style);
    }, []);

    const verifiedStatuses = ['verified', 'assigned_to_ngo', 'accepted_by_ngo', 'ngo_on_the_way', 'collected', 'distributed'];

    const filteredDonations = donations
        .filter(d => {
            if (filterStatus === 'all') return true;
            if (filterStatus === 'verified') return verifiedStatuses.includes(d.status);
            return d.status === filterStatus;
        })
        .filter(d => {
            const q = searchQuery.trim().toLowerCase();
            if (!q) return true;
            return d.food_type.toLowerCase().includes(q)
                || d.pickup_location.toLowerCase().includes(q)
                || d.contact_number?.toLowerCase().includes(q);
        });

    return (
        <div style={styles.container}>
            { }
            {notification.show && (
                <div style={{
                    ...styles.notification,
                    background: notification.type === 'success'
                        ? 'linear-gradient(135deg, rgba(0, 213, 99, 0.95) 0%, rgba(0, 181, 80, 0.95) 100%)'
                        : 'linear-gradient(135deg, rgba(239, 68, 68, 0.95) 0%, rgba(220, 38, 38, 0.95) 100%)',
                    border: notification.type === 'success'
                        ? '1px solid rgba(0, 213, 99, 0.3)'
                        : '1px solid rgba(239, 68, 68, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    color: '#fff',
                    fontWeight: '600'
                }}>
                    {notification.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
                    {notification.message}
                </div>
            )}

            { }
            {confirmDialog.show && (
                <>
                    <div style={styles.dialogOverlay} onClick={() => setConfirmDialog({ show: false, type: '', donation: null })} />
                    <div className="dialog-content-enhanced" style={styles.dialogContainer}>
                        <div style={styles.dialogContent}>
                            <div style={{
                                ...styles.dialogIcon,
                                background: confirmDialog.type === 'approve'
                                    ? 'linear-gradient(135deg, rgba(0, 213, 99, 0.2) 0%, rgba(0, 213, 99, 0.1) 100%)'
                                    : 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(239, 68, 68, 0.1) 100%)'
                            }}>
                                {confirmDialog.type === 'approve' ? (
                                    <CheckCircle size={32} color="#00D563" />
                                ) : (
                                    <XCircle size={32} color="#ef4444" />
                                )}
                            </div>
                            <h3 style={styles.dialogTitle}>
                                {confirmDialog.type === 'approve' ? 'Verify Donation?' : 'Reject Donation?'}
                            </h3>
                            <p style={styles.dialogMessage}>
                                {confirmDialog.type === 'approve'
                                    ? `Are you sure you want to verify this food donation? It will be marked as verified and made available for NGOs.`
                                    : `Are you sure you want to reject this food donation? This will permanently delete the entry from the system.`
                                }
                            </p>
                            <div style={styles.dialogActions}>
                                <button
                                    style={{
                                        ...styles.dialogConfirmBtn,
                                        background: confirmDialog.type === 'approve'
                                            ? 'linear-gradient(135deg, #00D563 0%, #00b050 100%)'
                                            : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                                    }}
                                    onClick={() => {
                                        if (confirmDialog.type === 'approve') {
                                            approveDonation(confirmDialog.donation.id);
                                        } else {
                                            rejectDonation(confirmDialog.donation.id);
                                        }
                                    }}
                                >
                                    {confirmDialog.type === 'approve' ? 'Yes, Verify' : 'Yes, Reject'}
                                </button>
                                <button
                                    style={styles.dialogCancelBtn}
                                    onClick={() => setConfirmDialog({ show: false, type: '', donation: null })}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            <Sidebar activePage={activePage} onNavigate={handleNavigation} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            <div style={styles.main}>
                <AdminHeader
                    title="Food Approvals"
                    subtitle="Review and verify new food donation listings"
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
                        <div style={styles.filterSection}>
                            <div style={styles.filterLeft}>
                                <div style={styles.searchContainer}>
                                    <Search size={20} color="#a8b3c1" style={styles.searchIcon} />
                                    <input
                                        type="text"
                                        placeholder="Search by food type, location..."
                                        style={styles.searchInput}
                                        className="search-input-enhanced"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div style={styles.filterRight}>
                                <div style={styles.filterTabs}>
                                    {['pending_admin', 'verified', 'rejected', 'all'].map(status => (
                                        <button
                                            key={status}
                                            className="filter-tab-enhanced"
                                            style={{ ...styles.filterTab, ...(filterStatus === status ? styles.filterTabActive : {}) }}
                                            onClick={() => setFilterStatus(status)}
                                        >
                                            <span style={{ textTransform: 'capitalize' }}>{status.replace('_admin', '')}</span>
                                            {filterStatus === status && filteredDonations.length > 0 &&
                                                <span style={styles.filterBadge}>{filteredDonations.length}</span>
                                            }
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div style={styles.section}>
                            <div style={styles.donationsGrid}>
                                {loading ? (
                                    <div style={styles.loadingState}>Loading donations...</div>
                                ) : filteredDonations.length === 0 ? (
                                    <div style={styles.card}>
                                        <div style={styles.emptyState}>
                                            <div style={styles.emptyIcon}>
                                                <Package size={48} color="#a8b3c1" />
                                            </div>
                                            <h3 style={styles.emptyTitle}>No Donations Found</h3>
                                            <p style={styles.emptyText}>There are no food donations matching your current criteria.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {filteredDonations.map((donation) => (
                                            <div key={donation.id} className="donation-card-enhanced" style={{ ...styles.donationCard, zIndex: 1 }}>
                                                <div style={{ ...styles.cardHeader, position: 'relative', zIndex: 2 }}>
                                                    <div style={styles.foodTypeContainer}>
                                                        {donation.food_image ? (
                                                            <div
                                                                style={styles.foodImageCircle}
                                                                className="food-image-circle-hover"
                                                                onClick={() => setPreviewImage(donation.food_image)}
                                                            >
                                                                <img src={donation.food_image} alt="Food" style={styles.foodCircleImg} />
                                                            </div>
                                                        ) : (
                                                            <div style={styles.foodIconCircleFallback}>
                                                                <Package size={20} color="#00D563" />
                                                            </div>
                                                        )}
                                                        <span style={styles.foodTypeName}>{donation.food_type}</span>
                                                    </div>
                                                    <span style={{
                                                        ...styles.statusTag,
                                                        backgroundColor: donation.status === 'verified' ? '#f0fdf4' : '#fff7ed',
                                                        color: donation.status === 'verified' ? '#16a34a' : '#ea580c'
                                                    }}>{donation.status.replace('_admin', '')}</span>
                                                </div>

                                                <div style={{ ...styles.cardBody, position: 'relative', zIndex: 2 }}>
                                                    <div style={styles.detailRow}>
                                                        <Info size={16} color="#00D563" />
                                                        <span>Qty: <strong>{donation.quantity}</strong></span>
                                                    </div>
                                                    <div style={styles.detailRow}>
                                                        <MapPin size={16} color="#00D563" />
                                                        <span>{donation.pickup_location}</span>
                                                    </div>
                                                    <div style={styles.detailRow}>
                                                        <Calendar size={16} color="#00D563" />
                                                        <span>Expires: {donation.expiry_date}</span>
                                                    </div>
                                                    <div style={styles.detailRow}>
                                                        <User size={16} color="#00D563" />
                                                        <span>Donor Contact: {donation.contact_number}</span>
                                                    </div>
                                                </div>

                                                {donation.status === 'pending_admin' && (
                                                    <div style={styles.cardActions}>
                                                        <button
                                                            className="approve-btn-enhanced"
                                                            style={styles.approveBtn}
                                                            onClick={() => setConfirmDialog({ show: true, type: 'approve', donation })}
                                                        >
                                                            <CheckCircle size={14} />
                                                            <span>Verify</span>
                                                        </button>
                                                        <button
                                                            className="reject-btn-enhanced"
                                                            style={styles.rejectBtn}
                                                            onClick={() => setConfirmDialog({ show: true, type: 'reject', donation })}
                                                        >
                                                            <XCircle size={14} />
                                                            <span>Reject</span>
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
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
        fontFamily: "'Outfit', sans-serif",
        overflow: "hidden",
        position: "relative"
    },
    main: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
    },
    content: {
        flex: 1,
        overflowY: "auto",
        padding: "32px 40px",
        position: "relative"
    },
    filterSection: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "32px",
        gap: "20px",
        flexWrap: "wrap"
    },
    filterLeft: {
        flex: 1,
        minWidth: "300px"
    },
    searchContainer: {
        position: "relative",
        width: "100%"
    },
    searchIcon: {
        position: "absolute",
        left: "18px",
        top: "50%",
        transform: "translateY(-50%)",
    },
    searchInput: {
        width: "100%",
        padding: "14px 20px 14px 50px",
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "14px",
        fontSize: "14px",
        outline: "none",
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
    },
    filterRight: {
        display: "flex",
        gap: "12px"
    },
    filterTabs: {
        display: "flex",
        gap: "8px",
        background: "#ffffff",
        padding: "6px",
        borderRadius: "14px",
        border: "1px solid #f3f4f6",
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
    },
    filterTab: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "10px 20px",
        background: "transparent",
        border: "none",
        color: "#6b7280",
        fontSize: "14px",
        fontWeight: "600",
        cursor: "pointer",
        borderRadius: "10px",
        transition: "all 0.3s ease",
    },
    filterTabActive: {
        background: "#f0fdf4",
        color: "#00D563",
    },
    filterBadge: {
        background: "#00D563",
        color: "#fff",
        fontSize: "11px",
        fontWeight: "700",
        padding: "2px 8px",
        borderRadius: "8px",
        marginLeft: "4px"
    },
    section: {
        marginBottom: "32px"
    },
    sectionTitle: {
        fontSize: "28px",
        fontWeight: "900",
        background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        marginBottom: "20px",
        letterSpacing: "-0.5px"
    },
    donationsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
        gap: "24px",
    },
    donationCard: {
        background: "#ffffff",
        borderRadius: "20px",
        padding: "24px",
        border: "1px solid rgba(0, 213, 99, 0.12)",
        boxShadow: "0 8px 24px rgba(0, 213, 99, 0.1)",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        transition: "all 0.3s ease",
        position: "relative",
        overflow: "hidden"
    },
    cardHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start"
    },
    foodTypeContainer: {
        display: "flex",
        alignItems: "center",
        gap: "12px"
    },
    foodIconSmall: {
        width: "40px",
        height: "40px",
        background: "#f0fdf4",
        borderRadius: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "20px"
    },
    foodTypeName: {
        fontSize: "18px",
        fontWeight: "700",
        color: "#111827"
    },
    statusTag: {
        padding: "6px 12px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "700",
        textTransform: "capitalize"
    },
    cardBody: {
        display: "flex",
        flexDirection: "column",
        gap: "12px"
    },
    detailRow: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        fontSize: "14px",
        color: "#6b7280"
    },
    cardActions: {
        display: "flex",
        gap: "12px",
        marginTop: "4px"
    },
    approveBtn: {
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        padding: "10px",
        background: "linear-gradient(135deg, #00D563 0%, #00b050 100%)",
        color: "#fff",
        border: "none",
        borderRadius: "12px",
        fontWeight: "700",
        fontSize: "13px",
        cursor: "pointer",
        boxShadow: "0 4px 12px rgba(0,213,99,0.2)"
    },
    rejectBtn: {
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        padding: "10px",
        background: "#fff",
        color: "#ef4444",
        border: "1px solid #fecaca",
        borderRadius: "12px",
        fontWeight: "700",
        fontSize: "13px",
        cursor: "pointer"
    },
    loadingState: {
        textAlign: "center",
        padding: "40px",
        color: "#6b7280"
    },
    card: {
        background: "#ffffff",
        borderRadius: "20px",
        boxShadow: "0 8px 24px rgba(0, 213, 99, 0.1)",
        border: "1px solid rgba(0, 213, 99, 0.12)",
        minHeight: "300px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
    },
    emptyState: {
        textAlign: "center",
        padding: "60px 40px",
        maxWidth: "400px"
    },
    emptyIcon: {
        width: "80px",
        height: "80px",
        background: "#f9fafb",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 24px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
    },
    emptyTitle: {
        fontSize: "20px",
        fontWeight: "700",
        color: "#111827",
        margin: "0 0 12px 0",
    },
    emptyText: {
        fontSize: "14px",
        color: "#6b7280",
        margin: 0,
        lineHeight: "1.6"
    },
    notification: {
        position: 'fixed',
        top: '24px',
        right: '24px',
        padding: '16px 24px',
        borderRadius: '16px',
        zIndex: 2000,
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
        animation: 'slideInRight 0.3s ease forwards'
    },
    notificationContent: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    notificationText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: '14px'
    },
    dialogOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.5)",
        zIndex: 1000,
        backdropFilter: "blur(4px)"
    },
    dialogContainer: {
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 1001,
        maxWidth: "480px",
        width: "90%"
    },
    dialogContent: {
        background: "#ffffff",
        borderRadius: "20px",
        padding: "32px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.1)",
        border: "1px solid #f3f4f6"
    },
    dialogIcon: {
        width: "80px",
        height: "80px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 20px",
    },
    dialogTitle: {
        fontSize: "24px",
        fontWeight: "800",
        color: "#111827",
        margin: "0 0 12px 0",
        textAlign: "center"
    },
    dialogMessage: {
        fontSize: "15px",
        color: "#6b7280",
        lineHeight: "1.6",
        margin: "0 0 28px 0",
        textAlign: "center"
    },
    dialogActions: {
        display: "flex",
        gap: "12px",
        justifyContent: "center"
    },
    dialogCancelBtn: {
        padding: "12px 28px",
        background: "#f9fafb",
        border: "1px solid #e5e7eb",
        color: "#6b7280",
        borderRadius: "12px",
        fontSize: "14px",
        fontWeight: "600",
        cursor: "pointer",
    },
    dialogConfirmBtn: {
        padding: "12px 28px",
        border: "none",
        color: "#fff",
        borderRadius: "12px",
        fontSize: "14px",
        fontWeight: "700",
        cursor: "pointer",
    },
    foodImageCircle: {
        width: "48px",
        height: "48px",
        borderRadius: "50%",
        overflow: "hidden",
        cursor: "pointer",
        border: "2px solid #f0fdf4",
        background: "#f0fdf4",
        transition: "transform 0.2s ease",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0
    },
    foodCircleImg: {
        width: "100%",
        height: "100%",
        objectFit: "cover"
    },
    foodIconCircleFallback: {
        width: "48px",
        height: "48px",
        borderRadius: "50%",
        background: "#f0fdf4",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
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
        backdropFilter: "blur(5px)"
    },
    previewModal: {
        position: "relative",
        maxWidth: "500px",
        width: "90%",
        background: "transparent",
        display: "flex",
        flexDirection: "column",
        alignItems: "center"
    },
    previewCloseBtn: {
        position: "absolute",
        top: "-50px",
        right: "0",
        background: "none",
        border: "none",
        color: "#fff",
        cursor: "pointer",
        padding: "8px"
    },
    fullPreviewImage: {
        width: "100%",
        borderRadius: "20px",
        boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
        maxHeight: "80vh",
        objectFit: "contain"
    }
};

export default FoodApprovals;
