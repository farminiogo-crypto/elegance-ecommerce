'use client';

import { useState, FormEvent } from 'react';
import { useUser } from '../../context/UserContext';
import { useRouter } from 'next/navigation';
import styles from './Login.module.css';

export default function LoginPage() {
    const { login, isLoggedIn } = useUser();
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (name.trim() && email.trim()) {
            login(name, email);
            router.push('/');
        }
    };

    const continueAsGuest = () => {
        router.push('/shop');
    };

    if (isLoggedIn) {
        router.push('/');
        return null;
    }

    return (
        <div className={styles.container}>
            <div className={styles.loginCard}>
                <h1 className={styles.title}>Sign in (optional)</h1>
                <p className={styles.subtitle}>Personalize your experience</p>

                <div className={styles.explanation}>
                    <p className={styles.explainEn}>
                        You can sign in with your name and email to personalize your experience
                        (greeting only). Or you can continue as a guest – no account will be created.
                    </p>
                    <p className={styles.explainAr}>
                        تقدر تدخل باسمك وإيميلك عشان نحيّيك في الهيدر بس.
                        <br />
                        أو تكمل كـ زائر بدون إنشاء حساب أو تسجيل فعلي.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label htmlFor="name">Full Name</label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="email">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your.email@example.com"
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                        Sign In
                    </button>
                </form>

                <div className={styles.divider}>
                    <span>OR</span>
                </div>

                <button
                    type="button"
                    onClick={continueAsGuest}
                    className={`btn btn-ghost ${styles.guestBtn}`}
                >
                    Continue as guest
                </button>
            </div>
        </div>
    );
}
