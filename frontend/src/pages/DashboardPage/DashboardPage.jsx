import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchReceipts } from '../../api/client';
import AppHeader from '../../components/AppHeader/AppHeader';
import ReceiptCard from '../../components/ReceiptCard/ReceiptCard';
import ExportButton from '../../components/ExportButton/ExportButton';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchReceipts()
      .then((data) => {
        setReceipts(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  function handleCardClick(receipt) {
    navigate(`/receipts/${receipt.id}`, { state: { receipt } });
  }

  return (
    <>
      <AppHeader />
      <main className={styles.main}>
        <div className={styles.toolbar}>
          <h2 className={styles.heading}>Processed Receipts</h2>
          <ExportButton
            receipts={receipts}
            disabled={receipts.length === 0}
            label="Export to Excel"
          />
        </div>

        {loading && (
          <div className={styles.status}>
            <span className={styles.spinner} aria-label="Loading" />
            Loading receipts…
          </div>
        )}

        {error && (
          <div className={styles.error} role="alert">
            Failed to load receipts: {error}
          </div>
        )}

        {!loading && !error && receipts.length === 0 && (
          <div className={styles.empty}>
            No receipts have been processed yet. Submit a document through the n8n workflow to get started.
          </div>
        )}

        {!loading && !error && receipts.length > 0 && (
          <div className={styles.grid}>
            {receipts.map((receipt) => (
              <ReceiptCard
                key={receipt.id}
                receipt={receipt}
                onClick={() => handleCardClick(receipt)}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
