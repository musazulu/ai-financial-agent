import AiBadge from '../AiBadge/AiBadge';
import styles from './ReceiptCard.module.css';

/**
 * ReceiptCard — displays a summary of a single receipt.
 *
 * @param {object}   receipt  - Receipt object from the API
 * @param {function} onClick  - Called when the card is clicked or activated via keyboard
 */
export default function ReceiptCard({ receipt, onClick }) {
  const isEcocash = receipt.type === 'ecocash';

  // For EcoCash show sender name; for regular receipts show store name
  const displayName = isEcocash
    ? (receipt.sender || receipt.store_name || 'Unknown Sender')
    : (receipt.store_name || 'Unknown Store');

  const date = receipt.date ?? '—';
  const time = receipt.time ?? '—';
  const amount =
    receipt.total_amount != null
      ? `$${Number(receipt.total_amount).toFixed(2)}`
      : '—';

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.();
    }
  }

  return (
    <div
      className={styles.card}
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.storeName}>{displayName}</div>

      <div className={styles.meta}>
        {date} {time !== '—' ? `· ${time}` : ''}
      </div>

      <div className={styles.typeLabel}>{receipt.type}</div>

      {/* Show reference number on the card for EcoCash */}
      {isEcocash && receipt.reference_number && (
        <div className={styles.refNumber}>Ref: {receipt.reference_number}</div>
      )}

      <div className={styles.amount}>{amount}</div>

      <div className={styles.aiBadgeWrapper}>
        <AiBadge
          isValid={receipt.is_valid}
          confidence={receipt.confidence}
          fraudScore={receipt.fraud_score}
          category={receipt.category}
        />
      </div>
    </div>
  );
}
