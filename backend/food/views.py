from rest_framework.decorators import api_view, permission_classes, authentication_classes, parser_classes
from rest_framework.response import Response
from django.contrib.auth import authenticate, get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.authentication import TokenAuthentication
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.db.models import Count, Q
from django.db import models
from datetime import datetime, timedelta
from django.utils import timezone

from .models import FoodDonation, FoodUser, Notification
from .models import FoodDonation, FoodUser, Notification, DonationRequest, HomePageContent
from .serializers import FoodDonationSerializer, NotificationSerializer, FoodUserSerializer, DonationRequestSerializer, HomePageContentSerializer
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .sms_utils import send_sms

User = get_user_model()

@api_view(['POST'])
def register_user(request):
    data = request.data

    email = data.get('email')
    password = data.get('password')
    confirm_password = data.get('confirm_password')
    first_name = data.get('first_name')
    last_name = data.get('last_name')
    phone = data.get('phone')
    address = data.get('address')
    role = data.get('role')

    aadhaar = data.get('aadhaar')
    organization_name = data.get('organization_name')

    if not email or not password:
        return Response({'error': 'Email and password required'}, status=400)

    if password != confirm_password:
        return Response({'error': 'Passwords do not match'}, status=400)

    if role not in ['donor', 'ngo']:
        return Response({'error': 'Invalid role'}, status=400)

    existing_user = User.objects.filter(email=email).first()
    if existing_user:

        if not existing_user.is_approved:
            existing_user.set_password(password)
            existing_user.first_name = first_name
            existing_user.last_name = last_name
            existing_user.phone = phone
            existing_user.address = address
            existing_user.role = role
            existing_user.aadhaar = aadhaar if role == 'donor' else None
            existing_user.organization_name = organization_name if role == 'ngo' else None

            existing_user.is_approved = False
            existing_user.is_active = True
            existing_user.rejection_reason = None
            existing_user.save()

            return Response({
                'message': 'Registration updated. Your application is now pending admin approval.'
            }, status=201)

        else:
            return Response({
                'error': 'Email already registered and approved.'
            }, status=400)

    if role == 'donor':
        if not aadhaar or len(aadhaar) != 12:
            return Response({'error': 'Valid Aadhaar required'}, status=400)

    if role == 'ngo':
        if not organization_name:
            return Response({'error': 'Organization name required'}, status=400)

    User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=first_name,
        last_name=last_name,
        phone=phone,
        address=address,
        role=role,
        aadhaar=aadhaar if role == 'donor' else None,
        organization_name=organization_name if role == 'ngo' else None,
        is_approved=False
    )

    return Response({
        'message': 'Registration successful. Wait for admin approval.'
    }, status=201)

from rest_framework.authtoken.models import Token

@api_view(['POST'])
def login_user(request):
    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response({'error': 'Email and password required'}, status=400)

    user = authenticate(username=email, password=password)

    if not user:
        return Response({'error': 'Invalid credentials'}, status=401)

    token, _ = Token.objects.get_or_create(user=user)

    if user.is_superuser:
        return Response({
            'role': 'admin',
            'id': user.id,
            'email': user.email,
            'token': token.key,
            'name': user.get_full_name() or user.email,
            'phone': user.phone,
            'profile_picture': user.profile_picture.url if user.profile_picture else None
        }, status=200)

    if not user.is_approved:
        if not user.is_active and user.rejection_reason:
            return Response({
                'error': 'Your account was rejected.',
                'reason': user.rejection_reason
            }, status=403)
        return Response({
            'error': 'Your account is pending admin approval.'
        }, status=403)

    return Response({
        'role': user.role,
        'id': user.id,
        'email': user.email,
        'token': token.key,
        'name': user.get_full_name() or user.email,
        'phone': user.phone,
        'profile_picture': user.profile_picture.url if user.profile_picture else None
    }, status=200)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def pending_users(request):

    users = User.objects.filter(is_approved=False, role__in=['donor', 'ngo'], is_active=True).values(
        'id', 'email', 'first_name', 'last_name', 'role', 'aadhaar', 'organization_name', 'phone', 'address'
    )
    return Response({'pending': list(users)}, status=200)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def approve_user(request, pk):

    user = get_object_or_404(User, pk=pk)
    user.is_approved = True
    user.is_active = True
    user.rejection_reason = None
    user.save()
    return Response({'message': 'User approved'}, status=200)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def reject_user(request, pk):

    user = get_object_or_404(User, pk=pk)
    rejection_reason = request.data.get('rejection_reason', 'Other')

    user.is_approved = False
    user.is_active = False
    user.rejection_reason = rejection_reason
    user.save()
    return Response({'message': 'User rejected'}, status=200)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_all_users(request):
    """Get all donors and ngos with their status"""

    users = User.objects.filter(role__in=['donor', 'ngo']).values(
        'id', 'email', 'first_name', 'last_name', 'role', 'aadhaar', 'organization_name', 'phone', 'address', 'is_approved', 'is_active'
    )
    return Response(list(users), status=200)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_rejected_users(request):
    """Get all rejected users (is_approved=False, is_active=False)"""

    users = User.objects.filter(is_approved=False, is_active=False, role__in=['donor', 'ngo']).values(
        'id', 'email', 'first_name', 'last_name', 'role', 'aadhaar', 'organization_name', 'phone', 'address', 'rejection_reason'
    )
    return Response(list(users), status=200)

