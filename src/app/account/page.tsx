'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUser } from '../../context/UserContext';
import styles from './Account.module.css';

export default function AccountPage() {
    const { user, isLoggedIn, logout } = useUser();
    const router = useRouter();

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    if (!isLoggedIn) {
        return (
            <div className={styles.container}>
                <div className={styles.guestCard}>
                    <h1 className={styles.title}>My Account</h1>

                    <div className={styles.guestMessage}>
                        <p className={styles.messageEn}>
                            You are browsing as a guest. Sign in to personalize your experience.
                        </p>
                        <p className={styles.messageAr}>
                            أنت الآن بتتصفح كمستخدم زائر. تقدر تسجّل دخول عشان نخصص التجربة ليك.
                        </p>
                    </div>

                    <Link href="/login" className="btn btn-primary">
                        Sign In
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.accountCard}>
                <h1 className={styles.title}>My Account</h1>

                <div className={styles.userInfo}>
                    <div className={styles.infoRow}>
                        <span className={styles.label}>Name:</span>
                        <span className={styles.value}>{user?.name}</span>
                    </div>

                    <div className={styles.infoRow}>
                        <span className={styles.label}>Email:</span>
                        <span className={styles.value}>{user?.email}</span>
                    </div>
                </div>

                <div className={styles.disclaimer}>
                    <p className={styles.disclaimerEn}>
                        This is not a real account system. Your info is stored only in this
                        browser to personalize the greeting.
                    </p>
                    <p className={styles.disclaimerAr}>
                        ده مش نظام حسابات حقيقي، البيانات محفوظة محليًا في المتصفح بس عشان
                        التحية في الهيدر.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-ghost"
                >
                    Logout
                </button>
            </div>
        </div>
    );
}
