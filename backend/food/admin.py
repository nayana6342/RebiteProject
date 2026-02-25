from django.contrib import admin
from .models import FoodDonation, FoodUser

@admin.register(FoodDonation)
class FoodDonationAdmin(admin.ModelAdmin):
    list_display = ('id', 'donor', 'food_type', 'quantity', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('donor__email', 'description')
    readonly_fields = ('created_at', 'updated_at')
    fieldsets = (
        ('Donor Information', {
            'fields': ('donor',)
        }),
        ('Food Details', {
            'fields': ('food_type', 'quantity', 'description', 'expiry_date', 'special_instructions')
        }),
        ('Pickup Information', {
            'fields': ('pickup_time', 'pickup_location', 'contact_number')
        }),
        ('Status', {
            'fields': ('status',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

@admin.register(FoodUser)
class FoodUserAdmin(admin.ModelAdmin):
    list_display = ('email', 'first_name', 'last_name', 'role', 'is_approved', 'is_active')
    list_filter = ('role', 'is_approved', 'is_active')
    search_fields = ('email', 'first_name', 'last_name')
