import React from 'react';
import Link from 'next/link';
import styles from '../styles/Footer.module.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <div className={styles.container}>
          <div className={styles.grid}>
            {/* Brand */}
            <div className={styles.brand}>
              <div className={styles.logo}>
                <span className={styles.logoIcon}>✦</span>
                <span>LUXY HOTEL</span>
              </div>
              <p className={styles.tagline}>
                Experience Comfort. Stay Beautiful. Every moment at Luxy Hotel is crafted to perfection.
              </p>
              <div className={styles.socialRow}>
                <a href="#" className={styles.socialBtn} aria-label="Facebook">f</a>
                <a href="#" className={styles.socialBtn} aria-label="Instagram">in</a>
                <a href="#" className={styles.socialBtn} aria-label="Twitter">𝕏</a>
                <a href="#" className={styles.socialBtn} aria-label="YouTube">▶</a>
              </div>
            </div>

            {/* Quick Links */}
            <div className={styles.col}>
              <h4 className={styles.colTitle}>Explore</h4>
              <nav className={styles.colLinks}>
                <Link href="/">Home</Link>
                <Link href="/rooms">Our Rooms</Link>
                <Link href="/about">About Us</Link>
                <Link href="/contact">Contact</Link>
              </nav>
            </div>

            {/* Guest Links */}
            <div className={styles.col}>
              <h4 className={styles.colTitle}>Guest Portal</h4>
              <nav className={styles.colLinks}>
                <Link href="/login">Sign In</Link>
                <Link href="/register">Create Account</Link>
                <Link href="/dashboard">Dashboard</Link>
                <Link href="/my-bookings">My Bookings</Link>
              </nav>
            </div>

            {/* Contact */}
            <div className={styles.col}>
              <h4 className={styles.colTitle}>Contact Us</h4>
              <div className={styles.contactList}>
                <div className={styles.contactItem}>
                  <span className={styles.contactIcon}>📍</span>
                  <span>123 Luxury Lane, Mumbai 400001</span>
                </div>
                <div className={styles.contactItem}>
                  <span className={styles.contactIcon}>📞</span>
                  <span>+91 22 4567 8900</span>
                </div>
                <div className={styles.contactItem}>
                  <span className={styles.contactIcon}>✉️</span>
                  <span>hello@luxyhotel.com</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <div className={styles.container}>
          <p>© {year} <strong>LUXY HOTEL</strong>. All rights reserved.</p>
          <div className={styles.legalLinks}>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
