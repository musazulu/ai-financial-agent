import styles from './AiBadge.module.css';

/**
 * AiBadge — displays AI analysis results for a receipt.
 *
 * @param {boolean}     isValid      - Whether the receipt passed AI validation
 * @param {number}      confidence   - Confidence score 0–100
 * @param {number}      fraudScore   - Fraud risk score 0–100
 * @param {string|null} category     - Detected expense category, or null
 */
export default function AiBadge({ isValid, confidence, fraudScore, category }) {
  const isFraudWarning = fraudScore >= 40;

  return (
    <div className={`${styles.badge}${isValid === false ? ` ${styles.invalid}` : ''}`}>
      {/* Validity */}
      <span
        className={`${styles.chip} ${isValid ? styles.validChip : styles.invalidChip}`}
      >
        {isValid ? '✓ Valid' : '✗ Invalid'}
      </span>

      {/* Confidence */}
      <span className={styles.chip}>
        Confidence: {confidence}%
      </span>

      {/* Fraud Score */}
      <span className={`${styles.chip}${isFraudWarning ? ` ${styles.fraudWarning}` : ''}`}>
        Fraud: {fraudScore}
      </span>

      {/* Category */}
      <span className={styles.chip}>
        {category ?? '—'}
      </span>
    </div>
  );
}
