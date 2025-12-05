import Link from 'next/link';
import FitAssistantWizard from '../../components/fitAssistant/FitAssistantWizard';
import styles from './FitAssistant.module.css';

export default function FitAssistantPage() {
  return (
    <section>
      {/* Breadcrumbs */}
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span className={styles.separator}>/</span>
        <span className={styles.currentPage}>Fit Assistant</span>
      </nav>

      <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
        <h1 className="section-title">Fit Assistant</h1>
        <p style={{ fontSize: 'var(--text-lg)', color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
          Answer a few simple questions and we&apos;ll suggest classic pieces perfectly tailored to your preferences and body shape.
        </p>
      </div>
      <FitAssistantWizard />
    </section>
  );
}
