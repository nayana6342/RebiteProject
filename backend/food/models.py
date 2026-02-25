from django.db import models
from django.contrib.auth.models import AbstractUser

class FoodUser(AbstractUser):
    ROLE_CHOICES = (
        ('donor', 'Donor'),
        ('ngo', 'NGO'),
    )

    phone = models.CharField(max_length=15, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    profile_picture = models.ImageField(upload_to='profiles/', blank=True, null=True)

    role = models.CharField(max_length=10, choices=ROLE_CHOICES)

    AVAILABILITY_CHOICES = (
        ('available', 'Available'),
        ('busy', 'Busy'),
    )
    availability_status = models.CharField(max_length=20, choices=AVAILABILITY_CHOICES, default='available')

    is_approved = models.BooleanField(default=False)
    rejection_reason = models.CharField(max_length=255, blank=True, null=True)

    aadhaar = models.CharField(max_length=12, blank=True, null=True)

    organization_name = models.CharField(max_length=200, blank=True, null=True)

    service_city = models.CharField(max_length=100, blank=True, null=True)
    service_area = models.TextField(blank=True, null=True)
    service_pincode = models.CharField(max_length=100, blank=True, null=True)

    pending_service_city = models.CharField(max_length=100, blank=True, null=True)
    pending_service_area = models.TextField(blank=True, null=True)
    pending_service_pincode = models.CharField(max_length=100, blank=True, null=True)
    service_area_pending_verification = models.BooleanField(default=False)

    class Meta:
        db_table = 'food_user'

    def __str__(self):
        return self.email

class FoodDonation(models.Model):
    FOOD_TYPE_CHOICES = (
        ('fresh-produce', 'Fresh Produce'),
        ('cooked-meals', 'Cooked Meals'),
        ('packaged-foods', 'Packaged Foods'),
        ('baked-goods', 'Baked Goods'),
        ('dairy-products', 'Dairy Products'),
        ('grains-cereals', 'Grains & Cereals'),
        ('frozen-foods', 'Frozen Foods'),
        ('beverages', 'Beverages'),
    )

    STATUS_CHOICES = (
        ('pending_admin', 'Pending Admin'),
        ('verified', 'Verified'),
        ('assigned_to_ngo', 'Assigned to NGO'),
        ('accepted_by_ngo', 'Accepted by NGO'),
        ('ngo_on_the_way', 'NGO on the way'),
        ('collected', 'Collected'),
        ('distributed', 'Distributed'),
        ('cancelled', 'Cancelled'),
        ('rejected', 'Rejected'),
    )

    donor = models.ForeignKey(FoodUser, on_delete=models.CASCADE, related_name='donations')

    food_type = models.TextField()
    quantity = models.TextField()
    description = models.TextField()
    expiry_date = models.DateField()
    pickup_time = models.TimeField()
    pickup_location = models.TextField()

    pickup_city = models.CharField(max_length=100, blank=True, null=True)
    pickup_area = models.CharField(max_length=200, blank=True, null=True)
    pickup_pincode = models.CharField(max_length=10, blank=True, null=True)

    contact_number = models.CharField(max_length=15)
    special_instructions = models.TextField(blank=True, null=True)

    assigned_ngo = models.ForeignKey(FoodUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_donations')

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending_admin')
    food_image = models.ImageField(upload_to='donations/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'food_donation'
        ordering = ['-created_at']

class Notification(models.Model):
    recipient = models.ForeignKey(FoodUser, on_delete=models.CASCADE, related_name='notifications')
    sender = models.ForeignKey(FoodUser, on_delete=models.SET_NULL, null=True, blank=True, related_name='sent_notifications')
    donation = models.ForeignKey(FoodDonation, on_delete=models.CASCADE, null=True, blank=True)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'food_notification'
        ordering = ['-created_at']

    def __str__(self):
        return f"To {self.recipient.email}: {self.message[:20]}..."

class DonationRequest(models.Model):
    donation = models.ForeignKey(FoodDonation, on_delete=models.CASCADE, related_name='requests')
    ngo = models.ForeignKey(FoodUser, on_delete=models.CASCADE, related_name='donation_requests')
    request_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default='pending', choices=[
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected')
    ])

    class Meta:
        db_table = 'food_donation_request'
        unique_together = ('donation', 'ngo')
        ordering = ['-request_date']

    def __str__(self):
        return f"{self.ngo.organization_name} requested {self.donation.food_type}"

class HomePageContent(models.Model):

    hero_title = models.CharField(max_length=255, default="Fighting Food Waste, Feeding Communities")
    hero_subtitle = models.TextField(default="Connect surplus food from restaurants and stores with communities in need. Together, we can reduce waste and create a more sustainable future.")
    hero_image_1 = models.URLField(default="", blank=True)
    hero_image_2 = models.URLField(default="", blank=True)
    hero_image_3 = models.URLField(default="", blank=True)
    hero_image_4 = models.URLField(default="", blank=True)
    
    hero_file_1 = models.ImageField(upload_to='home_slideshow/', null=True, blank=True)
    hero_file_2 = models.ImageField(upload_to='home_slideshow/', null=True, blank=True)
    hero_file_3 = models.ImageField(upload_to='home_slideshow/', null=True, blank=True)
    hero_file_4 = models.ImageField(upload_to='home_slideshow/', null=True, blank=True)

    meals_saved_total = models.CharField(max_length=50, default="125k+")
    waste_prevented_total = models.CharField(max_length=50, default="423")

    impact_food_donated = models.CharField(max_length=50, default="847,293")
    impact_meals_provided = models.CharField(max_length=50, default="1,269,440")
    impact_co2_saved = models.CharField(max_length=50, default="423")
    impact_partner_orgs = models.CharField(max_length=50, default="2,500+")

    # Trusted Partners Section
    partner_1_name = models.CharField(max_length=100, default="Fresh Market")
    partner_1_type = models.CharField(max_length=100, default="Grocery Chain")
    partner_1_url = models.URLField(default="", blank=True)
    partner_1_file = models.ImageField(upload_to='partners/', null=True, blank=True)

    partner_2_name = models.CharField(max_length=100, default="City Bistro")
    partner_2_type = models.CharField(max_length=100, default="Restaurant Group")
    partner_2_url = models.URLField(default="", blank=True)
    partner_2_file = models.ImageField(upload_to='partners/', null=True, blank=True)

    partner_3_name = models.CharField(max_length=100, default="Hope Foundation")
    partner_3_type = models.CharField(max_length=100, default="Non-Profit")
    partner_3_url = models.URLField(default="", blank=True)
    partner_3_file = models.ImageField(upload_to='partners/', null=True, blank=True)

    partner_4_name = models.CharField(max_length=100, default="Community Kitchen")
    partner_4_type = models.CharField(max_length=100, default="Food Bank")
    partner_4_url = models.URLField(default="", blank=True)
    partner_4_file = models.ImageField(upload_to='partners/', null=True, blank=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'food_home_page_content'
        verbose_name = 'Home Page Content'
        verbose_name_plural = 'Home Page Content'

    def __str__(self):
        return "Home Page Content Configuration"

class Feedback(models.Model):
    """User feedback/testimonials for the platform"""
    user = models.ForeignKey(FoodUser, on_delete=models.CASCADE, related_name='feedbacks')
    message = models.TextField(help_text="Testimonial message (max 500 characters)", max_length=500)
    rating = models.IntegerField(
        choices=[(1, '1 Star'), (2, '2 Stars'), (3, '3 Stars'), (4, '4 Stars'), (5, '5 Stars')],
        help_text="Rating from 1 to 5 stars"
    )
    role_display = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text="e.g., 'Restaurant Manager', 'NGO Director'"
    )
    organization = models.CharField(
        max_length=200,
        blank=True,
        null=True,
        help_text="e.g., 'Golden Spoon Restaurant', 'Hope Foundation'"
    )
    is_approved = models.BooleanField(default=False, help_text="Admin approval required")
    created_at = models.DateTimeField(auto_now_add=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    approved_by = models.ForeignKey(
        FoodUser,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_feedbacks'
    )

    class Meta:
        db_table = 'food_feedback'
        ordering = ['-created_at']
        verbose_name = 'Feedback'
        verbose_name_plural = 'Feedbacks'

    def __str__(self):
        return f"{self.user.email} - {self.rating} stars - {'Approved' if self.is_approved else 'Pending'}"
