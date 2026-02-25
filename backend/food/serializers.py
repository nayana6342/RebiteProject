from rest_framework import serializers
from .models import FoodDonation, FoodUser, Notification, DonationRequest, HomePageContent, Feedback

class DonationRequestSerializer(serializers.ModelSerializer):
    ngo_name = serializers.CharField(source='ngo.organization_name', read_only=True)
    ngo_email = serializers.CharField(source='ngo.email', read_only=True)
    ngo_phone = serializers.CharField(source='ngo.phone', read_only=True)

    class Meta:
        model = DonationRequest
        fields = ['id', 'donation', 'ngo', 'ngo_name', 'ngo_email', 'ngo_phone', 'request_date', 'status']
        read_only_fields = ['id', 'request_date', 'status', 'ngo_name', 'ngo_email', 'ngo_phone']

class FoodDonationSerializer(serializers.ModelSerializer):
    donor_name = serializers.CharField(source='donor.get_full_name', read_only=True)
    donor_email = serializers.CharField(source='donor.email', read_only=True)
    donor_phone = serializers.CharField(source='donor.phone', read_only=True)
    ngo_name = serializers.CharField(source='assigned_ngo.organization_name', read_only=True)
    ngo_name = serializers.CharField(source='assigned_ngo.organization_name', read_only=True)
    ngo_email = serializers.CharField(source='assigned_ngo.email', read_only=True)
    requests = serializers.SerializerMethodField()

    def get_requests(self, obj):
        return DonationRequestSerializer(obj.requests.all(), many=True).data

    class Meta:
        model = FoodDonation
        fields = [
            'id',
            'donor',
            'donor_name',
            'donor_email',
            'donor_phone',
            'food_type',
            'quantity',
            'description',
            'expiry_date',
            'pickup_time',
            'pickup_location',
            'pickup_city',
            'pickup_area',
            'pickup_pincode',
            'contact_number',
            'special_instructions',
            'status',
            'food_image',
            'assigned_ngo',
            'ngo_name',
            'ngo_email',
            'created_at',
            'updated_at',
            'requests',
        ]
        read_only_fields = ['id', 'donor', 'status', 'created_at', 'updated_at', 'donor_name', 'donor_email', 'donor_phone', 'ngo_name', 'ngo_email']

    def validate_expiry_date(self, value):
        from django.utils import timezone
        today = timezone.now().date()
        if value < today:
            raise serializers.ValidationError("Expiry date must be today or in the future.")
        return value

    def validate_quantity(self, value):
        if len(value.strip()) < 3:
            raise serializers.ValidationError("Quantity must be at least 3 characters (e.g., '50 kg' or '100 meals').")
        return value

    def validate_description(self, value):
        if len(value.strip()) < 10:
            raise serializers.ValidationError("Description must be at least 10 characters.")
        return value

    def validate_contact_number(self, value):
        import re
        if not re.match(r'^[\d\s\-\+\(\)]{10,}$', value.replace(' ', '')):
            raise serializers.ValidationError("Please enter a valid phone number.")
        return value

    def validate_pickup_location(self, value):
        if len(value.strip()) < 5:
            raise serializers.ValidationError("Please enter a valid address.")
        return value

class NotificationSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.get_full_name', read_only=True)
    sender_org = serializers.CharField(source='sender.organization_name', read_only=True)

    class Meta:
        model = Notification
        fields = ['id', 'recipient', 'sender', 'sender_name', 'sender_org', 'donation', 'message', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']

class FoodUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodUser
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'phone', 'address', 'role',
            'profile_picture', 'organization_name',
            'service_city', 'service_area', 'service_pincode',
            'pending_service_city', 'pending_service_area', 'pending_service_pincode',
            'service_area_pending_verification', 'availability_status'
        ]
        read_only_fields = ['id', 'username', 'role']

class HomePageContentSerializer(serializers.ModelSerializer):
    class Meta:
        model = HomePageContent
        fields = '__all__'

class FeedbackSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    user_profile_picture = serializers.SerializerMethodField()
    user_organization = serializers.SerializerMethodField()

    class Meta:
        model = Feedback
        fields = [
            'id', 'user', 'user_name', 'user_profile_picture', 'user_organization',
            'message', 'rating', 'role_display', 'organization',
            'is_approved', 'created_at', 'approved_at'
        ]
        read_only_fields = ['id', 'user', 'is_approved', 'created_at', 'approved_at',
                           'user_name', 'user_profile_picture', 'user_organization']

    def get_user_name(self, obj):
        """Return user's full name or organization name"""
        if obj.user.role == 'ngo' and obj.user.organization_name:
            return obj.user.organization_name
        return obj.user.get_full_name() or obj.user.email.split('@')[0]

    def get_user_profile_picture(self, obj):
        """Return profile picture URL if available"""
        if obj.user.profile_picture:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.user.profile_picture.url)
        return None

    def get_user_organization(self, obj):
        """Return organization name for NGOs"""
        if obj.user.role == 'ngo':
            return obj.user.organization_name
        return None

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

    def validate_message(self, value):
        if len(value.strip()) < 10:
            raise serializers.ValidationError("Feedback message must be at least 10 characters.")
        if len(value) > 500:
            raise serializers.ValidationError("Feedback message cannot exceed 500 characters.")
        return value
