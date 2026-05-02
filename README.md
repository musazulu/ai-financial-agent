# AI Financial Agent

An automated receipt and EcoCash transaction processing system built for Zimbabwe. Upload a receipt or EcoCash confirmation through the n8n workflow — the AI extracts structured data, runs fraud detection, and stores the result. The React dashboard lets you review, inspect, and export all processed transactions.

---

## Features

- **Automated processing** via n8n: document upload → AI extraction (OpenAI) → Django backend
- **Fraud detection** — scores each transaction and flags issues (missing reference, total mismatch, etc.)
- **EcoCash support** — extracts sender, reference number, and new balance from mobile money confirmations
- **Receipt support** — extracts store name, items, totals, and payment method
- **Dashboard** — responsive card grid showing all processed receipts with AI analysis badges
- **Detail view** — full transaction breakdown including line items and receipt image
- **Excel export** — download all receipts or a single receipt as a `.xlsx` file (two sheets: Receipts + Items)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Automation | n8n (self-hosted) |
| AI | OpenAI GPT (via n8n) |
| Backend | Django 5 + Django REST Framework |
| Database | SQLite (dev) |
| Frontend | React 19 + Vite |
| Routing | react-router-dom v6 |
| Excel export | SheetJS (xlsx) |
| Styling | CSS Modules |

---

## Project Structure

```
receipt/                  # Django backend
  core/
    models.py             # Receipt + Item models
    views.py              # API views + fraud engine
    serializers.py        # DRF serializers
    urls.py               # API routes
  receipt/
    settings.py           # Django settings

frontend/                 # React + Vite frontend
  src/
    api/client.js         # fetchReceipts() API client
    utils/exportExcel.js  # SheetJS export utility
    components/
      AppHeader/          # Fixed top navigation bar
      AiBadge/            # Fraud/confidence/validity chips
      ReceiptCard/        # Dashboard summary card
      ItemsTable/         # Line items table
      ExportButton/       # Excel download button
    pages/
      DashboardPage/      # Main receipt grid
      DetailPage/         # Full receipt detail view
    App.jsx               # Routes
    main.jsx              # React root
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- n8n (self-hosted, running on port 5678)
- OpenAI API key (configured in n8n)

### Backend setup

```bash
# From the project root
python -m venv my_venv
my_venv\Scripts\activate        # Windows
# source my_venv/bin/activate   # Mac/Linux

pip install django djangorestframework django-cors-headers pillow

cd receipt
python manage.py migrate
python manage.py runserver
```

Django runs at `http://localhost:8000`

### Frontend setup

```bash
cd frontend
npm install
npm run dev
```

React runs at `http://localhost:5173` (or 5174 if port is taken)

### API endpoints

| Method | URL | Description |
|---|---|---|
| POST | `/api/receipts/` | Create receipt (called by n8n) |
| GET | `/api/receipts/list/` | List all receipts |

---

## n8n Workflow

The workflow runs automatically when a document is submitted:

1. **On form submission** — receives the uploaded document
2. **Extract text** — pulls markdown text from the document
3. **Message a model** — OpenAI extracts structured JSON (type, store, items, reference, fraud score, etc.)
4. **Code in JavaScript** — flattens the nested AI response into a flat object
5. **HTTP Request** — POSTs the flat object to `POST /api/receipts/`

### JavaScript node (flatten AI response)

```javascript
const raw = $input.first().json.message.content;
const parsed = JSON.parse(raw);

const data = parsed.data || {};
const analysis = parsed.analysis || {};

return [{
  json: {
    type: parsed.type,
    store_name: data.store_name || null,
    sender: data.sender || null,
    reference_number: data.reference_number || null,
    new_balance: data.new_balance || null,
    date: data.date || null,
    time: data.time || null,
    total_amount: data.total_amount || null,
    tax: data.tax || null,
    payment_method: data.payment_method || null,
    raw_text: data.raw_text || null,
    items: data.items || [],
  }
}];
```

---

## Environment Variables

Create `frontend/.env.local`:

```
VITE_API_BASE_URL=http://localhost:8000
```

---

## License

MIT
