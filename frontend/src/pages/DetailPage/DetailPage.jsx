import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { fetchReceipts, BASE_URL } from '../../api/client';
import AppHeader from '../../components/AppHeader/AppHeader';
import AiBadge from '../../components/AiBadge/AiBadge';
import ItemsTable from '../../components/ItemsTable/ItemsTable';
import ExportButton from '../../components/ExportButton/ExportButton';
import styles from './DetailPage.module.css';

export default function DetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [receipt, setReceipt] = useState(location.state?.receipt ?? null);
  const [loading, setLoading] = useState(!location.state?.receipt);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    // If receipt was passed via router state, no need to fetch
    if (receipt) return;

    fetchReceipts()
      .then((data) => {
        const found = data.find((r) => String(r.id) === String(id));
        if (found) {
          setReceipt(found);
        } else {
          setNotFound(true);
        }
        setLoading(false);
      })
      .catch(() => {
        setNotFound(true);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <>
        <AppHeader />
        <main className={styles.main}>
          <div className={styles.status}>
            <span className={styles.spinner} aria-label="Loading" />
            Loading receipt…
          </div>
        </main>
      </>
    );
  }

  if (notFound || !receipt) {
    return (
      <>
        <AppHeader />
        <main className={styles.main}>
          <div className={styles.notFound}>
            <p>Receipt not found.</p>
            <button className={styles.backBtn} onClick={() => navigate('/')}>
              ← Back to Dashboard
            </button>
          </div>
        </main>
      </>
    );
  }

  const imageUrl = receipt.image ? `${BASE_URL}${receipt.image}` : null;

  return (
    <>
      <AppHeader />
      <main className={styles.main}>
        {/* Back navigation */}
        <button className={styles.backBtn} onClick={() => navigate('/')}>
          ← Back to Dashboard
        </button>

        <div className={styles.header}>
          <div>
            <h2 className={styles.storeName}>
              {receipt.store_name || 'Unknown Store'}
            </h2>
            <p className={styles.meta}>
              {receipt.date ?? '—'} {receipt.time ? `· ${receipt.time}` : ''}
            </p>
          </div>
          <ExportButton
            receipts={[receipt]}
            disabled={false}
            label="Export to Excel"
          />
        </div>

        {/* AI Badge */}
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>AI Analysis</h3>
          <AiBadge
            isValid={receipt.is_valid}
            confidence={receipt.confidence}
            fraudScore={receipt.fraud_score}
            category={receipt.category}
          />
          {receipt.summary && (
            <p className={styles.summary}>{receipt.summary}</p>
          )}
        </section>

        {/* EcoCash-specific fields */}
        {receipt.type === 'ecocash' && (
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>EcoCash Transaction</h3>
            <dl className={styles.details}>
              <div className={styles.detailRow}>
                <dt>From (Sender)</dt>
                <dd>{receipt.sender || receipt.store_name || '—'}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>Reference Number</dt>
                <dd className={styles.refNumber}>
                  {receipt.reference_number || '—'}
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt>Amount Received</dt>
                <dd>
                  {receipt.total_amount != null
                    ? `$${Number(receipt.total_amount).toFixed(2)}`
                    : '—'}
                </dd>
              </div>
              {receipt.new_balance != null && (
                <div className={styles.detailRow}>
                  <dt>New Balance</dt>
                  <dd>${Number(receipt.new_balance).toFixed(2)}</dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {/* Receipt details */}
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Details</h3>
          <dl className={styles.details}>
            <div className={styles.detailRow}>
              <dt>Type</dt>
              <dd>{receipt.type}</dd>
            </div>
            {receipt.type !== 'ecocash' && (
              <>
                <div className={styles.detailRow}>
                  <dt>Total Amount</dt>
                  <dd>
                    {receipt.total_amount != null
                      ? `$${Number(receipt.total_amount).toFixed(2)}`
                      : '—'}
                  </dd>
                </div>
                <div className={styles.detailRow}>
                  <dt>Tax</dt>
                  <dd>
                    {receipt.tax != null
                      ? `$${Number(receipt.tax).toFixed(2)}`
                      : '—'}
                  </dd>
                </div>
              </>
            )}
            <div className={styles.detailRow}>
              <dt>Payment Method</dt>
              <dd>{receipt.payment_method ?? '—'}</dd>
            </div>
            <div className={styles.detailRow}>
              <dt>Category</dt>
              <dd>{receipt.category ?? '—'}</dd>
            </div>
            <div className={styles.detailRow}>
              <dt>Confidence</dt>
              <dd>{receipt.confidence}%</dd>
            </div>
            <div className={styles.detailRow}>
              <dt>Fraud Score</dt>
              <dd>{receipt.fraud_score}</dd>
            </div>
            <div className={styles.detailRow}>
              <dt>Valid</dt>
              <dd>{receipt.is_valid ? 'Yes' : 'No'}</dd>
            </div>
          </dl>
        </section>

        {/* Line items */}
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Line Items</h3>
          <ItemsTable items={receipt.items} />
        </section>

        {/* Receipt image */}
        {imageUrl && (
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Receipt Image</h3>
            <img
              src={imageUrl}
              alt="Receipt"
              className={styles.receiptImage}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </section>
        )}
      </main>
    </>
  );
}
