import styles from './AppHeader.module.css';

export default function AppHeader() {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Receipt Dashboard</h1>
    </header>
  );
}
