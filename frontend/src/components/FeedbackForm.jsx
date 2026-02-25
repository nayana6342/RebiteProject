import React, { useState } from 'react';
import { X, Star, Send, CheckCircle, MessageSquare } from 'lucide-react';

const FeedbackForm = ({ isOpen, onClose, userRole, user }) => {
    const roleLabel = userRole === 'ngo' ? 'NGO' : userRole === 'donor' ? 'Donor' : (userRole || '');
    const orgName = user?.organization_name || user?.name || '';
    const [formData, setFormData] = useState({
        rating: 0,
        message: '',
        role_display: roleLabel,
        organization: orgName
    });
    const [hoveredRating, setHoveredRating] = useState(0);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (formData.rating === 0) {
            setError('Please select a rating');
            setLoading(false);
            return;
        }

        if (formData.message.trim().length < 10) {
            setError('Feedback message must be at least 10 characters');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('http://127.0.0.1:8000/api/feedback/submit/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${localStorage.getItem('authToken')}`
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setSuccess(true);
                setTimeout(() => {
                    onClose();
                    setSuccess(false);
                    setFormData({ rating: 0, message: '', role_display: '', organization: '' });
                }, 2500);
            } else {
                const data = await response.json();
                setError(data.message || 'Failed to submit feedback');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    if (success) {
        return (
            <div style={styles.overlay}>
                <div style={styles.successCard}>
                    <div style={styles.successIcon}>
                        <CheckCircle size={80} color="#16a34a" strokeWidth={1.5} />
                    </div>
                    <h2 style={styles.successTitle}>Thank You!</h2>
                    <p style={styles.successText}>
                        Your feedback helps us make the platform better for everyone.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.overlay} onClick={onClose}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div style={styles.modalHeader}>
                    <div style={styles.headerIcon}>
                        <MessageSquare size={18} color="#fff" strokeWidth={2.5} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <h2 style={styles.title}>Share Feedback</h2>
                        <p style={styles.subtitle}>Tell us about your experience</p>
                    </div>
                    <button style={styles.closeBtn} onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={styles.form}>
                    { }
                    <div style={styles.ratingSection}>
                        <label style={styles.label}>How would you rate us?</label>
                        <div style={styles.starContainer}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    style={styles.starBtn}
                                    onMouseEnter={() => setHoveredRating(star)}
                                    onMouseLeave={() => setHoveredRating(0)}
                                    onClick={() => setFormData({ ...formData, rating: star })}
                                >
                                    <Star
                                        size={28}
                                        fill={(hoveredRating || formData.rating) >= star ? '#f59e0b' : 'transparent'}
                                        color={(hoveredRating || formData.rating) >= star ? '#f59e0b' : '#d1d5db'}
                                        strokeWidth={1.5}
                                        style={{
                                            transform: (hoveredRating || formData.rating) >= star ? 'scale(1.1)' : 'scale(1)',
                                            transition: 'all 0.2s ease'
                                        }}
                                    />
                                </button>
                            ))}
                        </div>
                        <div style={styles.ratingLabel}>
                            {(hoveredRating || formData.rating) === 1 && 'Poor'}
                            {(hoveredRating || formData.rating) === 2 && 'Fair'}
                            {(hoveredRating || formData.rating) === 3 && 'Good'}
                            {(hoveredRating || formData.rating) === 4 && 'Very Good'}
                            {(hoveredRating || formData.rating) === 5 && 'Excellent!'}
                            {(hoveredRating || formData.rating) === 0 && 'Select a rating'}
                        </div>
                    </div>

                    { }
                    <div style={styles.formGroup}>
                        <label style={styles.label}>Your Message</label>
                        <textarea
                            style={styles.textarea}
                            placeholder="What did you like? What can we improve?"
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            maxLength={500}
                            rows={4}
                            required
                        />
                        <div style={styles.charCount}>{formData.message.length}/500</div>
                    </div>



                    {error && <div style={styles.error}>{error}</div>}

                    <button
                        type="submit"
                        style={{
                            ...styles.submitBtn,
                            background: loading ? '#9ca3af' : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                            cursor: loading ? 'not-allowed' : 'pointer'
                        }}
                        disabled={loading}
                    >
                        {loading ? (
                            'Sending...'
                        ) : (
                            <>
                                <span>Submit Feedback</span>
                                <Send size={18} />
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

const styles = {
    overlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        animation: 'fadeIn 0.3s ease-out'
    },
    modal: {
        background: '#ffffff',
        borderRadius: '18px',
        padding: '0',
        width: '90%',
        maxWidth: '400px',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.18)',
        border: '1px solid rgba(255, 255, 255, 0.4)',
        overflow: 'hidden',
        animation: 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
    },
    modalHeader: {
        padding: '16px 22px',
        background: 'linear-gradient(135deg, #fffbeb 0%, #fff7ed 100%)',
        borderBottom: '1px solid #fed7aa',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    headerIcon: {
        width: '38px',
        height: '38px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 6px 12px rgba(245, 158, 11, 0.2)'
    },
    title: {
        fontSize: '16px',
        fontWeight: '800',
        color: '#7c2d12',
        margin: 0,
        letterSpacing: '-0.3px'
    },
    subtitle: {
        fontSize: '12px',
        color: '#9a3412',
        margin: '2px 0 0 0',
        fontWeight: '500'
    },
    closeBtn: {
        background: 'rgba(255, 255, 255, 0.5)',
        border: 'none',
        borderRadius: '10px',
        width: '30px',
        height: '30px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        color: '#9a3412',
        transition: 'all 0.2s ease'
    },
    form: {
        padding: '20px 22px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
    },
    ratingSection: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
        marginBottom: '4px'
    },
    starContainer: {
        display: 'flex',
        gap: '8px',
        background: '#fffbeb',
        padding: '8px 16px',
        borderRadius: '50px',
        border: '1px solid #fef3c7'
    },
    starBtn: {
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '4px',
        outline: 'none'
    },
    ratingLabel: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#f59e0b',
        height: '20px'
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    },

    label: {
        fontSize: '13px',
        fontWeight: '700',
        color: '#374151',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    textarea: {
        padding: '10px 12px',
        border: '2px solid #e5e7eb',
        borderRadius: '12px',
        fontSize: '13px',
        fontFamily: 'inherit',
        resize: 'none',
        transition: 'all 0.3s ease',
        outline: 'none',
        background: '#fafafa',
        color: '#1f2937'
    },
    input: {
        padding: '9px 12px',
        border: '2px solid #e5e7eb',
        borderRadius: '10px',
        fontSize: '13px',
        transition: 'all 0.3s ease',
        outline: 'none',
        background: '#fafafa',
        color: '#1f2937',
        width: '100%'
    },
    charCount: {
        fontSize: '12px',
        color: '#9ca3af',
        textAlign: 'right',
        marginTop: '4px'
    },
    error: {
        background: '#fee2e2',
        color: '#dc2626',
        padding: '12px 16px',
        borderRadius: '12px',
        fontSize: '14px',
        fontWeight: '500',
        textAlign: 'center'
    },
    submitBtn: {
        color: 'white',
        border: 'none',
        borderRadius: '12px',
        padding: '11px',
        fontSize: '14px',
        fontWeight: '700',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        transition: 'all 0.3s ease',
        boxShadow: '0 6px 16px rgba(245, 158, 11, 0.25)',
        marginTop: '4px'
    },
    successCard: {
        background: 'white',
        borderRadius: '32px',
        padding: '48px',
        textAlign: 'center',
        maxWidth: '400px',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.25)',
        animation: 'scaleUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
    },
    successIcon: {
        marginBottom: '24px',
        display: 'flex',
        justifyContent: 'center',
        animation: 'bounce 0.6s ease-in-out'
    },
    successTitle: {
        fontSize: '28px',
        fontWeight: '800',
        color: '#16a34a',
        marginBottom: '12px'
    },
    successText: {
        fontSize: '16px',
        color: '#6b7280',
        lineHeight: '1.5',
        maxWidth: '280px',
        margin: '0 auto'
    }
};

export default FeedbackForm;
