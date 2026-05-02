from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.generics import ListAPIView

from .models import Receipt
from .serializers import ReceiptSerializer


def calculate_fraud_score(data):
    fraud_score = 0
    reasons = []

    # ✅ USE REAL OCR TEXT (CRITICAL FIX)
    text = (data.get('raw_text') or "").lower()

    items = data.get('items', [])
    total = data.get('total_amount')

    # ----------------------------
    # RECEIPT LOGIC
    # ----------------------------
    if data.get('type') == 'receipt':

        if not items:
            fraud_score += 30
            reasons.append("No items on receipt")

        if items and total:
            calculated_total = sum(
                (item.get('price', 0) * item.get('quantity', 1))
                for item in items
            )

            # ✅ tolerance fix
            if abs(calculated_total - total) > 2:
                fraud_score += 25
                reasons.append("Total mismatch")

        if not data.get('store_name'):
            fraud_score += 15
            reasons.append("Missing store")

    # ----------------------------
    # ECOCASH LOGIC (FIXED)
    # ----------------------------
    if data.get('type') == 'ecocash':

        # Check reference number — dedicated field first, then raw_text fallback
        has_reference = (
            bool(data.get('reference_number'))
            or any(x in text for x in ["ref", "reference", "transaction id", "txn"])
        )
        if not has_reference:
            fraud_score += 30
            reasons.append("Missing reference")

        # Check balance — dedicated field first, then raw_text fallback
        has_balance = (
            data.get('new_balance') is not None
            or any(x in text for x in ["balance", "new balance"])
        )
        if not has_balance:
            fraud_score += 20
            reasons.append("Missing balance")

        # Sender — use store_name or dedicated sender field
        has_sender = bool(data.get('sender')) or bool(data.get('store_name'))
        if not has_sender:
            fraud_score += 20
            reasons.append("Missing sender")

    return fraud_score, reasons


class ReceiptCreateView(APIView):
    def post(self, request):
        data = request.data.copy()

        # ----------------------------
        # TYPE DETECTION (FIXED)
        # ----------------------------
        raw_text = data.get('raw_text', "").lower()

        if any(x in raw_text for x in ["ecocash", "received", "balance"]):
            data['type'] = 'ecocash'
        else:
            data['type'] = 'receipt'

        # ----------------------------
        # FRAUD ENGINE
        # ----------------------------
        fraud_score, reasons = calculate_fraud_score(data)

        is_valid = fraud_score < 40
        confidence = max(0, 100 - fraud_score)

        # ----------------------------
        # CATEGORY
        # ----------------------------
        payment_method = str(data.get('payment_method', '')).lower()

        if "ecocash" in payment_method:
            category = "Mobile Money"
        elif "cash" in payment_method:
            category = "Cash"
        else:
            category = "Other"

        # ----------------------------
        # SUMMARY (SMART FIX)
        # ----------------------------
        if data.get('type') == 'ecocash':
            sender = data.get('sender') or data.get('store_name') or 'Unknown'
            ref = data.get('reference_number') or 'N/A'
            summary = f"Received ${data.get('total_amount')} via EcoCash from {sender} (Ref: {ref})"
        else:
            summary = f"You spent ${data.get('total_amount')} at {data.get('store_name')}"

        if reasons:
            summary += f" ⚠ Issues: {', '.join(reasons)}"

        # ----------------------------
        # SAVE
        # ----------------------------
        data.update({
            "fraud_score": fraud_score,
            "is_valid": is_valid,
            "confidence": confidence,
            "category": category,
            "summary": summary,
        })

        serializer = ReceiptSerializer(data=data)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ReceiptListView(ListAPIView):
    queryset = Receipt.objects.all().order_by('-id')
    serializer_class = ReceiptSerializer