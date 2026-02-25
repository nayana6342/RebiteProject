import os
import django
import sys

sys.path.append('d:\\MainProject\\backend')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from food.models import FoodDonation, FoodUser, DonationRequest
from food.serializers import FoodDonationSerializer
from rest_framework.renderers import JSONRenderer

def test_serializer():
    print("Testing serializer...")
    try:

        donor = FoodUser.objects.filter(role='donor').first()
        ngo = FoodUser.objects.filter(role='ngo').first()

        if not donor or not ngo:
            print("Skipping test: Helper data (donor/ngo) not found.")
            return

        donation = FoodDonation.objects.filter(donor=donor).first()
        if not donation:
             donation = FoodDonation.objects.create(
                donor=donor,
                food_type="Test Food",
                quantity="10kg",
                description="Test Description",
                pickup_location="Test Loc"
            )
             print("Created temp donation")

        if not DonationRequest.objects.filter(donation=donation, ngo=ngo).exists():
            DonationRequest.objects.create(donation=donation, ngo=ngo)
            print("Created temp request")

        serializer = FoodDonationSerializer(donation)
        data = serializer.data
        print("Serialization successful!")
        print("Requests included:", 'requests' in data)

    except Exception as e:
        print(f"Serialization Failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_serializer()
