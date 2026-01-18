from django.core.management.base import BaseCommand
from core.models import Challenge
import random

class Command(BaseCommand):
    help = 'Seeds the database with funny Truth or Dare challenges'

    def handle(self, *args, **kwargs):
        truths = [
            "What is the most embarrassing thing you've ever done in public?",
            "Have you ever peed in a pool?",
            "What is your biggest fear?",
            "Who is your secret crush?",
            "What is the last lie you told?",
            "If you could be any animal, what would you be and why?",
            "What is the weirdest thing you've ever eaten?",
            "Who is your favorite person in this room?",
            "What is your biggest regret?",
            "Have you ever cheated on a test?",
             "If you had to marry one person in this room, who would it be?",
            "What's the grossest thing you've done today?",
             "Have you ever stalked an ex on social media?",
             "What's the longest you've gone without showering?",
             "Who is the last person you texted?",
              "What's your worst habit?",
             "Have you ever stolen something?",
             "What's the most trouble you've ever been in?",
             "If you were invisible for a day, what would you do?",
             "What is the worst gift you have ever received?",
             "If you could swap lives with anyone in this room for a day, who would it be?",
             "What is the most childish thing you still do?",
             "Have you ever let someone else take the blame for something you did?",
             "What is the most embarrassing nickname you have ever had?",
             "What's the silliest thing you have an emotional attachment to?",
        ]

        dares = [
            "Do your best chicken dance outside on the lawn.",
            "Sing the chorus of your favorite song.",
            "Let the group look through your phone for one minute.",
            "Eat a spoonful of mustard.",
            "Text your crush and tell them you like them.",
            "Do 10 pushups.",
            "Speak in an accent for the next 3 rounds.",
            "Let someone draw on your face with a marker.",
            "Hold your breath for 30 seconds.",
            "Do a cartwheel.",
             "Let the person to your left do your makeup.",
            "Dance with no music for 1 minute.",
            "Imitate a monkey until your next turn.",
             "Eat a raw onion slice.",
             "Walk like a crab to the other side of the room.",
             "Let the group style your hair.",
             "Bark like a dog.",
             "Wear your socks on your hands for the next 3 rounds.",
             "Spin around 10 times and then try to walk in a straight line.",
             "Let someone tickle you for 30 seconds.",
             "Talk like a robot for the rest of the game.",
             "Recite the alphabet backwards.",
             "Act like a statue for 1 minute.",
             "Hug a tree (or a lamp post/pillow if inside).",
             "Yell out the first word that comes to your mind right now.",
        ]

        challenges = []
        for t in truths:
             if not Challenge.objects.filter(text=t, type='TRUTH').exists():
                challenges.append(Challenge(text=t, type='TRUTH', rating=1))
        
        for d in dares:
             if not Challenge.objects.filter(text=d, type='DARE').exists():
                challenges.append(Challenge(text=d, type='DARE', rating=2))

        Challenge.objects.bulk_create(challenges)
        self.stdout.write(self.style.SUCCESS(f'Successfully seeded {len(challenges)} challenges'))
