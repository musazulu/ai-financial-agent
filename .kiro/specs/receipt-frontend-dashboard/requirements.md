# Requirements Document

## Introduction

This feature completes the React + Vite frontend for the receipt automation app. The backend (Django REST API) and the n8n processing pipeline are already working — n8n handles document upload, AI extraction via OpenAI, and POSTing the result to the backend. The frontend's job is to display the processed receipts, surface the AI analysis results (fraud score, confidence, category, validity), and let users drill into individual receipt details including line items.

The app supports two receipt types: standard retail receipts and EcoCash mobile money confirmations.

---

## Glossary

- **Dashboard**: The main page that lists all processed receipts in a summary view.
- **Receipt_Card**: A UI component that displays a single receipt's summary on the Dashboard.
- **Detail_View**: A full-page or modal view showing all fields and line items for one receipt.
- **API_Client**: The frontend module responsible for fetching data from the Django REST API.
- **Receipt**: A processed document of type `receipt` or `ecocash`, stored in the backend.
- **Item**: A line item belonging to a Receipt, with name, quantity, and price.
- **Fraud_Score**: An integer (0–100) computed by the backend indicating the likelihood of fraud.
- **Confidence**: An integer (0–100) computed by the backend indicating AI extraction confidence.
- **AI_Badge**: A visual indicator component that renders Fraud_Score, Confidence, category, and validity status.
- **Router**: The client-side routing library (react-router-dom) used to navigate between pages.
- **Export_Module**: The frontend utility responsible for converting receipt data into a downloadable Excel file.

---

## Requirements

### Requirement 1: Receipt Dashboard Page

**User Story:** As a user, I want to see all processed receipts on a dashboard, so that I can quickly review what has been captured by the automation pipeline.

#### Acceptance Criteria

1. WHEN the Dashboard page loads, THE API_Client SHALL fetch all receipts from `GET /api/receipts/list/`.
2. WHILE the fetch is in progress, THE Dashboard SHALL display a loading indicator.
3. IF the fetch fails, THEN THE Dashboard SHALL display an error message describing the failure.
4. WHEN receipts are returned, THE Dashboard SHALL render one Receipt_Card per receipt.
5. THE Dashboard SHALL display receipts ordered from most recent to oldest (matching backend ordering by descending id).
6. WHEN no receipts exist, THE Dashboard SHALL display an empty-state message informing the user that no receipts have been processed yet.

---

### Requirement 2: Receipt Card Summary

**User Story:** As a user, I want each receipt card to show key information at a glance, so that I can identify receipts without opening each one.

#### Acceptance Criteria

1. THE Receipt_Card SHALL display the store name, or "Unknown Store" when `store_name` is null.
2. THE Receipt_Card SHALL display the receipt date and time.
3. THE Receipt_Card SHALL display the total amount formatted as a currency value.
4. THE Receipt_Card SHALL display the receipt type (`receipt` or `ecocash`) as a visible label.
5. THE Receipt_Card SHALL render an AI_Badge showing the validity status (`is_valid`), confidence percentage, fraud score, and category.
6. WHEN `is_valid` is false, THE AI_Badge SHALL use a visually distinct style (e.g. red/warning color) to draw attention to invalid receipts.
7. WHEN `fraud_score` is 40 or above, THE AI_Badge SHALL display a fraud warning indicator.
8. WHEN a Receipt_Card is clicked, THE Router SHALL navigate to the Detail_View for that receipt.

---

### Requirement 3: Receipt Detail View

**User Story:** As a user, I want to open a receipt and see all its details including line items and AI analysis, so that I can fully review what was extracted.

#### Acceptance Criteria

1. WHEN the Detail_View loads for a given receipt id, THE API_Client SHALL retrieve the receipt data from the already-fetched list or re-fetch from `GET /api/receipts/list/`.
2. THE Detail_View SHALL display all receipt fields: store name, date, time, total amount, tax, payment method, type, category, summary, confidence, fraud score, and validity.
3. THE Detail_View SHALL display the AI summary text from the `summary` field.
4. WHEN the receipt has one or more items, THE Detail_View SHALL render a table listing each item's name, quantity, and price.
5. WHEN the receipt has no items, THE Detail_View SHALL display a message indicating no line items were found.
6. WHEN the receipt has an image, THE Detail_View SHALL display the receipt image.
7. THE Detail_View SHALL provide a navigation control to return to the Dashboard.

---

### Requirement 4: Client-Side Routing

**User Story:** As a user, I want to navigate between the dashboard and receipt details without full page reloads, so that the app feels fast and responsive.

#### Acceptance Criteria

1. THE Router SHALL provide a route for the Dashboard at path `/`.
2. THE Router SHALL provide a route for the Detail_View at path `/receipts/:id`.
3. WHEN a user navigates directly to `/receipts/:id` in the browser, THE Router SHALL render the Detail_View for that id.
4. IF a user navigates to an unknown path, THEN THE Router SHALL redirect to the Dashboard at `/`.

---

### Requirement 5: API Client Module

**User Story:** As a developer, I want a dedicated API client module, so that all backend communication is centralised and easy to maintain.

#### Acceptance Criteria

1. THE API_Client SHALL export a function that fetches all receipts from `GET /api/receipts/list/` and returns the parsed JSON array.
2. IF the HTTP response status is not in the 2xx range, THEN THE API_Client SHALL throw an error with the HTTP status code and message.
3. THE API_Client SHALL read the backend base URL from a Vite environment variable (`VITE_API_BASE_URL`), falling back to `http://localhost:8000` when the variable is not set.

---

### Requirement 7: Excel Export

**User Story:** As a user, I want to download all processed receipts as an Excel file, so that I can analyse or share the data outside the app.

#### Acceptance Criteria

1. THE Dashboard SHALL display an "Export to Excel" button.
2. WHEN the export button is clicked, THE Export_Module SHALL generate an Excel workbook containing all currently loaded receipts.
3. THE Excel workbook SHALL include a "Receipts" sheet with one row per receipt containing: id, store name, date, time, total amount, tax, payment method, type, category, confidence, fraud score, validity, and summary.
4. WHEN a receipt has line items, THE Export_Module SHALL include a second sheet named "Items" with columns: receipt id, store name, item name, quantity, and price.
5. THE Export_Module SHALL trigger a browser download of the file named `receipts-export-{YYYY-MM-DD}.xlsx` using the current date.
6. WHEN no receipts are loaded, THE export button SHALL be disabled.
7. THE Detail_View SHALL also provide an export button to download that single receipt as an Excel file.

---

### Requirement 6: Responsive Layout

**User Story:** As a user, I want the dashboard to be usable on both desktop and mobile screens, so that I can check receipts from any device.

#### Acceptance Criteria

1. THE Dashboard SHALL display Receipt_Cards in a responsive grid that shows multiple columns on screens wider than 768px and a single column on narrower screens.
2. THE Detail_View SHALL use a single-column layout on screens narrower than 768px.
3. THE Dashboard SHALL include a header displaying the application name.
