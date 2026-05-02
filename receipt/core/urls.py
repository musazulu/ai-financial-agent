from django.urls import path
from .views import ReceiptCreateView, ReceiptListView

urlpatterns = [
    path('receipts/', ReceiptCreateView.as_view(), name='create-receipt'),
    path('receipts/list/', ReceiptListView.as_view(), name='list-receipts'),
]