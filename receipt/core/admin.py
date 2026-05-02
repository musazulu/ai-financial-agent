from django.contrib import admin
from .models import Receipt, Item


class ItemInline(admin.TabularInline):
    model = Item
    extra = 1


@admin.register(Receipt)
class ReceiptAdmin(admin.ModelAdmin):
    list_display = ('store_name', 'date', 'time', 'total_amount', 'payment_method')
    inlines = [ItemInline]


@admin.register(Item)
class ItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'quantity', 'price', 'receipt')