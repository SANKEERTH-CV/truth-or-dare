from django.contrib import admin
from .models import Challenge

@admin.register(Challenge)
class ChallengeAdmin(admin.ModelAdmin):
    list_display = ('type', 'text', 'rating')
    list_filter = ('type', 'rating')
    search_fields = ('text',)