@api_view(['DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def delete_user_permanently(request, pk):
    """Delete a user permanently (Admin only)"""

    user = get_object_or_404(User, pk=pk)
    user.delete()
    return Response({'message': 'User deleted successfully'}, status=200)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def create_donation(request):
    """Create a new food donation"""
    serializer = FoodDonationSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save(donor=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_donations(request):
    """Get all donations for the logged-in user"""
    donations = FoodDonation.objects.filter(donor=request.user).order_by('-created_at')
    serializer = FoodDonationSerializer(donations, many=True, context={'request': request})
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_donation_detail(request, pk):
    """Get donation detail"""
    donation = get_object_or_404(FoodDonation, pk=pk, donor=request.user)
    serializer = FoodDonationSerializer(donation, context={'request': request})
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['PUT'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def update_donation(request, pk):
    """Update a donation"""
    donation = get_object_or_404(FoodDonation, pk=pk, donor=request.user)
    serializer = FoodDonationSerializer(donation, data=request.data, partial=True, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def delete_donation(request, pk):
    """Delete a donation (only pending donations)"""
    donation = get_object_or_404(FoodDonation, pk=pk, donor=request.user)
    if donation.status != 'pending_admin':
        return Response({'error': 'Only pending donations can be deleted'}, status=status.HTTP_400_BAD_REQUEST)
    donation.delete()
    return Response({'message': 'Donation deleted successfully'}, status=status.HTTP_204_NO_CONTENT)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_ngo_donations(request):
    """Get donations assigned to the logged-in NGO"""
    user = request.user
    if user.role != 'ngo':
        return Response({'error': 'Unauthorized'}, status=403)

    status_filter = request.query_params.get('status')
    donations = FoodDonation.objects.filter(assigned_ngo=user)

    if status_filter:
        donations = donations.filter(status=status_filter)

    serializer = FoodDonationSerializer(donations.order_by('-updated_at'), many=True, context={'request': request})
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_all_donations(request):
    """Get all donations (browsable by NGOs/Admins)"""
    now = timezone.now()

    donations = FoodDonation.objects.filter(
        status='verified',
        assigned_ngo__isnull=True
    ).filter(
        Q(expiry_date__gt=now.date()) |
        Q(expiry_date=now.date(), pickup_time__gt=now.time())
    ).order_by('-created_at')

    serializer = FoodDonationSerializer(donations, many=True, context={'request': request})
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_admin_donations(request):
    """Get all donations for admin dashboard"""
    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=403)
    donations = FoodDonation.objects.all().order_by('-created_at')
    serializer = FoodDonationSerializer(donations, many=True, context={'request': request})
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def approve_donation_admin(request, pk):
    """Admin approves a donation, setting status to verified so it can be assigned"""
    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=403)
    donation = get_object_or_404(FoodDonation, pk=pk)
    donation.status = 'verified'
    donation.save()

    active_ngos = User.objects.filter(role='ngo', is_approved=True, is_active=True)
    count = 0
    for ngo in active_ngos:
        if ngo.phone:
            try:
                msg = f"Rebite Alert: New donation available! {donation.food_type} in {donation.pickup_city}. Log in to view details."
                send_sms(ngo.phone, msg)
                count += 1
            except Exception as e:
                print(f"Failed to send SMS to {ngo.email}: {e}")

    return Response({'message': f'Donation verified and {count} NGOs notified'}, status=status.HTTP_200_OK)

@api_view(['POST', 'DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def reject_donation_admin(request, pk):
    """Admin rejects a donation"""
    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=403)
    donation = get_object_or_404(FoodDonation, pk=pk)
    donation.status = 'rejected'
    donation.save()
    return Response({'message': 'Donation rejected successfully'}, status=status.HTTP_200_OK)

def calculate_location_match(ngo, donation_city, donation_area, donation_pincode):
    """
    Calculate location match score between NGO service areas and donation pickup location.
    Returns (score, match_details, location_match)
    Score: 3 = city+area+pincode match, 2 = city+area or city+pincode, 1 = city only, 0 = no match
    """
    score = 0
    match_details = []

    donation_city = (donation_city or '').strip().lower()
    donation_area = (donation_area or '').strip().lower()
    donation_pincode = (donation_pincode or '').strip()

    ngo_city = (ngo.service_city or '').strip().lower()
    ngo_areas = [a.strip().lower() for a in (ngo.service_area or '').split(',') if a.strip()]
    ngo_pincodes = [p.strip() for p in (ngo.service_pincode or '').split(',') if p.strip()]

    city_match = donation_city and ngo_city and donation_city == ngo_city

    area_match = donation_area and any(donation_area in area or area in donation_area for area in ngo_areas)

    pincode_match = donation_pincode and donation_pincode in ngo_pincodes

    if city_match:
        score += 1
        match_details.append(ngo_city.title())

        if area_match:
            score += 1
            match_details.append(donation_area.title())

        if pincode_match:
            score += 1
            match_details.append(donation_pincode)

    location_match = score > 0
    match_str = f"Serves: {', '.join(match_details)}" if match_details else ""

    return (score, match_str, location_match)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_active_ngos(request):
    """Get all approved NGOs for assignment dropdown, sorted by location match if donation_id provided"""
    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=403)

    donation_id = request.query_params.get('donation_id')
    ngos = User.objects.filter(role='ngo', is_approved=True, is_active=True)

    if donation_id:
        try:
            donation = FoodDonation.objects.get(pk=donation_id)
            ngo_list = []

            for ngo in ngos:
                score, match_details, location_match = calculate_location_match(
                    ngo,
                    donation.pickup_city,
                    donation.pickup_area,
                    donation.pickup_pincode
                )

                ngo_list.append({
                    'id': ngo.id,
                    'organization_name': ngo.organization_name,
                    'email': ngo.email,
                    'phone': ngo.phone,
                    'location_match': location_match,
                    'match_details': match_details,
                    'match_score': score,
                    'availability_status': ngo.availability_status
                })

            ngo_list.sort(key=lambda x: (-x['match_score'], x['organization_name']))

            for ngo in ngo_list:
                ngo.pop('match_score')

            return Response(ngo_list, status=200)

        except FoodDonation.DoesNotExist:
            pass

    ngo_list = ngos.values('id', 'organization_name', 'email', 'phone', 'availability_status')
    return Response(list(ngo_list), status=200)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def assign_donation_ngo(request, pk):
    """Admin assigns a donation to an NGO, sets status to assigned_to_ngo"""
    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=403)
    donation = get_object_or_404(FoodDonation, pk=pk)

    if donation.status != 'verified':
        return Response({'error': 'Only verified donations can be assigned to NGOs'}, status=400)

    ngo_id = request.data.get('ngo_id')

    if not ngo_id:
        return Response({'error': 'NGO ID required'}, status=400)

    ngo = get_object_or_404(User, pk=ngo_id, role='ngo', is_approved=True)

    donation.assigned_ngo = ngo
    donation.status = 'assigned_to_ngo'
    donation.save()

    Notification.objects.create(
        recipient=ngo,
        message=f"A new donation has been assigned to you: {donation.food_type}"
    )

    print(f"DEBUG: Attempting to send SMS to {ngo.phone}")
    sms_message = f"Rebite Alert: A new donation ({donation.food_type}) has been assigned to {ngo.organization_name}. Please log in to the portal to view pickup details."
    send_sms(ngo.phone, sms_message)

    DonationRequest.objects.filter(donation=donation, ngo=ngo).update(status='accepted')

    DonationRequest.objects.filter(donation=donation).exclude(ngo=ngo).update(status='rejected')

    return Response({'message': f'Donation assigned to {ngo.organization_name}'}, status=200)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def request_donation(request, pk):
    """NGO requests a donation"""
    if request.user.role != 'ngo':
        return Response({'error': 'Unauthorized'}, status=403)

    donation = get_object_or_404(FoodDonation, pk=pk)

    if DonationRequest.objects.filter(donation=donation, ngo=request.user).exists():
        return Response({'message': 'Request already sent'}, status=200)

    DonationRequest.objects.create(donation=donation, ngo=request.user)

    return Response({'message': 'Request sent successfully'}, status=201)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_user_profile(request):
    """Fetch current user's profile details"""
    serializer = FoodUserSerializer(request.user, context={'request': request})
    return Response(serializer.data)

@api_view(['PATCH'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def update_user_profile(request):
    """Update current user's profile details and photo"""
    user = request.user

    if request.data.get('delete_photo') == 'true' or request.data.get('delete_photo') is True:
        if user.profile_picture:
            user.profile_picture.delete(save=False)
            user.profile_picture = None
            user.save()

    serializer = FoodUserSerializer(user, data=request.data, partial=True, context={'request': request})

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    print(f"Update Profile Error: {serializer.errors}")
    print(f"Request Data: {request.data}")
    return Response(serializer.errors, status=400)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_admin_dashboard_data(request):
    """Aggregates stats and recent activity for admin overview"""

    pending_approvals = User.objects.filter(is_approved=False, is_active=True, role__in=['donor', 'ngo']).count()
    active_donors = User.objects.filter(role='donor', is_approved=True, is_active=True).count()
    active_ngos = User.objects.filter(role='ngo', is_approved=True, is_active=True).count()

    all_donations = FoodDonation.objects.all()
    total_donations = all_donations.count()

    status_counts = all_donations.values('status').annotate(count=Count('status'))
    status_data = {s['status']: s['count'] for s in status_counts}

    pending_donations = status_data.get('pending', 0) + status_data.get('pending_admin', 0)
    verified_donations = status_data.get('verified', 0)
    assigned_donations = status_data.get('assigned_to_ngo', 0)
    accepted_donations = status_data.get('accepted_by_ngo', 0)
    on_the_way_donations = status_data.get('ngo_on_the_way', 0)
    collected_food = status_data.get('collected', 0)
    distributed_food = status_data.get('distributed', 0)
    cancelled_donations = status_data.get('cancelled', 0)

    today = datetime.now().date()
    yesterday = today - timedelta(days=1)

    today_donations = FoodDonation.objects.filter(created_at__date=today).count()
    today_users = User.objects.filter(date_joined__date=today).count()

    yesterday_donations = FoodDonation.objects.filter(created_at__date=yesterday).count()

    donation_growth = today_donations - yesterday_donations

    total_users = User.objects.filter(role__in=['donor', 'ngo']).count()
    successful_donations = collected_food + distributed_food
    meals_saved = successful_donations * 20

    activities = []

    recent_users = User.objects.filter(role__in=['donor', 'ngo']).order_by('-id')[:5]
    for u in recent_users:
        status_label = 'approved' if u.is_approved else 'pending'
        activities.append({
            'id': f'user_{u.id}',
            'type': 'registration',
            'user': u.get_full_name() or u.email,
            'description': f"New {u.role} joined: {u.organization_name if u.role == 'ngo' else (u.get_full_name() or u.email)}",
            'status': status_label,
            'timestamp': u.date_joined.timestamp() if u.date_joined else u.id,
            'time_label': u.date_joined.strftime('%b %d, %H:%M') if u.date_joined else 'Recently'
        })

    recent_donations = FoodDonation.objects.all().order_by('-created_at')[:5]
    for d in recent_donations:
        status_label = d.status.replace('-', ' ')
        activities.append({
            'id': f'donation_{d.id}',
            'type': 'donation',
            'user': d.donor.get_full_name() or d.donor.email,
            'description': f"'{d.food_type.split(',')[0]}' donation status updated to {status_label}",
            'status': d.status,
            'timestamp': d.created_at.timestamp() if d.created_at else 0,
            'time_label': d.created_at.strftime('%b %d, %H:%M') if d.created_at else 'Recently'
        })

    activities.sort(key=lambda x: str(x['timestamp']), reverse=True)

    return Response({
        'stats': {
            'pending_approvals': pending_approvals,
            'active_donors': active_donors,
            'active_ngos': active_ngos,
            'pending_donations': pending_donations,
            'verified_donations': verified_donations,
            'assigned_donations': assigned_donations,
            'accepted_donations': accepted_donations,
            'on_the_way_donations': on_the_way_donations,
            'collected_food': collected_food,
            'distributed_food': distributed_food,
            'cancelled_donations': cancelled_donations,
            'today_activity': today_donations + today_users,
            'donation_growth': donation_growth,
            'total_users': total_users,
            'total_donations': total_donations,
            'meals_saved': max(meals_saved, total_donations * 10),
            'status_breakdown': status_data
        },
        'activities': activities[:10]
    }, status=200)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_ngo_dashboard_data(request):
    """Aggregates stats and recent activity for NGO overview"""
    user = request.user
    if user.role != 'ngo':
        return Response({'error': 'Unauthorized'}, status=403)

    assigned_pickups = FoodDonation.objects.filter(
        assigned_ngo=user,
        status='assigned_to_ngo'
    ).count()

    completed_collections = FoodDonation.objects.filter(
        assigned_ngo=user,
        status='distributed'
    ).count()

    total_handled = FoodDonation.objects.filter(assigned_ngo=user).count()

    meals_saved = completed_collections * 15

    activities = []

    recent_assignments = FoodDonation.objects.filter(assigned_ngo=user).order_by('-updated_at')[:10]
    for d in recent_assignments:
        status_label = d.status.replace('-', ' ')
        activities.append({
            'id': f'ngo_act_{d.id}',
            'type': 'donation',
            'description': f"Donation '{d.food_type.split(',')[0]}' status is {status_label}",
            'status': d.status,
            'timestamp': d.updated_at.timestamp() if d.updated_at else 0,
            'time_label': d.updated_at.strftime('%b %d, %H:%M') if d.updated_at else 'Recently'
        })

    activities.sort(key=lambda x: x['timestamp'], reverse=True)

    return Response({
        'stats': {
            'assigned_pickups': assigned_pickups,
            'completed_collections': completed_collections,
            'total_handled': total_handled,
            'meals_saved': meals_saved,
            'availability_status': user.availability_status
        },
        'activities': activities[:10]
    }, status=200)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_system_report_data(request):
    """Provides detailed system stats, trends, and activities for reports"""

    donor_count = User.objects.filter(role='donor', is_approved=True, is_active=True).count()
    ngo_count = User.objects.filter(role='ngo', is_approved=True, is_active=True).count()
    total_active_users = donor_count + ngo_count

    status_counts = FoodDonation.objects.values('status').annotate(total=Count('status'))
    status_data = {s['status']: s['total'] for s in status_counts}

    today = datetime.now().date()
    trend_data = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        count = FoodDonation.objects.filter(created_at__date=day).count()
        trend_data.append({
            'date': day.strftime('%b %d'),
            'count': count
        })

    total_donations = FoodDonation.objects.count()
    completed_donations = FoodDonation.objects.filter(status='distributed').count()

    return Response({
        'user_stats': {
            'total': total_active_users,
            'donors': donor_count,
            'ngos': ngo_count
        },
        'donation_stats': {
            'total': total_donations,
            'pending': status_data.get('pending', 0),
            'pending_admin': status_data.get('pending_admin', 0),
            'verified': status_data.get('verified', 0),
            'assigned_to_ngo': status_data.get('assigned_to_ngo', 0),
            'accepted_by_ngo': status_data.get('accepted_by_ngo', 0),
            'ngo_on_the_way': status_data.get('ngo_on_the_way', 0),
            'collected': status_data.get('collected', 0),
            'distributed': status_data.get('distributed', 0),
            'cancelled': status_data.get('cancelled', 0),
            'rejected': status_data.get('rejected', 0)
        },
        'trends': trend_data,
        'summary': {
            'total_items': total_donations,
            'success_rate': round((completed_donations / total_donations * 100), 1) if total_donations > 0 else 0
        }
    }, status=200)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_notifications(request):
    """Retrieve notifications for the current user"""
    notifications = Notification.objects.filter(recipient=request.user).order_by('-created_at')
    serializer = NotificationSerializer(notifications, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def mark_notification_read(request, pk):
    """Mark a notification as read"""
    notification = get_object_or_404(Notification, pk=pk, recipient=request.user)
    notification.is_read = True
    notification.save()
    return Response({'message': 'Notification marked as read'}, status=status.HTTP_200_OK)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def mark_all_notifications_read(request):
    """Mark all notifications for the current user as read"""
    Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True)
    return Response({'message': 'All notifications marked as read'}, status=status.HTTP_200_OK)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def NGO_update_status(request, pk):
    """NGO updates the status of their assigned donation"""
    donation = get_object_or_404(FoodDonation, pk=pk, assigned_ngo=request.user)
    new_status = request.data.get('status')

    valid_transitions = {
        'assigned_to_ngo': 'accepted_by_ngo',
        'accepted_by_ngo': 'ngo_on_the_way',
        'ngo_on_the_way': 'collected',
        'collected': 'distributed'
    }

    if new_status not in valid_transitions.values():
        return Response({'error': 'Invalid status'}, status=400)

    if valid_transitions.get(donation.status) != new_status:
        return Response({'error': f'Cannot move from {donation.status} to {new_status}'}, status=400)

    donation.status = new_status
    donation.save()

    Notification.objects.create(
        recipient=donation.donor,
        sender=request.user,
        donation=donation,
        message=f"Your donation ({donation.food_type}) is now: {new_status.replace('_', ' ').title()}"
    )

    admins = User.objects.filter(models.Q(is_superuser=True) | models.Q(is_staff=True))
    for admin in admins:
        Notification.objects.create(
            recipient=admin,
            sender=request.user,
            donation=donation,
            message=f"Donation #{donation.id} status updated to: {new_status.replace('_', ' ')}"
        )

    return Response({'message': 'Status updated successfully'}, status=200)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_donor_dashboard_data(request):
    """Aggregates stats and recent activity for Donor overview"""
    user = request.user
    if user.role != 'donor':
        return Response({'error': 'Unauthorized'}, status=403)

    total_donations = FoodDonation.objects.filter(donor=user).count()

    pending_admin = FoodDonation.objects.filter(donor=user, status='pending_admin').count()

    active_pickups = FoodDonation.objects.filter(
        donor=user,
        status__in=['assigned_to_ngo', 'accepted_by_ngo', 'ngo_on_the_way']
    ).count()

    collected_donations = FoodDonation.objects.filter(donor=user, status='collected').count()
    distributed_donations = FoodDonation.objects.filter(donor=user, status='distributed').count()

    completed_donations = collected_donations + distributed_donations

    meals_served = distributed_donations * 10

    food_saved = round(completed_donations * 2.1, 1)

    activities = []
    recent_donations = FoodDonation.objects.filter(donor=user).order_by('-updated_at')[:10]

    for d in recent_donations:
        status_label = d.status.replace('_', ' ')
        activities.append({
            'id': f'donor_act_{d.id}',
            'action': f"Donation '{d.food_type.split(',')[0]}' status is {status_label}",
            'status': 'success' if d.status in ['collected', 'distributed'] else 'pending',
            'time': d.updated_at.strftime('%b %d, %H:%M') if d.updated_at else 'Recently',
            'timestamp': d.updated_at.timestamp() if d.updated_at else 0
        })

    upcoming = FoodDonation.objects.filter(
        donor=user,
        status__in=['assigned_to_ngo', 'accepted_by_ngo', 'ngo_on_the_way']
    ).order_by('updated_at')[:5]

    upcoming_pickups_list = []
    for p in upcoming:
        upcoming_pickups_list.append({
            'id': p.id,
            'items': p.food_type,
            'date': p.pickup_time if p.pickup_time else "TBD",
            'location': p.pickup_location if p.pickup_location else user.address,
            'ngo': p.assigned_ngo.organization_name if p.assigned_ngo and p.assigned_ngo.role == 'ngo' else "Assigning..."
        })

    return Response({
        'stats': {
            'total_donations': total_donations,
            'pending_admin': pending_admin,
            'active_pickups': active_pickups,
            'collected_donations': collected_donations,
            'distributed_donations': distributed_donations,
            'completed_donations': completed_donations,
            'meals_served': meals_served,
            'food_saved': food_saved,
            'ngo_helped': FoodDonation.objects.filter(donor=user, assigned_ngo__isnull=False).values('assigned_ngo').distinct().count()
        },
        'activities': activities,
        'upcoming_pickups': upcoming_pickups_list
    }, status=200)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def approve_ngo_service_area(request, pk):
    """Admin approves NGO service area changes"""
    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=403)

    ngo = get_object_or_404(User, pk=pk, role='ngo')

    if not ngo.service_area_pending_verification:
        return Response({'error': 'No pending service area changes'}, status=400)

    ngo.service_city = ngo.pending_service_city
    ngo.service_area = ngo.pending_service_area
    ngo.service_pincode = ngo.pending_service_pincode

    ngo.pending_service_city = None
    ngo.pending_service_area = None
    ngo.pending_service_pincode = None
    ngo.service_area_pending_verification = False
    ngo.save()

    Notification.objects.create(
        recipient=ngo,
        sender=request.user,
        message=f"Your service area updates have been approved by admin."
    )

    return Response({'message': 'Service area changes approved successfully'}, status=200)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def reject_ngo_service_area(request, pk):
    """Admin rejects NGO service area changes"""
    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=403)

    ngo = get_object_or_404(User, pk=pk, role='ngo')

    if not ngo.service_area_pending_verification:
        return Response({'error': 'No pending service area changes'}, status=400)

    rejection_reason = request.data.get('reason', 'Changes did not meet requirements')

    ngo.pending_service_city = None
    ngo.pending_service_area = None
    ngo.pending_service_pincode = None
    ngo.service_area_pending_verification = False
    ngo.save()

    Notification.objects.create(
        recipient=ngo,
        sender=request.user,
        message=f"Your service area updates were rejected. Reason: {rejection_reason}"
    )

    return Response({'message': 'Service area changes rejected'}, status=200)

@api_view(['GET'])
def get_home_content(request):
    """Public endpoint to fetch home page content"""
    content = HomePageContent.objects.first()
    if not content:

        content = HomePageContent.objects.create()

    serializer = HomePageContentSerializer(content, context={'request': request})
    return Response(serializer.data)

@api_view(['PATCH'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def update_home_content(request):
    """Admin endpoint to update home page content"""
    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=403)

    content = HomePageContent.objects.first()
    if not content:
        content = HomePageContent.objects.create()

    serializer = HomePageContentSerializer(content, data=request.data, partial=True, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)

@api_view(['POST'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def submit_feedback(request):
    """Submit feedback/testimonial (authenticated users only)"""
    from .models import Feedback
    from .serializers import FeedbackSerializer

    serializer = FeedbackSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response({
            'message': 'Thank you for your feedback! It will be reviewed by our team.',
            'feedback': serializer.data
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def get_approved_feedback(request):
    """Get all approved feedback for display on home page (public endpoint)"""
    from .models import Feedback
    from .serializers import FeedbackSerializer

    feedbacks = Feedback.objects.filter(is_approved=True).order_by('-approved_at', '-created_at')[:10]
    serializer = FeedbackSerializer(feedbacks, many=True, context={'request': request})
    return Response(serializer.data)

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_all_feedback(request):
    """Admin endpoint to get all feedback (pending and approved)"""
    from .models import Feedback
    from .serializers import FeedbackSerializer

    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)

    filter_status = request.query_params.get('status', 'all')

    if filter_status == 'pending':
        feedbacks = Feedback.objects.filter(is_approved=False)
    elif filter_status == 'approved':
        feedbacks = Feedback.objects.filter(is_approved=True)
    else:
        feedbacks = Feedback.objects.all()

    feedbacks = feedbacks.order_by('-created_at')
    serializer = FeedbackSerializer(feedbacks, many=True, context={'request': request})

    return Response({
        'feedbacks': serializer.data,
        'total': feedbacks.count(),
        'pending': Feedback.objects.filter(is_approved=False).count(),
        'approved': Feedback.objects.filter(is_approved=True).count()
    })

@api_view(['PATCH'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def approve_feedback(request, feedback_id):
    """Admin endpoint to approve feedback"""
    from .models import Feedback
    from .serializers import FeedbackSerializer

    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)

    feedback = get_object_or_404(Feedback, id=feedback_id)

    feedback.is_approved = True
    feedback.approved_at = timezone.now()
    feedback.approved_by = request.user
    feedback.save()

    serializer = FeedbackSerializer(feedback, context={'request': request})
    return Response({
        'message': 'Feedback approved successfully',
        'feedback': serializer.data
    })

@api_view(['DELETE'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def delete_feedback(request, feedback_id):
    """Admin endpoint to delete feedback"""
    from .models import Feedback

    if not request.user.is_staff and not request.user.is_superuser:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)

    feedback = get_object_or_404(Feedback, id=feedback_id)
    feedback.delete()

    return Response({'message': 'Feedback deleted successfully'}, status=status.HTTP_204_NO_CONTENT)
