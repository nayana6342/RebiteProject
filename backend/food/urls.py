from django.urls import path
from .views import (
    register_user, login_user, pending_users, approve_user, reject_user, get_all_users, get_rejected_users, delete_user_permanently,
    create_donation, get_donations, get_donation_detail, update_donation, delete_donation, get_all_donations, get_admin_donations,
    approve_donation_admin, reject_donation_admin, get_active_ngos, assign_donation_ngo, get_admin_dashboard_data,
    get_ngo_dashboard_data, get_ngo_donations, get_system_report_data,
    get_notifications, mark_notification_read, mark_all_notifications_read, NGO_update_status, get_donor_dashboard_data,
    get_user_profile, update_user_profile, request_donation,
    approve_ngo_service_area, reject_ngo_service_area,
    get_home_content, update_home_content,
    submit_feedback, get_approved_feedback, get_all_feedback, approve_feedback, delete_feedback
)

urlpatterns = [

    path('home-content/', get_home_content, name='home-content'),
    path('admin/home-content/update/', update_home_content, name='update-home-content'),

    path('register/', register_user),
    path('login/', login_user),
    path('pending-users/', pending_users),
    path('approve-user/<int:pk>/', approve_user),
    path('reject-user/<int:pk>/', reject_user),
    path('all-users/', get_all_users),
    path('rejected-users/', get_rejected_users),
    path('delete-user/<int:pk>/', delete_user_permanently),

    path('donations/', create_donation, name='create-donation'),
    path('donations/all/', get_all_donations, name='all-donations'),
    path('my-donations/', get_donations, name='my-donations'),
    path('donations/<int:pk>/', get_donation_detail, name='donation-detail'),
    path('donations/<int:pk>/update/', update_donation, name='update-donation'),
    path('donations/<int:pk>/delete/', delete_donation, name='delete-donation'),
    path('admin/donations/', get_admin_donations, name='admin-donations'),
    path('admin/approve-donation/<int:pk>/', approve_donation_admin, name='admin-approve-donation'),
    path('admin/reject-donation/<int:pk>/', reject_donation_admin, name='admin-reject-donation'),
    path('admin/active-ngos/', get_active_ngos, name='active-ngos'),
    path('admin/assign-donation/<int:pk>/', assign_donation_ngo, name='admin-assign-donation'),
    path('admin/dashboard-data/', get_admin_dashboard_data, name='admin-dashboard-data'),
    path('ngo/dashboard-data/', get_ngo_dashboard_data, name='ngo-dashboard-data'),
    path('ngo/donations/', get_ngo_donations, name='ngo-donations'),
    path('ngo/request-donation/<int:pk>/', request_donation, name='request_donation'),
    path('admin/system-report/', get_system_report_data, name='admin-system-report'),

    path('notifications/', get_notifications, name='notifications'),
    path('notifications/<int:pk>/read/', mark_notification_read, name='mark-notification-read'),
    path('notifications/mark-all-read/', mark_all_notifications_read, name='mark-all-notifications-read'),

    path('ngo/donations/<int:pk>/update-status/', NGO_update_status, name='ngo-update-status'),
    path('donor/dashboard-data/', get_donor_dashboard_data, name='donor-dashboard-data'),
    path('profile/', get_user_profile, name='user-profile'),
    path('profile/update/', update_user_profile, name='update-profile'),

    path('admin/approve-service-area/<int:pk>/', approve_ngo_service_area, name='approve-service-area'),
    path('admin/reject-service-area/<int:pk>/', reject_ngo_service_area, name='reject-service-area'),

    path('feedback/submit/', submit_feedback, name='submit-feedback'),
    path('feedback/approved/', get_approved_feedback, name='approved-feedback'),
    path('admin/feedback/', get_all_feedback, name='all-feedback'),
    path('admin/feedback/<int:feedback_id>/approve/', approve_feedback, name='approve-feedback'),
    path('admin/feedback/<int:feedback_id>/delete/', delete_feedback, name='delete-feedback'),
]
