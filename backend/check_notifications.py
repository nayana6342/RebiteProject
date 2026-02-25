import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from food.models import Notification, FoodUser

donor_users = FoodUser.objects.filter(role='donor')
print(f'Total donors: {donor_users.count()}\n')

for donor in donor_users:
    notifs = Notification.objects.filter(recipient=donor)
    unread = notifs.filter(is_read=False).count()
    read = notifs.filter(is_read=True).count()

    if notifs.count() > 0:
        print(f'Donor: {donor.email}')
        print(f'  Total notifications: {notifs.count()}')
        print(f'  Unread: {unread}')
        print(f'  Read: {read}')
        print()

null_recipient_notifs = Notification.objects.filter(recipient__isnull=True)
print(f'\nNotifications with null recipient: {null_recipient_notifs.count()}')
