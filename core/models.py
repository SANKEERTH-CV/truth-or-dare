from django.db import models

class Challenge(models.Model):
    TYPE_CHOICES = [
        ('TRUTH', 'Truth'),
        ('DARE', 'Dare'),
    ]
    
    text = models.TextField()
    type = models.CharField(max_length=5, choices=TYPE_CHOICES)
    rating = models.IntegerField(default=1, help_text="1 (Mild) to 5 (Spicy)")

    def __str__(self):
        return f"[{self.type}] {self.text[:50]}"
