import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { User, Mail, Phone, MapPin, Shield, Camera, Edit2, Save, X, LogOut, CheckCircle2, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import AdminHeader from './AdminHeader';
import UserContext from '../contexts/UserContext';
import Cropper from 'react-easy-crop';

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

  .profile-card-enhanced {
    animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both;
    transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
    position: relative;
    overflow: hidden;
    z-index: 1;
  }

  .profile-card-enhanced::before {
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

  .profile-card-enhanced:hover::before {
    animation: shine 0.8s ease-in-out;
  }

  .profile-card-enhanced:hover {
    transform: translateY(-4px);
    box-shadow: 0 16px 40px rgba(0, 213, 99, 0.2) !important;
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%) !important;
    border-color: rgba(0, 213, 99, 0.3) !important;
  }

  .avatar-wrapper-enhanced:hover {
    transform: translateY(-4px) scale(1.02);
  }

  .edit-btn-enhanced:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 213, 99, 0.3) !important;
  }

  .save-btn-enhanced:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 213, 99, 0.4) !important;
  }

  .floating-shape {
    animation: float 6s ease-in-out infinite;
  }

  .pulse-animation {
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
`;

const AdminProfilePage = () => {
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
        organization_name: ''
    });

    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = premiumAdminStyles;
        document.head.appendChild(style);
        return () => document.head.removeChild(style);
    }, []);

    useEffect(() => {
        fetchProfile();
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
                    organization_name: data.organization_name || ''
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
                headers: {
                    'Authorization': `Token ${token}`
                },
                body: deleteData
            });

            if (response.ok) {
                const updatedUser = await response.json();
                setUser(updatedUser);
                setContextUser({ ...contextUser, ...updatedUser });
                setMessage({ type: 'success', text: 'Profile picture removed.' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            } else {
                setMessage({ type: 'error', text: 'Failed to delete photo.' });
            }
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Network error while deleting photo.' });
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
                headers: {
                    'Authorization': `Token ${token}`
                },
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
                const errData = await response.json();
                console.error("Save error:", errData);

                let errorMsg = 'Failed to update profile details.';
                if (errData && typeof errData === 'object') {
                    errorMsg = Object.entries(errData)
                        .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
                        .join(' | ');
                }

                setMessage({ type: 'error', text: `Failed: ${errorMsg}` });
            }
        } catch (err) {
            console.error("Fetch error:", err);
            setMessage({ type: 'error', text: 'Failed to connect to server.' });
        } finally {
            setSaving(false);
        }
    };

    const handleSidebarNavigate = (id) => {
        setSidebarOpen(false);
        const routes = {
            'overview': '/admin-dashboard',
            'manage-users': '/manage-users',
            'approve-users': '/approve-users',
            'food-approvals': '/food-approvals',
            'assign-ngos': '/assign-ngos',
            'donations': '/admin-donations',
            'reports': '/system-reports'
        };
        if (routes[id]) navigate(routes[id]);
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
            <Sidebar
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                activePage="profile"
                onNavigate={handleSidebarNavigate}
            />

            <div style={styles.main}>
                <AdminHeader
                    title="Admin Profile"
                    subtitle="Manage your account settings and personal details"
                    onMenuClick={() => setSidebarOpen(true)}
                />

                { }
                <div style={{
                    position: 'absolute',
                    top: '10%',
                    right: '8%',
                    width: '350px',
                    height: '350px',
                    background: 'radial-gradient(circle, rgba(0, 213, 99, 0.12) 0%, rgba(0, 213, 99, 0.04) 40%, transparent 70%)',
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
                        background: 'radial-gradient(circle, rgba(5, 150, 105, 0.1) 0%, rgba(5, 150, 105, 0.03) 40%, transparent 70%)',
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
                                color: message.type === 'success' ? '#059669' : '#ef4444',
                                borderColor: message.type === 'success' ? '#00D563' : '#fecaca'
                            }}>
                                {message.type === 'success' ? <CheckCircle2 size={20} strokeWidth={2.5} /> : <X size={20} strokeWidth={2.5} />}
                                <span>{message.text}</span>
                            </div>
                        )}

                        <div style={styles.profileCard} className="profile-card-enhanced">
                            { }
                            <div style={styles.banner}>
                                <div style={styles.bannerPattern}></div>
                            </div>

                            <div style={styles.profileHeader}>
                                <div style={styles.avatarContainer}>
                                    <div style={styles.avatarWrapper} className="avatar-wrapper-enhanced">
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
                                                    {isEditing
                                                        ? (formData.first_name ? formData.first_name[0].toUpperCase() : 'A')
                                                        : (user.first_name ? user.first_name[0].toUpperCase() : 'A')
                                                    }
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
                                    <h2 style={styles.userName}>
                                        {isEditing
                                            ? ((formData.first_name || formData.last_name)
                                                ? `${formData.first_name} ${formData.last_name}`.trim()
                                                : 'Admin')
                                            : ((user.first_name || user.last_name)
                                                ? `${user.first_name} ${user.last_name}`.trim()
                                                : 'Admin')
                                        }
                                    </h2>
                                    <div style={styles.userRole}>
                                        <Shield size={16} strokeWidth={2.5} />
                                        <span>Administrator</span>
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

                            <div style={{ ...styles.profileBody, position: 'relative', zIndex: 2 }}>
                                <div style={styles.sectionTitle}>
                                    <div style={styles.sectionTitleIcon}>
                                        <User size={16} strokeWidth={2.5} />
                                    </div>
                                    <span>Account Details</span>
                                </div>
                                <div style={styles.formGrid}>
                                    <div style={{ ...styles.formGroup, animationDelay: '0.1s' }} className="form-group-enhanced">
                                        <label style={styles.label}>First Name</label>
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
                                    <div style={{ ...styles.formGroup, animationDelay: '0.15s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Last Name</label>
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
                                    <div style={{ ...styles.formGroup, animationDelay: '0.2s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Email Address</label>
                                        <div style={styles.disabledValue}>
                                            <Mail size={18} strokeWidth={2.5} />
                                            <span>{user.email}</span>
                                        </div>
                                        <span style={styles.hint}>Email cannot be changed</span>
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
                                    <div style={{ ...styles.formGroupFull, animationDelay: '0.3s' }} className="form-group-enhanced">
                                        <label style={styles.label}>Address</label>
                                        {isEditing ? (
                                            <textarea
                                                name="address"
                                                value={formData.address}
                                                onChange={handleInputChange}
                                                style={styles.textarea}
                                                className="textarea-enhanced"
                                                rows="3"
                                                placeholder="Enter your address"
                                            />
                                        ) : (
                                            <div style={styles.valueText}>
                                                <MapPin size={18} strokeWidth={2.5} style={{ color: '#9ca3af' }} />
                                                <span>{user.address || <span style={styles.notSet}>Not provided</span>}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            { }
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

            { }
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
        background: 'linear-gradient(135deg, #00D563 0%, #059669 100%)',
        boxShadow: '0 8px 24px rgba(0, 213, 99, 0.3)'
    },
    loadingText: {
        color: '#6b7280',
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
        boxShadow: "0 20px 60px rgba(0, 213, 99, 0.15)",
        overflow: "hidden",
        border: "1px solid rgba(0, 213, 99, 0.1)",
        maxWidth: "1000px",
        margin: "0 auto"
    },
    banner: {
        height: "200px",
        background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
        position: 'relative',
        overflow: 'hidden'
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
        marginTop: '-45px',
        position: 'relative',
        zIndex: 2
    },
    avatarContainer: {
        flexShrink: 0
    },
    avatarWrapper: {
        width: "160px",
        height: "160px",
        borderRadius: "50%",
        position: 'relative'
    },
    avatarCircle: {
        width: '140px',
        height: '140px',
        borderRadius: '50%',
        border: '6px solid #ffffff',
        overflow: 'hidden',
        boxShadow: '0 12px 32px rgba(0, 213, 99, 0.2)',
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
        background: 'linear-gradient(135deg, #00D563 0%, #059669 100%)',
        color: '#fff',
        fontSize: '48px',
        fontWeight: '800'
    },
    avatarEditContainer: {
        position: 'absolute',
        bottom: '12px',
        right: '12px',
        zIndex: 20
    },
    avatarEditBtn: {
        position: 'absolute',
        bottom: '8px',
        right: '8px',
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        background: '#ffffff',
        border: '2px solid #dcfce7',
        color: '#00D563',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(0, 213, 99, 0.2)',
        transition: 'all 0.3s ease',
        zIndex: 2
    },
    photoMenu: {
        position: 'absolute',
        top: '100%',
        right: '0',
        marginTop: '12px',
        background: '#fff',
        borderRadius: '18px',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.12)',
        border: '1px solid rgba(0, 213, 99, 0.1)',
        padding: '10px',
        width: '180px',
        zIndex: 100,
        animation: 'fadeInScale 0.2s ease-out'
    },
    photoMenuItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        width: '100%',
        border: 'none',
        background: 'transparent',
        borderRadius: '12px',
        fontSize: '14px',
        fontWeight: '700',
        color: '#374151',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        textAlign: 'left'
    },
    headerInfo: {
        flex: 1,
        paddingBottom: '14px'
    },
    userName: {
        fontSize: "36px",
        fontWeight: "900",
        color: "#111827",
        margin: "0 0 16px 0",
        letterSpacing: "-1.5px",
        lineHeight: "1.2"
    },
    userRole: {
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 18px",
        background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
        color: "#059669",
        borderRadius: "14px",
        fontSize: "13px",
        fontWeight: "800",
        textTransform: "uppercase",
        letterSpacing: "0.8px",
        border: "1px solid rgba(0, 213, 99, 0.2)",
        boxShadow: "0 4px 12px rgba(0, 213, 99, 0.1)"
    },
    headerActions: {
        paddingBottom: '14px'
    },
    editBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '14px 28px',
        background: '#ffffff',
        border: '2px solid #dcfce7',
        borderRadius: '16px',
        color: '#059669',
        fontSize: '15px',
        fontWeight: '700',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 12px rgba(0, 213, 99, 0.1)'
    },
    saveBtn: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "12px 24px",
        background: "linear-gradient(135deg, #00D563 0%, #059669 100%)",
        color: "#ffffff",
        border: "none",
        borderRadius: "14px",
        fontSize: "14px",
        fontWeight: "800",
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "0 6px 20px rgba(0, 213, 99, 0.25)"
    },
    cancelBtn: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "12px 24px",
        background: "#fef2f2",
        color: "#ef4444",
        border: "2px solid #fecaca",
        borderRadius: "14px",
        fontSize: "14px",
        fontWeight: "800",
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
    },
    profileBody: {
        padding: "0 52px 56px"
    },
    sectionTitle: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontSize: '13px',
        fontWeight: '900',
        color: '#6b7280',
        textTransform: 'uppercase',
        letterSpacing: '1.8px',
        marginBottom: '32px',
        paddingBottom: '16px',
        borderBottom: '2px solid rgba(0, 213, 99, 0.1)'
    },
    sectionTitleIcon: {
        width: '36px',
        height: '36px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#00D563'
    },
    formGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '36px'
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    formGroupFull: {
        gridColumn: '1 / span 2',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    label: {
        fontSize: '14px',
        fontWeight: '800',
        color: '#374151',
        letterSpacing: '-0.2px'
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
        border: '2px solid #f3f4f6'
    },
    notSet: {
        color: '#9ca3af',
        fontStyle: 'italic',
        fontWeight: '600'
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
    hint: {
        fontSize: '12px',
        color: '#9ca3af',
        marginTop: '6px',
        fontWeight: '600',
        fontStyle: 'italic'
    },

    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.85)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
        padding: '20px',
        backdropFilter: 'blur(8px)'
    },
    modalHeader: {
        padding: '24px 28px',
        borderBottom: '2px solid #00D563',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)'
    },
    modalTitle: {
        fontSize: '20px',
        fontWeight: '900',
        color: '#111827',
        margin: 0,
        letterSpacing: '-0.5px'
    },
    modalFooter: {
        padding: '28px',
        background: 'linear-gradient(135deg, #fff 0%, #f9fafb 100%)'
    },
    modalActions: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '12px'
    },
    closeBtn: {
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color: '#9ca3af',
        padding: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '10px',
        transition: 'all 0.2s ease'
    },

    cropperContainer: {
        background: '#fff',
        borderRadius: '28px',
        width: '100%',
        maxWidth: '540px',
        overflow: 'hidden',
        boxShadow: '0 25px 60px rgba(0, 213, 99, 0.25)'
    },
    cropperArea: {
        position: 'relative',
        height: '440px',
        background: '#1f2937'
    },
    zoomControl: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        marginBottom: '28px',
        color: '#374151',
        fontWeight: '800',
        fontSize: '14px'
    },
    zoomLabel: {
        minWidth: '60px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    zoomRange: {
        flex: 1,
        accentColor: '#00D563',
        height: '8px'
    },

    previewContainer: {
        background: 'transparent',
        width: '90vw',
        maxWidth: '500px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    },
    previewArea: {
        position: 'relative',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%'
    },
    previewImage: {
        width: 'auto',
        maxWidth: '100%',
        maxHeight: '85vh',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
        borderRadius: '24px',
        objectFit: 'contain'
    },
    overlayCloseBtn: {
        position: 'absolute',
        top: '-50px',
        right: '0',
        background: 'rgba(255, 255, 255, 0.2)',
        backdropFilter: 'blur(8px)',
        border: '2px solid rgba(255, 255, 255, 0.3)',
        color: '#fff',
        cursor: 'pointer',
        padding: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '14px',
        transition: 'all 0.3s ease'
    }
};

export default AdminProfilePage;