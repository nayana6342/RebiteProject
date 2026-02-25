import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Users, Building2, Bell, Settings, Menu, Search, X, Mail, Phone, MapPin, UserCheck, Shield, Trash2, AlertTriangle, XCircle, Clock } from "lucide-react";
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

  @keyframes centeredFadeInUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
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

  .user-card-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
    z-index: 1;
  }

  .user-card-enhanced::before {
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

  .user-card-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .user-card-enhanced:hover {
    transform: translateY(-4px) scale(1.01);
    box-shadow: 0 12px 32px rgba(0, 213, 99, 0.2), 0 0 20px rgba(0, 213, 99, 0.1) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .user-card-enhanced:hover .card-avatar {
    transform: scale(1.05) rotate(3deg);
    box-shadow: 0 8px 24px rgba(0, 213, 99, 0.2) !important;
  }

  .card-avatar {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .info-row {
    transition: all 0.2s ease;
  }

  .info-row:hover {
    transform: translateX(4px);
    color: #00D563 !important;
  }

  .action-btn-enhanced {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .action-btn-enhanced:hover {
    transform: scale(1.1);
    color: #00D563 !important;
  }

  .delete-btn-enhanced:hover {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
    color: white !important;
    box-shadow: 0 8px 16px rgba(239, 68, 68, 0.3) !important;
  }

  .floating-shape {
    animation: float 6s ease-in-out infinite;
  }

  .search-input-enhanced:focus {
    border-color: #00D563 !important;
    box-shadow: 0 0 0 4px rgba(0, 213, 99, 0.1) !important;
  }

  .status-badge:hover {
    transform: scale(1.05);
  }

  .dialog-content {
    animation: centeredFadeInUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
  }

  .notification {
    animation: slideInRight 0.3s ease;
  }

  .loading-spinner {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
`;

function ManageUsersPage() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("donors");
    const [searchQuery, setSearchQuery] = useState("");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [deleteDialog, setDeleteDialog] = useState({ show: false, user: null });
    const [rejectionReason, setRejectionReason] = useState("Invalid Aadhaar");
    const [notification, setNotification] = useState({ show: false, message: '', type: '' });
    const navigate = useNavigate();

    const REJECTION_REASONS = [
        "Invalid Aadhaar",
        "Incomplete Information",
        "Duplicate Account",
        "Other"
    ];

    const handleNavigation = (page) => {
        setSidebarOpen(false);
        if (page === 'overview') navigate('/admin-dashboard');
        else if (page === 'manage-users') navigate('/manage-users');
        else if (page === 'approve-users') navigate('/approve-users');
        else if (page === 'food-approvals') navigate('/food-approvals');
        else if (page === 'assign-ngos') navigate('/assign-ngos');
        else if (page === 'donations') navigate('/admin-donations');
        else if (page === 'reports') navigate('/system-reports');
        else navigate('/admin-dashboard');
    };

    const showNotification = (message, type) => {
        setNotification({ show: true, message, type });
        setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
    };

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            setError("");
            try {
                const response = await fetch('http://127.0.0.1:8000/api/all-users/', {
                    headers: {
                        'Authorization': `Token ${localStorage.getItem('authToken')}`
                    }
                });

                if (response.status === 401) {
                    localStorage.removeItem('authToken');
                    navigate('/login');
                    return;
                }

                if (!response.ok) {
                    throw new Error('Failed to fetch users');
                }
                const data = await response.json();
                setUsers(data);
            } catch (err) {
                setError("Could not load users. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    const handleDelete = async () => {
        if (!deleteDialog.user) return;
        try {
            const response = await fetch(`http://127.0.0.1:8000/api/reject-user/${deleteDialog.user.id}/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${localStorage.getItem('authToken')}`
                },
                body: JSON.stringify({ rejection_reason: rejectionReason })
            });

            if (response.status === 401) {
                localStorage.removeItem('authToken');
                navigate('/login');
                return;
            }

            if (response.ok) {
                setUsers(prev => prev.filter(u => u.id !== deleteDialog.user.id));
                showNotification('User blocked and removed successfully', 'success');
                setDeleteDialog({ show: false, user: null });
            } else {
                throw new Error('Failed to block user');
            }
        } catch (err) {
            showNotification('Failed to block user', 'error');
        }
    };

    const filteredUsers = users.filter(user => {

        if (activeTab === 'donors' && user.role !== 'donor') return false;
        if (activeTab === 'ngos' && user.role !== 'ngo') return false;

        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
            (user.first_name + ' ' + user.last_name).toLowerCase().includes(q) ||
            (user.email || '').toLowerCase().includes(q) ||
            (user.organization_name || '').toLowerCase().includes(q)
        );
    });

    return (
        <div style={styles.container}>
            <style>{premiumAdminStyles}</style>

            { }
            {deleteDialog.show && (
                <div style={styles.dialogOverlay}>
                    <div className="dialog-content" style={styles.dialogContent}>
                        <div style={styles.dialogIcon}>
                            <AlertTriangle size={32} color="#ef4444" strokeWidth={2.5} />
                        </div>
                        <h3 style={styles.dialogTitle}>Block & Remove User?</h3>
                        <p style={styles.dialogMessage}>
                            Select a reason for blocking <b>{deleteDialog.user?.first_name} {deleteDialog.user?.last_name}</b>.
                            This will revoke their access but allow them to re-register later.
                        </p>

                        <div style={{ marginBottom: '24px', textAlign: 'left' }}>
                            <label style={styles.dropdownLabel}>Rejection Reason</label>
                            <select
                                style={styles.dropdown}
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                            >
                                {REJECTION_REASONS.map(reason => (
                                    <option key={reason} value={reason}>{reason}</option>
                                ))}
                            </select>
                        </div>

                        <div style={styles.dialogActions}>
                            <button
                                style={styles.dialogCancelBtn}
                                onClick={() => setDeleteDialog({ show: false, user: null })}
                            >
                                Cancel
                            </button>
                            <button
                                style={styles.dialogDeleteBtn}
                                onClick={handleDelete}
                            >
                                <Trash2 size={16} style={{ marginRight: '8px' }} />
                                Confirm Block
                            </button>
                        </div>
                    </div>
                </div>
            )}

            { }
            {notification.show && (
                <div className="notification" style={{
                    ...styles.notification,
                    borderColor: notification.type === 'success' ? '#00D563' : '#ef4444',
                    background: notification.type === 'success'
                        ? 'linear-gradient(135deg, rgba(0, 213, 99, 0.95) 0%, rgba(5, 150, 105, 0.95) 100%)'
                        : 'linear-gradient(135deg, rgba(239, 68, 68, 0.95) 0%, rgba(220, 38, 38, 0.95) 100%)'
                }}>
                    <span style={{ color: '#fff', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {notification.type === 'success' ? '✓' : '⚠'} {notification.message}
                    </span>
                </div>
            )}

            <Sidebar
                activePage="manage-users"
                onNavigate={handleNavigation}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            <div style={styles.main}>
                <AdminHeader
                    title="Manage Users"
                    subtitle="View and manage all registered Donors and NGOs"
                    onMenuClick={() => setSidebarOpen(true)}
                />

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
                        <div style={styles.controlsSection}>
                            <div style={styles.searchContainer}>
                                <Search size={20} color="#9ca3af" style={styles.searchIcon} />
                                <input
                                    type="text"
                                    placeholder="Search by name, email, or organization..."
                                    className="search-input-enhanced"
                                    style={styles.searchInput}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                {searchQuery && (
                                    <button
                                        className="action-btn-enhanced"
                                        style={styles.clearSearchBtn}
                                        onClick={() => setSearchQuery('')}
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>

                            <div style={styles.tabsContainer}>
                                <button
                                    className={`tab ${activeTab === "donors" ? 'tab-active' : ''}`}
                                    style={{ ...styles.tab, ...(activeTab === "donors" ? styles.tabActive : {}) }}
                                    onClick={() => setActiveTab("donors")}
                                >
                                    <Users size={18} strokeWidth={2.5} />
                                    <span>Donors</span>
                                    {activeTab === "donors" && (
                                        <div style={styles.tabBadge}>
                                            {users.filter(u => u.role === 'donor').length}
                                        </div>
                                    )}
                                </button>
                                <button
                                    className={`tab ${activeTab === "ngos" ? 'tab-active' : ''}`}
                                    style={{ ...styles.tab, ...(activeTab === "ngos" ? styles.tabActive : {}) }}
                                    onClick={() => setActiveTab("ngos")}
                                >
                                    <Building2 size={18} strokeWidth={2.5} />
                                    <span>NGOs</span>
                                    {activeTab === "ngos" && (
                                        <div style={styles.tabBadge}>
                                            {users.filter(u => u.role === 'ngo').length}
                                        </div>
                                    )}
                                </button>
                            </div>
                        </div>

                        { }
                        <div style={styles.listContainer}>
                            {loading && (
                                <div style={styles.loadingState}>
                                    <div className="loading-spinner" style={styles.loadingSpinner}></div>
                                    <p style={{ marginTop: "16px", color: "#6b7280", fontWeight: "600", fontSize: "15px" }}>Loading users...</p>
                                </div>
                            )}

                            {error && (
                                <div style={styles.errorState}>
                                    <div style={styles.errorIcon}>
                                        <XCircle size={48} color="#ef4444" strokeWidth={2} />
                                    </div>
                                    <h3 style={styles.errorTitle}>Error Loading Users</h3>
                                    <p style={styles.errorMessage}>{error}</p>
                                </div>
                            )}

                            {!loading && !error && filteredUsers.length === 0 && (
                                <div style={styles.emptyState}>
                                    <div className="empty-icon" style={styles.emptyIcon}>
                                        <Shield size={64} color="#00D563" strokeWidth={2} />
                                    </div>
                                    <h3 style={styles.emptyTitle}>No {activeTab} found</h3>
                                    <p style={styles.emptyText}>No approved {activeTab} match your search criteria.</p>
                                </div>
                            )}

                            {!loading && !error && filteredUsers.length > 0 && (
                                <div style={styles.grid}>
                                    {filteredUsers.map((user, index) => (
                                        <div key={user.id} className="user-card-enhanced" style={{
                                            ...styles.card,
                                            animationDelay: `${index * 0.05}s`
                                        }}>
                                            <div style={{ ...styles.cardHeader, position: 'relative', zIndex: 2 }}>
                                                <div className="card-avatar" style={{
                                                    ...styles.avatar,
                                                    background: user.role === 'donor'
                                                        ? 'linear-gradient(135deg, #00D563 0%, #059669 100%)'
                                                        : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
                                                }}>
                                                    {user.first_name ? user.first_name[0].toUpperCase() : 'U'}
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <h3 style={styles.userName}>
                                                        {user.first_name} {user.last_name}
                                                    </h3>
                                                    <span style={styles.userEmail}>{user.email}</span>
                                                </div>
                                            </div>

                                            <div style={{ ...styles.cardBody, position: 'relative', zIndex: 2 }}>
                                                <div className="info-row" style={styles.infoRow}>
                                                    <Phone size={14} color="#00D563" strokeWidth={2.5} />
                                                    <span>{user.phone || 'N/A'}</span>
                                                </div>
                                                <div className="info-row" style={styles.infoRow}>
                                                    <MapPin size={14} color="#00D563" strokeWidth={2.5} />
                                                    <span style={styles.addressText}>{user.address || 'N/A'}</span>
                                                </div>

                                                {user.role === 'donor' && user.aadhaar && (
                                                    <div className="info-row" style={styles.infoRow}>
                                                        <Shield size={14} color="#00D563" strokeWidth={2.5} />
                                                        <span>Aadhaar: {user.aadhaar}</span>
                                                    </div>
                                                )}

                                                {user.role === 'ngo' && user.organization_name && (
                                                    <div className="info-row" style={styles.infoRow}>
                                                        <Building2 size={14} color="#00D563" strokeWidth={2.5} />
                                                        <span>Org: {user.organization_name}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div style={{ ...styles.cardFooter, position: 'relative', zIndex: 2 }}>
                                                <div className="status-badge" style={{
                                                    ...styles.statusBadge,
                                                    background: !user.is_active
                                                        ? 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)'
                                                        : (!user.is_approved
                                                            ? 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)'
                                                            : 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)'),
                                                    color: !user.is_active ? '#ef4444' : (!user.is_approved ? '#f59e0b' : '#00D563'),
                                                    border: `2px solid ${!user.is_active ? '#fee2e2' : (!user.is_approved ? '#fef3c7' : '#d1fae5')}`
                                                }}>
                                                    {!user.is_active ? (
                                                        <><XCircle size={14} strokeWidth={2.5} /> Blocked</>
                                                    ) : !user.is_approved ? (
                                                        <><Clock size={14} strokeWidth={2.5} /> Pending</>
                                                    ) : (
                                                        <><UserCheck size={14} strokeWidth={2.5} /> Approved</>
                                                    )}
                                                </div>

                                                {user.is_active && (
                                                    <button
                                                        className="action-btn-enhanced delete-btn-enhanced"
                                                        style={styles.deleteBtn}
                                                        onClick={() => setDeleteDialog({ show: true, user })}
                                                        title="Block & Remove User"
                                                    >
                                                        <Trash2 size={16} strokeWidth={2.5} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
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
        position: 'relative'
    },
    main: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        width: "100%",
        height: "100vh"
    },
    content: {
        flex: 1,
        padding: "32px 40px 40px 40px",
        overflowY: "auto",
        background: "transparent"
    },
    controlsSection: {
        display: "flex",
        justifyContent: "space-between",
        marginBottom: "32px",
        gap: "24px",
        flexWrap: "wrap"
    },
    searchContainer: {
        position: "relative",
        flex: 1,
        minWidth: "320px",
        maxWidth: "550px"
    },
    searchIcon: {
        position: "absolute",
        left: "20px",
        top: "50%",
        transform: "translateY(-50%)",
        pointerEvents: "none"
    },
    searchInput: {
        width: "100%",
        padding: "16px 56px",
        background: "#ffffff",
        border: "2px solid #e5e7eb",
        borderRadius: "16px",
        color: "#111827",
        fontSize: "14px",
        fontWeight: "500",
        outline: "none",
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
        fontFamily: "'Outfit', sans-serif"
    },
    clearSearchBtn: {
        position: "absolute",
        right: "16px",
        top: "50%",
        transform: "translateY(-50%)",
        background: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
        border: "none",
        color: "#6b7280",
        cursor: "pointer",
        padding: "8px",
        borderRadius: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
    },
    tabsContainer: {
        display: "flex",
        gap: "12px",
        background: "#ffffff",
        padding: "8px",
        borderRadius: "16px",
        border: "2px solid #e5e7eb",
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
    },
    tab: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "12px 28px",
        background: "transparent",
        border: "none",
        color: "#6b7280",
        fontSize: "14px",
        fontWeight: "700",
        cursor: "pointer",
        borderRadius: "12px",
        fontFamily: "'Outfit', sans-serif",
        letterSpacing: "0.3px"
    },
    tabActive: {
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        color: "#00D563",
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.15)"
    },
    tabBadge: {
        background: "#00D563",
        color: "#fff",
        fontSize: "11px",
        fontWeight: "800",
        padding: "4px 10px",
        borderRadius: "8px",
        minWidth: "24px",
        textAlign: "center",
        boxShadow: "0 2px 8px rgba(0, 213, 99, 0.3)"
    },
    listContainer: {
        width: "100%"
    },
    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
        gap: "28px"
    },
    card: {
        background: "#ffffff",
        borderRadius: "24px",
        border: "1px solid rgba(0, 213, 99, 0.12)",
        padding: "28px",
        boxShadow: "0 8px 24px rgba(0, 213, 99, 0.1)",
        position: "relative",
        overflow: "hidden"
    },
    cardHeader: {
        display: "flex",
        alignItems: "center",
        gap: "18px",
        marginBottom: "24px",
        paddingBottom: "20px",
        borderBottom: "2px solid #f3f4f6"
    },
    avatar: {
        width: "56px",
        height: "56px",
        borderRadius: "16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontSize: "24px",
        fontWeight: "800",
        boxShadow: "0 8px 24px rgba(0, 213, 99, 0.25)",
        flexShrink: 0,
        letterSpacing: "-1px"
    },
    userName: {
        fontSize: "17px",
        fontWeight: "800",
        color: "#111827",
        margin: "0 0 6px 0",
        letterSpacing: "-0.3px"
    },
    userEmail: {
        fontSize: "13px",
        color: "#6b7280",
        display: "block",
        fontWeight: "500"
    },
    cardBody: {
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        marginBottom: "20px"
    },
    infoRow: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        color: "#4b5563",
        fontSize: "14px",
        fontWeight: "600",
        padding: "8px 12px",
        borderRadius: "10px",
        background: "#f9fafb"
    },
    addressText: {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        maxWidth: "100%"
    },
    cardFooter: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: "20px",
        borderTop: "2px solid #f3f4f6"
    },
    statusBadge: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 16px",
        borderRadius: "12px",
        fontSize: "12px",
        fontWeight: "800",
        letterSpacing: "0.5px",
        textTransform: "uppercase",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
    },
    deleteBtn: {
        padding: "10px",
        background: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
        border: "2px solid #fee2e2",
        borderRadius: "12px",
        color: "#ef4444",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 12px rgba(239, 68, 68, 0.1)"
    },
    approveBtn: {
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        border: "2px solid #a7f3d0",
        borderRadius: "12px",
        color: "#00D563",
        cursor: "pointer",
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.15)",
        fontFamily: "'Outfit', sans-serif"
    },
    rejectBtn: {
        background: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
        border: "2px solid #fecaca",
        borderRadius: "12px",
        color: "#ef4444",
        cursor: "pointer",
        boxShadow: "0 4px 12px rgba(239, 68, 68, 0.15)",
        fontFamily: "'Outfit', sans-serif"
    },
    loadingState: {
        padding: "100px",
        textAlign: "center",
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
        boxShadow: "0 8px 24px rgba(0, 213, 99, 0.3)"
    },
    errorState: {
        textAlign: "center",
        padding: "100px 40px",
        maxWidth: "500px",
        margin: "0 auto"
    },
    errorIcon: {
        width: "96px",
        height: "96px",
        background: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 24px",
        boxShadow: "0 8px 24px rgba(239, 68, 68, 0.15)"
    },
    errorTitle: {
        fontSize: "24px",
        fontWeight: "800",
        color: "#111827",
        margin: "0 0 12px 0",
        letterSpacing: "-0.5px"
    },
    errorMessage: {
        fontSize: "15px",
        color: "#ef4444",
        margin: 0,
        lineHeight: "1.6",
        fontWeight: "600"
    },
    emptyState: {
        textAlign: "center",
        padding: "100px 40px",
        maxWidth: "500px",
        margin: "0 auto"
    },
    emptyIcon: {
        width: "120px",
        height: "120px",
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 32px",
        boxShadow: "0 12px 32px rgba(0, 213, 99, 0.2)"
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
        lineHeight: "1.6",
        fontWeight: "500"
    },

    notification: {
        position: 'fixed',
        top: '24px',
        right: '24px',
        padding: '18px 28px',
        borderRadius: '16px',
        border: '2px solid',
        zIndex: 2000,
        boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
        backdropFilter: 'blur(12px)'
    },

    dialogOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.6)",
        zIndex: 1000,
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px"
    },
    dialogContent: {
        className: "dialog-content",
        background: "#ffffff",
        borderRadius: "24px",
        padding: "36px",
        boxShadow: "0 24px 64px rgba(0,0,0,0.2)",
        border: "2px solid #f3f4f6",
        maxWidth: "460px",
        width: "100%",
        textAlign: "center"
    },
    dropdownLabel: {
        display: "block",
        fontSize: "13px",
        fontWeight: "700",
        color: "#4b5563",
        marginBottom: "10px",
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        textAlign: "left"
    },
    dropdown: {
        width: "100%",
        padding: "14px 16px",
        borderRadius: "12px",
        border: "2px solid #e5e7eb",
        fontSize: "14px",
        color: "#1f2937",
        outline: "none",
        background: "#fff",
        fontFamily: "'Outfit', sans-serif",
        fontWeight: "600",
        cursor: "pointer",
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
    },
    dialogIcon: {
        width: "80px",
        height: "80px",
        borderRadius: "50%",
        background: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 24px",
        boxShadow: "0 8px 24px rgba(239, 68, 68, 0.2)"
    },
    dialogTitle: {
        fontSize: "26px",
        fontWeight: "900",
        color: "#111827",
        margin: "0 0 16px 0",
        letterSpacing: "-0.5px"
    },
    dialogMessage: {
        fontSize: "15px",
        color: "#6b7280",
        lineHeight: "1.7",
        margin: "0 0 32px 0",
        fontWeight: "500"
    },
    dialogActions: {
        display: "flex",
        gap: "16px",
        justifyContent: "center"
    },
    dialogCancelBtn: {
        padding: "14px 28px",
        background: "linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)",
        border: "2px solid #e5e7eb",
        borderRadius: "14px",
        color: "#6b7280",
        fontSize: "14px",
        fontWeight: "700",
        cursor: "pointer",
        flex: 1,
        fontFamily: "'Outfit', sans-serif",
        transition: "all 0.3s ease",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px"
    },
    dialogDeleteBtn: {
        padding: "14px 28px",
        background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
        border: "none",
        borderRadius: "14px",
        color: "#fff",
        fontSize: "14px",
        fontWeight: "800",
        cursor: "pointer",
        boxShadow: "0 8px 24px rgba(239, 68, 68, 0.3)",
        flex: 1,
        fontFamily: "'Outfit', sans-serif",
        transition: "all 0.3s ease",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px"
    }
};

export default ManageUsersPage;