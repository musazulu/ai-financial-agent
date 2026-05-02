import { exportReceiptsToExcel } from '../../utils/exportExcel';
import styles from './ExportButton.module.css';

/**
 * ExportButton — triggers an Excel download of the provided receipts.
 *
 * @param {Array}   receipts - Receipt objects to export
 * @param {boolean} disabled - Disables the button when true (e.g. no receipts loaded)
 * @param {string}  label    - Button text
 */
export default function ExportButton({ receipts, disabled, label }) {
  function handleClick() {
    if (!disabled && receipts && receipts.length > 0) {
      exportReceiptsToExcel(receipts);
    }
  }

  return (
    <button
      className={styles.button}
      onClick={handleClick}
      disabled={disabled}
      type="button"
      aria-label={label}
    >
      <span className={styles.icon} aria-hidden="true">⬇</span>
      {label}
    </button>
  );
}
