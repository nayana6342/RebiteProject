import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { User, Mail, Phone, MapPin, Camera, Edit2, Save, X, CheckCircle2, Trash2, Bell, Shield, Menu, Hash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import NgoSidebar from './NgoSidebar';
import UserContext from '../contexts/UserContext';
import Cropper from 'react-easy-crop';

const enhancedStyles = `
    @keyframes slideDown {
        from {
            transform: translateY(-20px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    @keyframes fadeInUp {
        from {
            transform: translateY(20px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }

    @keyframes float {
        0%, 100% {
            transform: translateY(0px);
        }
        50% {
            transform: translateY(-20px);
        }
    }

    @keyframes fadeInScale {
        from {
            opacity: 0;
            transform: scale(0.95) translateY(-10px);
        }
        to {
            opacity: 1;
            transform: scale(1) translateY(0);
        }
    }

    @keyframes pulse {
        0%, 100% {
            opacity: 1;
        }
        50% {
            opacity: 0.6;
        }
    }

    .avatar-wrapper {
        position: relative;
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .avatar-wrapper:hover {
        transform: translateY(-4px);
    }

    .avatar-wrapper:hover .avatar-circle {
        box-shadow: 0 12px 32px rgba(22, 163, 74, 0.25);
    }

    .profile-card-animated {
        animation: fadeInUp 0.6s ease-out;
    }

    .edit-btn-enhanced:hover {
        background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
        color: #16a34a !important;
        border-color: #16a34a !important;
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(22, 163, 74, 0.2) !important;
    }

    .save-btn-enhanced:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(22, 163, 74, 0.3) !important;
    }

    .cancel-btn-enhanced:hover {
        background: #fee2e2 !important;
        transform: translateY(-2px);
    }

    .input-enhanced:focus {
        border-color: #16a34a !important;
        box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.1) !important;
    }

    .textarea-enhanced:focus {
        border-color: #16a34a !important;
        box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.1) !important;
    }

    .form-group-enhanced {
        animation: fadeInUp 0.5s ease-out;
        animation-fill-mode: both;
    }

    .avatar-edit-btn:hover {
        background: linear-gradient(135deg, #16a34a 0%, #15803d 100%) !important;
        color: #fff !important;
        transform: scale(1.1);
    }

    .photo-menu-item:hover {
        background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
        color: #16a34a !important;
    }

    .floating-shape {
        animation: float 6s ease-in-out infinite;
    }

    @keyframes glow-effect {
        0%, 100% {
            box-shadow: 0 0 15px rgba(22, 163, 74, 0.5);
        }
        50% {
            box-shadow: 0 0 25px rgba(22, 163, 74, 0.7);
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

    .ngo-avatar:hover {
        transform: scale(1.2) rotate(-10deg);
        box-shadow: 0 16px 40px rgba(22, 163, 74, 0.5) !important;
        animation: bounce 0.6s ease-in-out;
    }

    .icon-btn:hover {
        transform: scale(1.15) rotate(-5deg);
        box-shadow: 0 10px 28px rgba(22, 163, 74, 0.2) !important;
    }

    .menu-btn:hover {
        transform: scale(1.1) rotate(-8deg);
        box-shadow: 0 10px 28px rgba(22, 163, 74, 0.2) !important;
        background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%) !important;
    }

    .pulse-animation {
        animation: pulse 2s infinite;
    }

    .glow-effect {
        animation: glow-effect 2s ease-in-out infinite;
    }
`;

const NgoProfilePage = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user: contextUser, setUser: setContextUser } = useContext(UserContext);
    const [user, setUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const [image, setImage] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [showCropper, setShowCropper] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [showPhotoMenu, setShowPhotoMenu] = useState(false);

    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        address: '',
        organization_name: '',
        service_city: '',
        service_area: '',
        service_pincode: '',
        availability_status: 'available'
    });

    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const dropdownRef = useRef(null);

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

    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = enhancedStyles;
        document.head.appendChild(style);
        return () => document.head.removeChild(style);
    }, []);

    useEffect(() => {
        fetchProfile();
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

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('http://127.0.0.1:8000/api/profile/', {
                headers: { 'Authorization': `Token ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setUser(data);
                setFormData({
                    first_name: data.first_name || '',
                    last_name: data.last_name || '',
                    phone: data.phone || '',
                    address: data.address || '',
                    organization_name: data.organization_name || '',
                    service_city: data.service_city || '',
                    service_area: data.service_area || '',
                    service_pincode: data.service_pincode || '',
                    availability_status: data.availability_status || 'available'
                });
            }
        } catch (err) {
            console.error("Error fetching profile:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const onCropComplete = useCallback((_croppedArea, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                setImage(reader.result);
                setShowCropper(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const createImage = (url) =>
        new Promise((resolve, reject) => {
            const image = new Image();
            image.addEventListener('load', () => resolve(image));
            image.addEventListener('error', (error) => reject(error));
            image.setAttribute('crossOrigin', 'anonymous');
            image.src = url;
        });

    const getCroppedImg = async (imageSrc, pixelCrop) => {
        const image = await createImage(imageSrc);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = pixelCrop.width;
        canvas.height = pixelCrop.height;

        ctx.drawImage(
            image,
            pixelCrop.x,
            pixelCrop.y,
            pixelCrop.width,
            pixelCrop.height,
            0,
            0,
            pixelCrop.width,
            pixelCrop.height
        );

        return new Promise((resolve) => {
            canvas.toBlob((blob) => {
                resolve(blob);
            }, 'image/jpeg');
        });
    };

    const handleUploadCroppedImage = async () => {
        try {
            setSaving(true);
            const croppedImageBlob = await getCroppedImg(image, croppedAreaPixels);
            const uploadData = new FormData();
            uploadData.append('profile_picture', croppedImageBlob, 'profile.jpg');

            const token = localStorage.getItem('authToken');
            const response = await fetch('http://127.0.0.1:8000/api/profile/update/', {
                method: 'PATCH',
                headers: { 'Authorization': `Token ${token}` },
                body: uploadData
            });

            if (response.ok) {
                const updatedUser = await response.json();
                setUser(updatedUser);
                setContextUser({ ...contextUser, ...updatedUser });
                setShowCropper(false);
                setMessage({ type: 'success', text: 'Profile picture updated!' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            }
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Failed to upload image.' });
        } finally {
            setSaving(false);
        }
    };

    const handleDeletePhoto = async () => {
        try {
            setSaving(true);
            const token = localStorage.getItem('authToken');
            const deleteData = new FormData();
            deleteData.append('delete_photo', 'true');

            const response = await fetch('http://127.0.0.1:8000/api/profile/update/', {
                method: 'PATCH',
                headers: { 'Authorization': `Token ${token}` },
                body: deleteData
            });

            if (response.ok) {
                const updatedUser = await response.json();
                setUser(updatedUser);
                setContextUser({ ...contextUser, ...updatedUser });
                setMessage({ type: 'success', text: 'Profile picture removed.' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            }
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Failed to delete photo.' });
        } finally {
            setSaving(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const token = localStorage.getItem('authToken');
            const saveFormData = new FormData();
            Object.keys(formData).forEach(key => {
                saveFormData.append(key, formData[key]);
            });

            const response = await fetch('http://127.0.0.1:8000/api/profile/update/', {
                method: 'PATCH',
                headers: { 'Authorization': `Token ${token}` },
                body: saveFormData
            });

            if (response.ok) {
                const updatedUser = await response.json();
                setUser(updatedUser);
                setContextUser({ ...contextUser, ...updatedUser });
                setIsEditing(false);
                setMessage({ type: 'success', text: 'Profile updated successfully!' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            } else {
                setMessage({ type: 'error', text: 'Failed to update profile.' });
            }
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Failed to connect to server.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <div style={styles.loadingSpinner} className="loading-pulse"></div>
                <p style={styles.loadingText}>Loading profile...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div style={styles.loadingContainer}>
                <p style={styles.loadingText}>Failed to load profile data.</p>
                <button
                    onClick={fetchProfile}
                    style={{
                        ...styles.saveBtn,
                        marginTop: '20px'
                    }}
                >
                    Retry
                </button>
            </div>
        );
    }

    const profilePicUrl = user?.profile_picture
        ? (user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`)
        : null;

    return (
        <div style={styles.container}>
            <NgoSidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage="profile"
            />

            <div style={styles.main}>
                {}
                <div style={styles.header}>
                    <div style={styles.headerLeft}>
                        <button
                            style={styles.menuBtn}
                            onClick={() => setSidebarOpen(true)}
                            className="menu-btn"
                        >
                            <Menu size={24} />
                        </button>
                        <div>
                            <h1 style={styles.pageTitle}>NGO Profile</h1>
                            <p style={styles.pageSubtitle}>Manage your organization details and settings</p>
                        </div>
                    </div>

                    <div style={styles.headerRight}>
                        <div style={{ position: 'relative' }} ref={dropdownRef}>
                            <button
                                style={styles.iconBtn}
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="icon-btn"
                            >
                                <Bell size={20} />
                                {notifications.filter(n => !n.is_read).length > 0 && (
                                    <span style={styles.notificationBadge} className="pulse-animation">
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
                                                    {notifications.filter(n => !n.is_read).length} unread message{notifications.filter(n => !n.is_read).length > 1 ? 's' : ''}
                                                </p>
                                            )}
                                        </div>
                                        {notifications.filter(n => !n.is_read).length > 0 && (
                                            <button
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
                                                    <Bell size={32} color="#16a34a" strokeWidth={2} />
                                                </div>
                                                <p style={styles.emptyText}>No notifications yet</p>
                                                <p style={styles.emptySubtext}>You're all caught up!</p>
                                            </div>
                                        ) : (
                                            notifications.slice(0, 10).map(n => (
                                                <div
                                                    key={n.id}
                                                    style={{
                                                        ...styles.notificationItem,
                                                        background: n.is_read ? 'transparent' : 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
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
                            )}
                        </div>
                        <div
                            style={styles.userAvatar}
                            className="ngo-avatar"
                            title={user?.name || 'NGO Organization'}
                        >
                            {user && user.profile_picture ? (
                                <img
                                    src={user.profile_picture.startsWith('http') ? user.profile_picture : `http://127.0.0.1:8000${user.profile_picture}`}
                                    alt={user.name || 'NGO'}
                                    style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                />
                            ) : (
                                (user && user.first_name) ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : (user?.name?.[0]?.toUpperCase() || 'N')
                            )}
                        </div>
                    </div>
                </div>

                <div style={{
                    position: 'absolute',
                    top: '10%',
                    right: '8%',
                    width: '350px',
                    height: '350px',
                    background: 'radial-gradient(circle, rgba(22, 163, 74, 0.12) 0%, rgba(22, 163, 74, 0.04) 40%, transparent 70%)',
                    borderRadius: '50%',
                    pointerEvents: 'none',
                    zIndex: 0
                }} className="floating-shape" />
                <div
                    className="floating-shape"
                    style={{
                        position: 'absolute',
                        bottom: '10%',
                        left: '5%',
                        width: '280px',
                        height: '280px',
                        background: 'radial-gradient(circle, rgba(21, 128, 61, 0.1) 0%, rgba(21, 128, 61, 0.03) 40%, transparent 70%)',
                        borderRadius: '50%',
                        pointerEvents: 'none',
                        zIndex: 0,
                        animationDelay: '2s'
                    }}
                />

                <div style={styles.content} className="scrollbar-hide">
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        {message.text && (
                            <div style={{
                                ...styles.alert,
                                backgroundColor: message.type === 'success' ? '#f0fdf4' : '#fef2f2',
                                color: message.type === 'success' ? '#16a34a' : '#ef4444',
                                borderColor: message.type === 'success' ? '#86efac' : '#fecaca'
                            }}>
                                {message.type === 'success' ? <CheckCircle2 size={20} strokeWidth={2.5} /> : <X size={20} strokeWidth={2.5} />}
                                <span>{message.text}</span>
                            </div>
                        )}

                        <div style={styles.profileCard} className="profile-card-animated">

                            <div style={styles.banner}>
                                <div style={styles.bannerGlow}></div>
                                <div style={styles.bannerPattern}></div>
                            </div>

                            <div style={styles.profileHeader}>
                                <div style={styles.avatarContainer}>
                                    <div style={styles.avatarWrapper} className="avatar-wrapper">
                                        <div
                                            style={styles.avatarCircle}
                                            className="avatar-circle"
                                            onClick={() => profilePicUrl && setShowPreview(true)}
                                            title={profilePicUrl ? "Click to view" : "Profile Picture"}
                                        >
                                            {profilePicUrl ? (
                                                <img src={profilePicUrl} alt="Profile" style={styles.avatarImage} />
                                            ) : (
                                                <div style={styles.avatarPlaceholder}>
                                                    {user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : (user.organization_name ? user.organization_name[0].toUpperCase() : 'N')}
                                                </div>
                                            )}
                                        </div>

                                        {!isEditing && (
                                            <div style={styles.avatarEditContainer}>
                                                <button
                                                    style={styles.avatarEditBtn}
                                                    className="avatar-edit-btn"
                                                    onClick={() => setShowPhotoMenu(!showPhotoMenu)}
                                                    title="Edit Photo"
                                                >
                                                    <Camera size={16} strokeWidth={2.5} />
                                                </button>

                                                {showPhotoMenu && (
                                                    <div style={styles.photoMenu}>
                                                        <button
                                                            style={styles.photoMenuItem}
                                                            className="photo-menu-item"
                                                            onClick={() => {
                                                                fileInputRef.current.click();
                                                                setShowPhotoMenu(false);
                                                            }}
                                                        >
                                                            <Camera size={16} strokeWidth={2.5} />
                                                            <span>Change Photo</span>
                                                        </button>
                                                        {profilePicUrl && (
                                                            <button
                                                                style={{ ...styles.photoMenuItem, color: '#ef4444' }}
                                                                className="photo-menu-item"
                                                                onClick={() => {
                                                                    handleDeletePhoto();
                                                                    setShowPhotoMenu(false);
                                                                }}
                                                            >
                                                                <Trash2 size={16} strokeWidth={2.5} />
                                                                <span>Delete Photo</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                            style={{ display: 'none' }}
                                            accept="image/*"
                                        />
                                    </div>
                                </div>

                                <div style={styles.headerInfo}>
                                    <h2 style={styles.userName}>{user.organization_name || 'NGO Organization'}</h2>
                                    <div style={styles.userRole}>
                                        <Shield size={16} strokeWidth={2.5} />
                                        <span>NGO Administrator</span>
                                    </div>
                                </div>

                                <div style={styles.headerActions}>
                                    {!isEditing ? (
                                        <button style={styles.editBtn} className="edit-btn-enhanced" onClick={() => setIsEditing(true)}>
                                            <Edit2 size={18} strokeWidth={2.5} />
                                            <span>Edit Profile</span>
                                        </button>
                                    ) : (
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <button style={styles.saveBtn} className="save-btn-enhanced" onClick={handleSave} disabled={saving}>
                                                <Save size={16} strokeWidth={2.5} />
                                                <span>{saving ? 'Saving...' : 'Save'}</span>
                                            </button>
                                            <button style={styles.cancelBtn} className="cancel-btn-enhanced" onClick={() => setIsEditing(false)}>
                                                <X size={16} strokeWidth={2.5} />
                                                <span>Cancel</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div style={styles.profileBody}>
                                <div style={styles.sectionTitle}>
                                    <div style={styles.sectionTitleIcon}>
                                        <Shield size={16} strokeWidth={2.5} />
                                    </div>
                                    <span>Organization Details</span>
                                </div>
                                <div style={styles.formGrid}>
                                    <div style={{ ...styles.formGroup, animationDelay: '0.1s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Organization Name</label>
                                        {isEditing ? (
                                            <input
                                                name="organization_name"
                                                value={formData.organization_name}
                                                onChange={handleInputChange}
                                                style={styles.input}
                                                className="input-enhanced"
                                                placeholder="Enter organization name"
                                            />
                                        ) : (
                                            <div style={styles.valueText}>{user.organization_name || <span style={styles.notSet}>Not set</span>}</div>
                                        )}
                                    </div>
                                    <div style={{ ...styles.formGroup, animationDelay: '0.15s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Representative First Name</label>
                                        {isEditing ? (
                                            <input
                                                name="first_name"
                                                value={formData.first_name}
                                                onChange={handleInputChange}
                                                style={styles.input}
                                                className="input-enhanced"
                                                placeholder="Enter first name"
                                            />
                                        ) : (
                                            <div style={styles.valueText}>{user.first_name || <span style={styles.notSet}>Not set</span>}</div>
                                        )}
                                    </div>
                                    <div style={{ ...styles.formGroup, animationDelay: '0.2s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Representative Last Name</label>
                                        {isEditing ? (
                                            <input
                                                name="last_name"
                                                value={formData.last_name}
                                                onChange={handleInputChange}
                                                style={styles.input}
                                                className="input-enhanced"
                                                placeholder="Enter last name"
                                            />
                                        ) : (
                                            <div style={styles.valueText}>{user.last_name || <span style={styles.notSet}>Not set</span>}</div>
                                        )}
                                    </div>
                                    <div style={{ ...styles.formGroup, animationDelay: '0.25s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Phone Number</label>
                                        {isEditing ? (
                                            <input
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleInputChange}
                                                style={styles.input}
                                                className="input-enhanced"
                                                placeholder="+1 234 567 8900"
                                            />
                                        ) : (
                                            <div style={styles.valueText}>
                                                <Phone size={18} strokeWidth={2.5} style={{ color: '#9ca3af' }} />
                                                <span>{user.phone || <span style={styles.notSet}>Not provided</span>}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ ...styles.formGroup, animationDelay: '0.3s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Email Address</label>
                                        <div style={styles.disabledValue}>
                                            <Mail size={18} strokeWidth={2.5} />
                                            <span>{user.email}</span>
                                        </div>
                                        <span style={styles.hint}>Email cannot be changed</span>
                                    </div>
                                    <div style={{ ...styles.formGroupFull, animationDelay: '0.35s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Office Address</label>
                                        {isEditing ? (
                                            <textarea
                                                name="address"
                                                value={formData.address}
                                                onChange={handleInputChange}
                                                style={styles.textarea}
                                                className="textarea-enhanced"
                                                rows="3"
                                                placeholder="Enter office address"
                                            />
                                        ) : (
                                            <div style={styles.valueText}>
                                                <MapPin size={18} strokeWidth={2.5} style={{ color: '#9ca3af' }} />
                                                <span>{user.address || <span style={styles.notSet}>Not provided</span>}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div style={{ ...styles.sectionTitle, marginTop: '48px' }}>
                                    <div style={styles.sectionTitleIcon}>
                                        <MapPin size={16} strokeWidth={2.5} />
                                    </div>
                                    <span>Service Areas</span>
                                </div>
                                <div style={styles.formGrid}>
                                    <div style={{ ...styles.formGroup, animationDelay: '0.4s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Service City</label>
                                        {isEditing ? (
                                            <input
                                                name="service_city"
                                                value={formData.service_city}
                                                onChange={handleInputChange}
                                                style={styles.input}
                                                className="input-enhanced"
                                                placeholder="e.g. Mumbai"
                                            />
                                        ) : (
                                            <div style={styles.valueText}>
                                                <MapPin size={18} strokeWidth={2.5} style={{ color: '#16a34a' }} />
                                                <span>{user.service_city || <span style={styles.notSet}>Not set</span>}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ ...styles.formGroup, animationDelay: '0.45s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Service Pincode(s)</label>
                                        {isEditing ? (
                                            <input
                                                name="service_pincode"
                                                value={formData.service_pincode}
                                                onChange={handleInputChange}
                                                style={styles.input}
                                                className="input-enhanced"
                                                placeholder="e.g. 400053, 400054"
                                            />
                                        ) : (
                                            <div style={styles.valueText}>
                                                <Hash size={18} strokeWidth={2.5} style={{ color: '#16a34a' }} />
                                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                    {user.service_pincode ? (
                                                        user.service_pincode.split(',').map((pin, index) => (
                                                            <div key={index} style={styles.areaTag}>
                                                                {pin.trim()}
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <span style={styles.notSet}>Not set</span>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ ...styles.formGroupFull, animationDelay: '0.5s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Service Areas/Localities</label>
                                        {isEditing ? (
                                            <textarea
                                                name="service_area"
                                                value={formData.service_area}
                                                onChange={handleInputChange}
                                                style={styles.textarea}
                                                className="textarea-enhanced"
                                                rows="3"
                                            />
                                        ) : (
                                            <div style={styles.valueText}>
                                                <MapPin size={18} strokeWidth={2.5} style={{ color: '#16a34a' }} />
                                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                    {user.service_area ? (
                                                        user.service_area.split(',').map((area, index) => (
                                                            <div key={index} style={styles.areaTag}>
                                                                {area.trim()}
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <span style={styles.notSet}>Not set</span>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>

                {showCropper && (
                    <div style={styles.modalOverlay}>
                        <div style={styles.cropperContainer}>
                            <div style={styles.modalHeader}>
                                <h3 style={styles.modalTitle}>Crop Profile Picture</h3>
                                <button onClick={() => setShowCropper(false)} style={styles.closeBtn}>
                                    <X size={24} strokeWidth={2.5} />
                                </button>
                            </div>
                            <div style={styles.cropperArea}>
                                <Cropper
                                    image={image}
                                    crop={crop}
                                    zoom={zoom}
                                    aspect={1}
                                    onCropChange={setCrop}
                                    onCropComplete={onCropComplete}
                                    onZoomChange={setZoom}
                                />
                            </div>
                            <div style={styles.modalFooter}>
                                <div style={styles.zoomControl}>
                                    <span style={styles.zoomLabel}>Zoom</span>
                                    <input
                                        type="range"
                                        value={zoom}
                                        min={1}
                                        max={3}
                                        step={0.1}
                                        onChange={(e) => setZoom(e.target.value)}
                                        style={styles.zoomRange}
                                    />
                                </div>
                                <div style={styles.modalActions}>
                                    <button onClick={handleUploadCroppedImage} style={styles.saveBtn} className="save-btn-enhanced" disabled={saving}>
                                        {saving ? 'Uploading...' : 'Apply & Save'}
                                    </button>
                                    <button onClick={() => setShowCropper(false)} style={styles.cancelBtn} className="cancel-btn-enhanced">Cancel</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {showPreview && profilePicUrl && (
                    <div style={styles.modalOverlay} onClick={() => setShowPreview(false)}>
                        <div style={styles.previewContainer} onClick={e => e.stopPropagation()}>
                            <div style={styles.previewArea}>
                                <img src={profilePicUrl} alt="Profile Preview" style={styles.previewImage} />
                                <button
                                    onClick={() => setShowPreview(false)}
                                    style={styles.overlayCloseBtn}
                                >
                                    <X size={28} strokeWidth={2.5} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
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
        height: "100vh",
        overflow: "hidden"
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "28px 40px",
        background: "linear-gradient(135deg, #ffffff 0%, #f0fdf4 50%, #dcfce7 100%)",
        borderBottom: "1px solid #86efac",
        boxShadow: "0 4px 20px rgba(22, 163, 74, 0.08)",
        flexShrink: 0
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
        border: "2px solid #86efac",
        background: "linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)",
        color: "#16a34a",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 12px rgba(22, 163, 74, 0.1)"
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
    content: {
        flex: 1,
        overflowY: "auto",
        padding: "40px",
        position: "relative"
    },
    loadingContainer: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)',
        gap: '20px'
    },
    loadingSpinner: {
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
        boxShadow: '0 8px 24px rgba(22, 163, 74, 0.3)'
    },
    loadingText: {
        color: '#475569',
        fontSize: '16px',
        fontWeight: '700'
    },
    alert: {
        padding: '18px 28px',
        borderRadius: '20px',
        marginBottom: '32px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        fontSize: '15px',
        fontWeight: '700',
        border: '2px solid',
        animation: 'slideDown 0.4s ease-out',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.06)'
    },
    profileCard: {
        background: "#ffffff",
        borderRadius: "32px",
        boxShadow: "0 20px 60px rgba(22, 163, 74, 0.15)",
        overflow: "hidden",
        border: "1px solid rgba(22, 163, 74, 0.1)",
        maxWidth: "1000px",
        margin: "0 auto"
    },
    banner: {
        height: "200px",
        background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
        position: 'relative',
        overflow: 'hidden'
    },
    bannerGlow: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: '600px',
        height: '600px',
        background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%)',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none'
    },
    bannerPattern: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        opacity: 0.3
    },
    profileHeader: {
        padding: '0 48px 32px',
        display: 'flex',
        alignItems: 'flex-end',
        gap: '28px',
        marginTop: '-60px',
        position: 'relative',
        zIndex: 1
    },
    avatarContainer: {
        flexShrink: 0
    },
    avatarWrapper: {
        position: 'relative'
    },
    avatarCircle: {
        width: '140px',
        height: '140px',
        borderRadius: '50%',
        border: '6px solid #ffffff',
        overflow: 'hidden',
        boxShadow: '0 12px 32px rgba(22, 163, 74, 0.2)',
        cursor: 'pointer',
        transition: 'all 0.3s ease'
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
    },
    avatarPlaceholder: {
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
        color: '#fff',
        fontSize: '48px',
        fontWeight: '800'
    },
    avatarEditContainer: {
        position: 'relative'
    },
    avatarEditBtn: {
        position: 'absolute',
        bottom: '8px',
        right: '8px',
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        background: '#ffffff',
        border: '2px solid #86efac',
        color: '#16a34a',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(22, 163, 74, 0.2)',
        transition: 'all 0.3s ease',
        zIndex: 2
    },
    photoMenu: {
        position: 'absolute',
        bottom: '56px',
        right: '0',
        background: '#ffffff',
        borderRadius: '16px',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)',
        border: '1px solid #86efac',
        overflow: 'hidden',
        minWidth: '180px',
        zIndex: 10
    },
    photoMenuItem: {
        width: '100%',
        padding: '14px 18px',
        background: 'transparent',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: '600',
        color: '#111827',
        transition: 'all 0.2s ease',
        textAlign: 'left'
    },
    headerInfo: {
        flex: 1,
        paddingTop: '20px'
    },
    userName: {
        fontSize: '32px',
        fontWeight: '800',
        color: '#111827',
        margin: '0 0 8px 0',
        letterSpacing: '-0.5px'
    },
    userRole: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        color: '#16a34a',
        fontSize: '15px',
        fontWeight: '600'
    },
    headerActions: {
        paddingTop: '20px'
    },
    editBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '14px 28px',
        background: '#ffffff',
        border: '2px solid #86efac',
        borderRadius: '16px',
        color: '#15803d',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 12px rgba(22, 163, 74, 0.1)'
    },
    saveBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '14px 28px',
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
        border: 'none',
        borderRadius: '16px',
        color: '#ffffff',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 6px 20px rgba(22, 163, 74, 0.3)'
    },
    cancelBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '14px 28px',
        background: '#f9fafb',
        border: '2px solid #e5e7eb',
        borderRadius: '16px',
        color: '#6b7280',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.3s ease'
    },
    profileBody: {
        padding: '40px 48px'
    },
    sectionTitle: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '28px',
        fontSize: '18px',
        fontWeight: '800',
        color: '#111827'
    },
    sectionTitleIcon: {
        width: '36px',
        height: '36px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#16a34a'
    },
    formGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '24px'
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    formGroupFull: {
        gridColumn: '1 / -1',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    label: {
        fontSize: '13px',
        fontWeight: '700',
        color: '#6b7280',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    input: {
        padding: '14px 18px',
        borderRadius: '14px',
        border: '2px solid #e5e7eb',
        fontSize: '15px',
        fontWeight: '500',
        color: '#111827',
        transition: 'all 0.3s ease',
        outline: 'none'
    },
    textarea: {
        padding: '14px 18px',
        borderRadius: '14px',
        border: '2px solid #e5e7eb',
        fontSize: '15px',
        fontWeight: '500',
        color: '#111827',
        transition: 'all 0.3s ease',
        outline: 'none',
        resize: 'vertical',
        fontFamily: "'Outfit', sans-serif"
    },
    valueText: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '14px 18px',
        background: '#f9fafb',
        borderRadius: '14px',
        fontSize: '15px',
        fontWeight: '500',
        color: '#111827',
        border: '2px solid #f3f4f6',
        flexWrap: 'wrap'
    },
    areaTag: {
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        color: '#16a34a',
        padding: '6px 14px',
        borderRadius: '10px',
        fontSize: '13px',
        fontWeight: '700',
        border: '1px solid #86efac',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        boxShadow: '0 2px 8px rgba(22, 163, 74, 0.08)'
    },
    disabledValue: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '14px 18px',
        background: '#f9fafb',
        borderRadius: '14px',
        fontSize: '15px',
        fontWeight: '500',
        color: '#6b7280',
        border: '2px solid #e5e7eb'
    },
    notSet: {
        color: '#9ca3af',
        fontStyle: 'italic'
    },
    hint: {
        fontSize: '12px',
        color: '#9ca3af',
        fontWeight: '500',
        fontStyle: 'italic'
    },
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(15, 23, 42, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(8px)'
    },
    cropperContainer: {
        background: '#ffffff',
        borderRadius: '24px',
        width: '90%',
        maxWidth: '600px',
        overflow: 'hidden',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.3)'
    },
    modalHeader: {
        padding: '24px 28px',
        borderBottom: '2px solid #86efac',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)'
    },
    modalTitle: {
        margin: 0,
        fontSize: '20px',
        fontWeight: '800',
        color: '#111827'
    },
    closeBtn: {
        background: 'transparent',
        border: 'none',
        color: '#6b7280',
        cursor: 'pointer',
        padding: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '8px',
        transition: 'all 0.2s ease'
    },
    cropperArea: {
        position: 'relative',
        width: '100%',
        height: '400px',
        background: '#000'
    },
    modalFooter: {
        padding: '24px 28px',
        background: '#f9fafb'
    },
    zoomControl: {
        marginBottom: '20px'
    },
    zoomLabel: {
        fontSize: '13px',
        fontWeight: '700',
        color: '#6b7280',
        marginBottom: '8px',
        display: 'block'
    },
    zoomRange: {
        width: '100%',
        height: '6px',
        borderRadius: '10px',
        outline: 'none',
        background: '#e5e7eb',
        cursor: 'pointer'
    },
    modalActions: {
        display: 'flex',
        gap: '12px',
        justifyContent: 'flex-end'
    },
    previewContainer: {
        position: 'relative',
        maxWidth: '90%',
        maxHeight: '90%'
    },
    previewArea: {
        position: 'relative'
    },
    previewImage: {
        maxWidth: '100%',
        maxHeight: '80vh',
        borderRadius: '24px',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.4)'
    },
    overlayCloseBtn: {
        position: 'absolute',
        top: '16px',
        right: '16px',
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.95)',
        border: 'none',
        color: '#111827',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
        transition: 'all 0.3s ease'
    },
    headerRight: {
        display: "flex",
        alignItems: "center",
        gap: "16px"
    },
    iconBtn: {
        width: "44px",
        height: "44px",
        borderRadius: "14px",
        border: "2px solid #86efac",
        background: "linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)",
        color: "#16a34a",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "0 4px 12px rgba(22, 163, 74, 0.1)",
        padding: 0
    },
    notificationBadge: {
        position: 'absolute',
        top: '-6px',
        right: '-6px',
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
        color: 'white',
        fontSize: '11px',
        fontWeight: '800',
        minWidth: '20px',
        height: '20px',
        borderRadius: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '2px solid #fff',
        boxShadow: '0 4px 12px rgba(22, 163, 74, 0.3)',
        padding: '0 4px'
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
        border: '2px solid rgba(22, 163, 74, 0.12)',
        zIndex: 1000,
        overflow: 'hidden'
    },
    dropdownHeader: {
        padding: '20px',
        borderBottom: '2px solid #f0fdf4',
        background: 'linear-gradient(135deg, #dcfce7, #ffffff)',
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
        borderBottom: '1px solid #f0fdf4'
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
        width: "64px",
        height: "64px",
        background: "linear-gradient(135deg, #f0f9ff, #eff6ff)",
        borderRadius: "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 16px",
        border: "2px solid #93c5fd",
        boxShadow: "0 8px 20px rgba(37, 99, 235, 0.1)"
    },
    emptyText: {
        fontSize: "14px",
        color: "#111827",
        fontWeight: "700"
    },
    emptySubtext: {
        fontSize: "12px",
        color: "#9ca3af",
        margin: "4px 0 0 0",
        fontWeight: "500"
    },
    userAvatar: {
        width: "44px",
        height: "44px",
        background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "15px",
        fontWeight: "800",
        color: "#fff",
        boxShadow: "0 8px 24px rgba(22, 163, 74, 0.3)",
        cursor: "pointer",
        border: "2px solid rgba(255,255,255,0.4)",
        flexShrink: 0
    }
};

export default NgoProfilePage;
