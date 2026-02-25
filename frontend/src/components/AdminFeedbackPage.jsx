import { useState, useEffect } from 'react';
import { CheckCircle, Trash2, Star, MessageSquare, Filter, Clock, CheckCircle2, AlertCircle, Search, X, Users } from 'lucide-react';
import Sidebar from './Sidebar';
import AdminHeader from './AdminHeader';
import { useNavigate } from 'react-router-dom';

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

  .feedback-card-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
    z-index: 1;
  }

  .feedback-card-enhanced::before {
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

  .feedback-card-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .feedback-card-enhanced:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0, 213, 99, 0.2) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .filter-tab-enhanced:hover:not(.active) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 213, 99, 0.15);
  }

  .floating-shape {
    animation: float 6s ease-in-out infinite;
  }

  .pulse-animation {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  .approve-btn-enhanced:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 24px rgba(0, 213, 99, 0.4) !important;
  }

  .delete-btn-enhanced:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 16px rgba(239, 68, 68, 0.2) !important;
  }

  .search-input-enhanced:focus {
    box-shadow: 0 0 0 4px rgba(0, 213, 99, 0.1), 0 8px 20px rgba(0, 0, 0, 0.1) !important;
    border-color: #00D563 !important;
  }

  .dialog-content-enhanced {
    animation: centeredFadeInUp 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
  }
