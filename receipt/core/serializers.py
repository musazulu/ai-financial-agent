from rest_framework import serializers
from .models import Receipt, Item


class ItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Item
        fields = ['name', 'quantity', 'price']


class ReceiptSerializer(serializers.ModelSerializer):
    items = ItemSerializer(many=True)

    class Meta:
        model = Receipt
        fields = [
            'id',

            # 🔥 AI FIELDS
            'type',
            'is_valid',
            'confidence',
            'category',
            'fraud_score',   # ✅ THIS WAS MISSING
            'summary',

            # BASIC
            'store_name',
            'date',
            'time',

            # FINANCIAL
            'total_amount',
            'tax',
            'payment_method',
            'reference_number',
            'sender',
            'new_balance',

            # MEDIA
            'image',

            # ITEMS
            'items',
        ]

    def create(self, validated_data):
        items_data = validated_data.pop('items', [])

        receipt = Receipt.objects.create(**validated_data)

        for item in items_data:
            Item.objects.create(receipt=receipt, **item)

        return receipt