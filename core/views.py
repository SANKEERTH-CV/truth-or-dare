from django.shortcuts import render, redirect
from django.views.generic import TemplateView, CreateView
from django.contrib.auth.views import LoginView
from django.contrib.auth.mixins import LoginRequiredMixin
from django.urls import reverse_lazy
from django.contrib.auth import login
import json
from .models import Challenge
from .forms import RegisterForm

class HomeView(TemplateView):
    template_name = 'core/home.html'

class RegisterView(CreateView):
    form_class = RegisterForm
    template_name = 'core/register.html'
    success_url = reverse_lazy('game')

    def form_valid(self, form):
        user = form.save()
        login(self.request, user)  # Auto-login after registration
        return redirect('game')

class CustomLoginView(LoginView):
    template_name = 'core/login.html'
    redirect_authenticated_user = True

    def get_success_url(self):
        return reverse_lazy('game')

class GameView(LoginRequiredMixin, TemplateView):
    template_name = 'core/game.html'
    login_url = 'login'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        # Serialize all challenges to JSON for the frontend to use randomly
        truths = list(Challenge.objects.filter(type='TRUTH').values('text', 'rating'))
        dares = list(Challenge.objects.filter(type='DARE').values('text', 'rating'))
        
        context['challenges_json'] = {
            'truth': truths,
            'dare': dares
        }
        return context
