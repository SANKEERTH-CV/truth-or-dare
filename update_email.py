import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from django.contrib.auth.models import User

try:
    user = User.objects.get(username='admin')
    user.email = 'sankeerthcv76@gmail.com'
    user.save()
    print(f"Successfully updated email for user '{user.username}' to '{user.email}'")
except User.DoesNotExist:
    print("User 'admin' does not exist.")
