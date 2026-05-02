from django.db import models


class Receipt(models.Model):
    # ----------------------------
    # BASIC INFO
    # ----------------------------
    store_name = models.CharField(max_length=255, null=True, blank=True)
    date = models.CharField(max_length=50, null=True, blank=True)
    time = models.CharField(max_length=50, null=True, blank=True)

    # ----------------------------
    # FINANCIALS
    # ----------------------------
    total_amount = models.FloatField(null=True, blank=True)
    tax = models.FloatField(null=True, blank=True)
    payment_method = models.CharField(max_length=50, null=True, blank=True)

    # ----------------------------
    # ECOCASH SPECIFIC
    # ----------------------------
    reference_number = models.CharField(max_length=100, null=True, blank=True)
    sender = models.CharField(max_length=255, null=True, blank=True)
    new_balance = models.FloatField(null=True, blank=True)

    # 🔥 IMPORTANT (FIX)
    raw_text = models.TextField(null=True, blank=True)

    # ----------------------------
    # AI INTELLIGENCE
    # ----------------------------
    TYPE_CHOICES = [
        ('receipt', 'Receipt'),
        ('ecocash', 'EcoCash'),
    ]

    type = models.CharField(max_length=50, choices=TYPE_CHOICES, default='receipt')

    is_valid = models.BooleanField(default=True)

    confidence = models.IntegerField(default=0)

    category = models.CharField(max_length=100, null=True, blank=True)

    fraud_score = models.IntegerField(default=0)

    summary = models.TextField(null=True, blank=True)

    # ----------------------------
    # MEDIA
    # ----------------------------
    image = models.ImageField(upload_to='receipts/', null=True, blank=True)

    # ----------------------------
    # METADATA
    # ----------------------------
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.store_name or f"Receipt {self.id}"


class Item(models.Model):
    receipt = models.ForeignKey(Receipt, related_name='items', on_delete=models.CASCADE)

    name = models.CharField(max_length=255)
    quantity = models.IntegerField(default=1)
    price = models.FloatField(default=0)

    def __str__(self):
        return f"{self.name} (x{self.quantity})"