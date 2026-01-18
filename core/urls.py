from django.urls import path
from django.contrib.auth.views import LogoutView
from .views import GameView, HomeView, RegisterView, CustomLoginView

urlpatterns = [
    path('', HomeView.as_view(), name='home'),
    path('play/', GameView.as_view(), name='game'),
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomLoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(next_page='home'), name='logout'),
]
