import styles from './ItemsTable.module.css';

/**
 * ItemsTable — renders a table of line items for a receipt.
 *
 * @param {Array<{name: string, quantity: number, price: number}>} items - Line items to display
 */
export default function ItemsTable({ items }) {
  const hasItems = Array.isArray(items) && items.length > 0;

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Quantity</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          {hasItems ? (
            items.map((item, index) => (
              <tr key={index}>
                <td>{item.name}</td>
                <td>{item.quantity}</td>
                <td>${Number(item.price).toFixed(2)}</td>
              </tr>
            ))
          ) : (
            <tr className={styles.emptyRow}>
              <td colSpan={3}>No line items found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