`;

const AdminFeedbackPage = () => {
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState("");
    const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0 });
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState({ show: false, feedbackId: null });
    const navigate = useNavigate();

    useEffect(() => {
        fetchFeedback();
    }, [filter]);

    const fetchFeedback = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://127.0.0.1:8000/api/admin/feedback/?status=${filter}`, {
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`
                }
            });

            if (response.status === 401) {
                localStorage.removeItem('authToken');
                navigate('/login');
                return;
            }

            if (response.ok) {
                const data = await response.json();
                setFeedbacks(data.feedbacks);
                setStats({
                    total: data.total,
                    pending: data.pending,
                    approved: data.approved
                });
            }
        } catch (err) {
            console.error('Error fetching feedback:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (feedbackId) => {
        try {
            const response = await fetch(`http://127.0.0.1:8000/api/admin/feedback/${feedbackId}/approve/`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`
                }
            });

            if (response.ok) {
                fetchFeedback();
            }
        } catch (err) {
            console.error('Error approving feedback:', err);
        }
    };

    const handleDelete = (feedbackId) => {
        setDeleteDialog({ show: true, feedbackId });
    };

    const confirmDelete = async () => {
        const feedbackId = deleteDialog.feedbackId;
        try {
            const response = await fetch(`http://127.0.0.1:8000/api/admin/feedback/${feedbackId}/delete/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Token ${localStorage.getItem('authToken')}`
                }
            });

            if (response.ok) {
                setDeleteDialog({ show: false, feedbackId: null });
                fetchFeedback();
            }
        } catch (err) {
            console.error('Error deleting feedback:', err);
        }
    };

    const handleNavigation = (page) => {
        setSidebarOpen(false);
        if (page === 'overview') return navigate('/admin-dashboard');
        if (page === 'manage-users') return navigate('/manage-users');
        if (page === 'approve-users') return navigate('/approve-users');
        if (page === 'food-approvals') return navigate('/food-approvals');
        if (page === 'assign-ngos') return navigate('/assign-ngos');
        if (page === 'donations') return navigate('/admin-donations');
        if (page === 'reports') return navigate('/system-reports');
        if (page === 'content-management') return navigate('/admin-content');
        if (page === 'feedback') return navigate('/admin/feedback');
        return navigate('/admin-dashboard');
    };

    return (
        <div style={styles.container}>
            <style>{premiumAdminStyles}</style>
            <Sidebar activePage="feedback" onNavigate={handleNavigation} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            <div style={styles.main}>
                <AdminHeader
                    title="User Feedback"
                    subtitle="Manage testimonials and reviews from users"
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

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        { }
                        <div style={styles.statsGrid}>
                            <div className="stat-card-enhanced" style={{ ...styles.statCard, ...styles.statCardBlue }}>
                                <div style={{ ...styles.statHeader, position: 'relative', zIndex: 2 }}>
                                    <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)", position: 'relative', zIndex: 2 }}>
                                        <MessageSquare size={28} color="#3b82f6" strokeWidth={2.5} />
                                    </div>
                                    <div style={{ ...styles.statBadge, background: "#eff6ff", color: "#2563eb", position: 'relative', zIndex: 2 }}>
                                        <span>Total</span>
                                    </div>
                                </div>
                                <div style={{ ...styles.statContent, position: 'relative', zIndex: 2 }}>
                                    <div style={styles.statLabel}>Total Reviews</div>
                                    <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.total}</div>
                                </div>
                            </div>

                            <div className="stat-card-enhanced" style={{ ...styles.statCard, ...styles.statCardOrange }}>
                                <div style={{ ...styles.statHeader, position: 'relative', zIndex: 2 }}>
                                    <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)", position: 'relative', zIndex: 2 }}>
                                        <Clock size={28} color="#f59e0b" strokeWidth={2.5} />
                                    </div>
                                    <div style={{ ...styles.statBadge, background: "#fffbeb", color: "#d97706", position: 'relative', zIndex: 2 }}>
                                        <span>Pending</span>
                                    </div>
                                </div>
                                <div style={{ ...styles.statContent, position: 'relative', zIndex: 2 }}>
                                    <div style={styles.statLabel}>Awaiting Approval</div>
                                    <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.pending}</div>
                                </div>
                            </div>

                            <div className="stat-card-enhanced" style={{ ...styles.statCard, ...styles.statCardGreen }}>
                                <div style={{ ...styles.statHeader, position: 'relative', zIndex: 2 }}>
                                    <div style={{ ...styles.statIconContainer, background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)", position: 'relative', zIndex: 2 }}>
                                        <CheckCircle2 size={28} color="#059669" strokeWidth={2.5} />
                                    </div>
                                    <div style={{ ...styles.statBadge, background: "#ecfdf5", color: "#059669", position: 'relative', zIndex: 2 }}>
                                        <span>Live</span>
                                    </div>
                                </div>
                                <div style={{ ...styles.statContent, position: 'relative', zIndex: 2 }}>
                                    <div style={styles.statLabel}>Published</div>
                                    <div style={{ ...styles.statValue, background: "linear-gradient(135deg, #059669 0%, #00D563 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{stats.approved}</div>
                                </div>
                            </div>
                        </div>

                        { }
                        <div style={styles.filterSection}>
                            <div style={styles.filterLeft}>
                                <div style={styles.searchContainer}>
                                    <Search size={20} color="#a8b3c1" style={styles.searchIcon} />
                                    <input
                                        type="text"
                                        placeholder="Search by name or feedback message..."
                                        style={styles.searchInput}
                                        className="search-input-enhanced"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    {searchQuery && (
                                        <button
                                            style={styles.clearSearchBtn}
                                            onClick={() => setSearchQuery('')}
                                        >
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div style={styles.filterRight}>
                                <div style={styles.filterTabs}>
                                    <button
                                        className="filter-tab-enhanced"
                                        style={{ ...styles.filterTab, ...(filter === "all" ? styles.filterTabActive : {}) }}
                                        onClick={() => setFilter("all")}
                                    >
                                        <Users size={18} />
                                        <span>All</span>
                                    </button>
                                    <button
                                        className="filter-tab-enhanced"
                                        style={{ ...styles.filterTab, ...(filter === "pending" ? styles.filterTabActive : {}) }}
                                        onClick={() => setFilter("pending")}
                                    >
                                        <Clock size={18} />
                                        <span>Pending</span>
                                    </button>
                                    <button
                                        className="filter-tab-enhanced"
                                        style={{ ...styles.filterTab, ...(filter === "approved" ? styles.filterTabActive : {}) }}
                                        onClick={() => setFilter("approved")}
                                    >
                                        <CheckCircle2 size={18} />
                                        <span>Approved</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        { }
                        <div style={styles.feedbackList}>
                            {loading ? (
                                <div style={styles.loadingState}>
                                    <div style={styles.loadingSpinner} className="pulse-animation"></div>
                                    <p style={{ marginTop: "16px", color: "#6b7280", fontWeight: "500" }}>Loading feedback...</p>
                                </div>
                            ) : feedbacks.filter(f => {
                                const q = searchQuery.toLowerCase().trim();
                                if (!q) return true;
                                return (f.user_name || '').toLowerCase().includes(q) ||
                                    (f.message || '').toLowerCase().includes(q) ||
                                    (f.organization || '').toLowerCase().includes(q);
                            }).length === 0 ? (
                                <div style={styles.emptyState}>
                                    <div style={styles.emptyIcon}>
                                        <Search size={48} color="#00D563" strokeWidth={2} />
                                    </div>
                                    <h3 style={styles.emptyTitle}>No Results Found</h3>
                                    <p style={styles.emptyText}>No feedback matches your search "{searchQuery}".</p>
                                </div>
                            ) : (
                                feedbacks.filter(f => {
                                    const q = searchQuery.toLowerCase().trim();
                                    if (!q) return true;
                                    return (f.user_name || '').toLowerCase().includes(q) ||
                                        (f.message || '').toLowerCase().includes(q) ||
                                        (f.organization || '').toLowerCase().includes(q);
                                }).map((feedback) => (
                                    <div key={feedback.id} className="feedback-card-enhanced" style={styles.feedbackCard}>
                                        <div style={styles.feedbackHeader}>
                                            <div style={styles.userInfo}>
                                                {feedback.user_profile_picture ? (
                                                    <img
                                                        src={feedback.user_profile_picture}
                                                        alt={feedback.user_name}
                                                        style={styles.avatar}
                                                    />
                                                ) : (
                                                    <div style={styles.avatarPlaceholder}>
                                                        {feedback.user_name?.substring(0, 2).toUpperCase()}
                                                    </div>
                                                )}
                                                <div>
                                                    <div style={styles.userName}>{feedback.user_name}</div>
                                                    <div style={styles.userRole}>
                                                        {feedback.role_display && feedback.organization
                                                            ? `${feedback.role_display}, ${feedback.organization}`
                                                            : feedback.role_display || feedback.organization || 'User'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={styles.statusBadge}>
                                                {feedback.is_approved ? (
                                                    <span style={styles.approvedBadge}>
                                                        <CheckCircle size={14} /> Approved
                                                    </span>
                                                ) : (
                                                    <span style={styles.pendingBadge}>
                                                        <Clock size={14} /> Pending
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div style={styles.feedbackContent}>
                                            <div style={styles.rating}>
                                                {[...Array(5)].map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        size={16}
                                                        fill={i < feedback.rating ? '#fbbf24' : 'none'}
                                                        color={i < feedback.rating ? '#fbbf24' : '#d1d5db'}
                                                    />
                                                ))}
                                            </div>
                                            <p style={styles.message}>"{feedback.message}"</p>
                                            <div style={styles.timestamp}>
                                                Submitted on {new Date(feedback.created_at).toLocaleDateString()} at {new Date(feedback.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>

                                        <div style={styles.actions}>
                                            {!feedback.is_approved && (
                                                <button
                                                    className="approve-btn-enhanced"
                                                    style={styles.approveBtn}
                                                    onClick={() => handleApprove(feedback.id)}
                                                >
                                                    <CheckCircle size={18} />
                                                    Approve Feedback
                                                </button>
                                            )}
                                            <button
                                                className="delete-btn-enhanced"
                                                style={styles.deleteBtn}
                                                onClick={() => handleDelete(feedback.id)}
                                            >
                                                <Trash2 size={18} />
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
            {/* Custom Delete Dialog */}
            {deleteDialog.show && (
                <>
                    <div style={styles.dialogOverlay} onClick={() => setDeleteDialog({ show: false, feedbackId: null })} />
                    <div className="dialog-content-enhanced" style={styles.dialogContainer}>
                        <div style={styles.dialogContent}>
                            <div style={styles.dialogIcon}>
                                <Trash2 size={40} color="#ef4444" strokeWidth={2.5} />
                            </div>
                            <h3 style={styles.dialogTitle}>Delete Feedback?</h3>
                            <p style={styles.dialogMessage}>
                                Are you sure you want to permanently delete this feedback? This action cannot be undone.
                            </p>
                            <div style={styles.dialogActions}>
                                <button
                                    style={styles.dialogConfirmBtn}
                                    onClick={confirmDelete}
                                >
                                    Yes, Delete
                                </button>
                                <button
                                    style={styles.dialogCancelBtn}
                                    onClick={() => setDeleteDialog({ show: false, feedbackId: null })}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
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
        overflow: "hidden",
        width: "100%",
        height: "100vh"
    },
    content: {
        flex: 1,
        overflowY: "auto",
        padding: "32px 40px 40px 40px",
        background: "transparent"
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
    },
    statCard: {
        background: "#ffffff",
        padding: "28px",
        borderRadius: "24px",
        boxShadow: "0 8px 24px rgba(0, 213, 99, 0.1)",
        border: "1px solid rgba(0, 213, 99, 0.12)",
        transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        position: "relative",
        overflow: "hidden"
    },
    statCardBlue: {
        background: "linear-gradient(135deg, #ffffff 0%, #fcfdff 100%)",
    },
    statCardOrange: {
        background: "linear-gradient(135deg, #ffffff 0%, #fffefb 100%)",
    },
    statCardGreen: {
        background: "linear-gradient(135deg, #ffffff 0%, #fcfffe 100%)",
    },
    statHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "20px"
    },
    statIconContainer: {
        width: "64px",
        height: "64px",
        borderRadius: "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxShadow: "0 8px 16px rgba(0, 0, 0, 0.08)"
    },
    statBadge: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: "6px 12px",
        borderRadius: "12px",
        fontSize: "12px",
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: "0.5px"
    },
    statContent: {
        flex: 1
    },
    statLabel: {
        fontSize: "13px",
        color: "#9ca3af",
        marginBottom: "8px",
        fontWeight: "700",
        letterSpacing: "1px",
        textTransform: "uppercase"
    },
    statValue: {
        fontSize: "42px",
        fontWeight: "900",
        color: "#111827",
        marginBottom: "0",
        letterSpacing: "-2px",
        lineHeight: "1"
    },
    filterSection: {
        display: "flex",
        gap: "20px",
        marginBottom: "32px",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        position: 'relative',
        zIndex: 10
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
        left: "20px",
        top: "50%",
        transform: "translateY(-50%)",
        pointerEvents: "none"
    },
    searchInput: {
        width: "100%",
        padding: "16px 54px 16px 54px",
        background: "#ffffff",
        border: "2px solid #e5e7eb",
        borderRadius: "16px",
        color: "#111827",
        fontSize: "15px",
        outline: "none",
        transition: "all 0.3s ease",
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
        fontFamily: "'Outfit', sans-serif",
        fontWeight: "500"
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
    filterRight: {
        display: "flex",
        gap: "12px"
    },
    sectionHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "24px",
        flexWrap: "wrap",
        gap: "16px"
    },
    sectionTitle: {
        fontSize: "28px",
        fontWeight: "800",
        color: "#111827",
        margin: "0",
        letterSpacing: "-1px"
    },
    filterTabs: {
        display: "flex",
        gap: "10px",
        background: "#ffffff",
        padding: "8px",
        borderRadius: "16px",
        border: "1px solid #f3f4f6",
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
    },
    filterTab: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "12px 24px",
        background: "transparent",
        border: "none",
        color: "#6b7280",
        fontSize: "14px",
        fontWeight: "700",
        cursor: "pointer",
        borderRadius: "12px",
        transition: "all 0.3s ease",
        whiteSpace: "nowrap",
        position: "relative",
        fontFamily: "'Outfit', sans-serif"
    },
    filterTabActive: {
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        color: "#00D563",
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.15)"
    },
    feedbackList: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
        gap: '24px'
    },
    feedbackCard: {
        background: '#ffffff',
        borderRadius: '24px',
        padding: '28px',
        boxShadow: '0 8px 24px rgba(0, 213, 99, 0.1)',
        border: '1px solid rgba(0, 213, 99, 0.12)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
    },
    feedbackHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '20px'
    },
    userInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
    },
    avatar: {
        width: '56px',
        height: '56px',
        borderRadius: '18px',
        objectFit: 'cover',
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
    },
    avatarPlaceholder: {
        width: '56px',
        height: '56px',
        borderRadius: '18px',
        background: 'linear-gradient(135deg, #00D563 0%, #059669 100%)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: '700',
        fontSize: '18px',
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.2)"
    },
    userName: {
        fontSize: '18px',
        fontWeight: '700',
        color: '#111827',
        marginBottom: '4px'
    },
    userRole: {
        fontSize: '14px',
        color: '#6b7280',
        fontWeight: '500'
    },
    statusBadge: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    },
    approvedBadge: {
        padding: '6px 14px',
        borderRadius: '12px',
        background: '#d1fae5',
        color: '#059669',
        fontSize: '13px',
        fontWeight: '700',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
    },
    pendingBadge: {
        padding: '6px 14px',
        borderRadius: '12px',
        background: '#fef3c7',
        color: '#d97706',
        fontSize: '13px',
        fontWeight: '700',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
    },
    feedbackContent: {
        marginBottom: '24px',
        background: '#f9fafb',
        padding: '20px',
        borderRadius: '16px'
    },
    rating: {
        display: 'flex',
        gap: '4px',
        marginBottom: '12px'
    },
    message: {
        fontSize: '15px',
        color: '#374151',
        lineHeight: '1.6',
        marginBottom: '12px',
        fontStyle: 'italic'
    },
    timestamp: {
        fontSize: '12px',
        color: '#9ca3af',
        fontWeight: '500'
    },
    actions: {
        display: 'flex',
        gap: '12px',
        marginTop: 'auto'
    },
    approveBtn: {
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        padding: '12px 20px',
        background: 'linear-gradient(135deg, #00D563 0%, #059669 100%)',
        color: 'white',
        border: 'none',
        borderRadius: '14px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.2)"
    },
    deleteBtn: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        padding: '12px 20px',
        background: '#fee2e2',
        color: '#dc2626',
        border: 'none',
        borderRadius: '14px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease'
    },
    loadingState: {
        gridColumn: "1 / -1",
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
        width: "48px",
        height: "48px",
        borderRadius: "50%",
        background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
    },
    emptyState: {
        gridColumn: "1 / -1",
        textAlign: "center",
        padding: "80px 40px",
        maxWidth: "400px",
        margin: "0 auto"
    },
    emptyIcon: {
        width: "96px",
        height: "96px",
        background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 24px",
        boxShadow: "0 8px 24px rgba(0, 213, 99, 0.15)"
    },
    emptyTitle: {
        fontSize: "22px",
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
    dialogOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.5)",
        zIndex: 1000,
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
    },
    dialogContainer: {
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 1001,
        maxWidth: "400px",
        width: "90%"
    },
    dialogContent: {
        background: "#ffffff",
        borderRadius: "24px",
        padding: "32px",
        boxShadow: "0 25px 70px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)",
        border: "1px solid #f3f4f6"
    },
    dialogIcon: {
        width: "72px",
        height: "72px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 16px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(239, 68, 68, 0.1) 100%)'
    },
    dialogTitle: {
        fontSize: "22px",
        fontWeight: "900",
        color: "#111827",
        margin: "0 0 12px 0",
        textAlign: "center",
        letterSpacing: "-1px"
    },
    dialogMessage: {
        fontSize: "14px",
        color: "#6b7280",
        lineHeight: "1.6",
        margin: "0 0 24px 0",
        textAlign: "center",
        fontWeight: "500"
    },
    dialogActions: {
        display: "flex",
        gap: "12px",
        justifyContent: "center"
    },
    dialogCancelBtn: {
        padding: "12px 24px",
        background: "#f9fafb",
        border: "1px solid #e5e7eb",
        color: "#6b7280",
        borderRadius: "14px",
        fontSize: "14px",
        fontWeight: "700",
        cursor: "pointer",
        transition: "all 0.3s ease",
        fontFamily: "'Outfit', sans-serif"
    },
    dialogConfirmBtn: {
        padding: "12px 24px",
        border: "none",
        color: "#fff",
        borderRadius: "14px",
        fontSize: "14px",
        fontWeight: "800",
        cursor: "pointer",
        transition: "all 0.3s ease",
        boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
        fontFamily: "'Outfit', sans-serif",
        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
    }
};

export default AdminFeedbackPage;
