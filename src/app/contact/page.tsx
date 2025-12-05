'use client';

import { useState, FormEvent } from 'react';
import styles from './Contact.module.css';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!formData.email.includes('@')) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Message validation
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      // Form is valid
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFormData({ name: '', email: '', message: '' });
        setErrors({});
      }, 5000);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1 className="section-title">Get in Touch</h1>
        <p className={styles.subtitle}>
          We&apos;d love to hear from you. Whether you have a question about our collection,
          need style advice, or just want to chat about fashion, we&apos;re here to help.
        </p>
      </div>

      <div className={styles.content}>
        <div className={styles.contactInfo}>
          <h2>Contact Information</h2>

          <div className={styles.infoItem}>
            <h3>Email</h3>
            <a href="mailto:contact@elegance-shop.com" className={styles.emailLink}>
              contact@elegance-shop.com
            </a>
          </div>

          <div className={styles.infoItem}>
            <h3>Follow Us</h3>
            <div className={styles.socialLinks}>
              <a
                href="https://instagram.com/"
                target="_blank"
                rel="noreferrer"
                className={styles.socialLink}
                aria-label="Instagram"
              >
                Instagram
              </a>
              <a
                href="https://facebook.com/"
                target="_blank"
                rel="noreferrer"
                className={styles.socialLink}
                aria-label="Facebook"
              >
                Facebook
              </a>
              <a
                href="https://pinterest.com/"
                target="_blank"
                rel="noreferrer"
                className={styles.socialLink}
                aria-label="Pinterest"
              >
                Pinterest
              </a>
            </div>
          </div>

          <div className={styles.infoItem}>
            <h3>Location</h3>
            <p>Cairo, Egypt</p>
          </div>
        </div>

        <div className={styles.formSection}>
          <h2>Send Us a Message</h2>

          {submitted ? (
            <div className={styles.successCard}>
              <div className={styles.successIcon}>✅</div>
              <h3>Thank you for reaching out!</h3>
              <p className={styles.successArabic}>شكرًا لتواصلك، استلمنا رسالتك.</p>
              <p>We&apos;ve received your message and will get back to you shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.form} noValidate>
              <div className={styles.formGroup}>
                <label htmlFor="name">Your Name</label>
                <input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    // Clear error when user starts typing
                    if (errors.name) {
                      setErrors({ ...errors, name: undefined });
                    }
                  }}
                  placeholder="Enter your name"
                  className={errors.name ? styles.inputError : ''}
                />
                {errors.name && <span className={styles.errorText}>{errors.name}</span>}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (errors.email) {
                      setErrors({ ...errors, email: undefined });
                    }
                  }}
                  placeholder="your.email@example.com"
                  className={errors.email ? styles.inputError : ''}
                />
                {errors.email && <span className={styles.errorText}>{errors.email}</span>}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => {
                    setFormData({ ...formData, message: e.target.value });
                    if (errors.message) {
                      setErrors({ ...errors, message: undefined });
                    }
                  }}
                  placeholder="Tell us how we can help..."
                  rows={6}
                  className={errors.message ? styles.inputError : ''}
                />
                {errors.message && (
                  <span className={styles.errorText}>{errors.message}</span>
                )}
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
