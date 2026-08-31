import React, { useContext, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { AuthContext } from '../context/AuthContext';
import styles from '../styles/Navbar.module.css';

export default function Navbar() {
  const { user, isAuthenticated, loading, logout } = useContext(AuthContext);
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [router.pathname]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const isActive = (path) => router.pathname === path;

  // Get initials for user avatar
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.inner}>
        {/* Logo */}
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>✦</span>
          <span className={styles.logoText}>LUXY HOTEL</span>
        </Link>

        {/* Desktop Nav Links */}
        <div className={styles.links}>
          <Link href="/" className={`${styles.navLink} ${isActive('/') ? styles.activeLink : ''}`}>Home</Link>
          <Link href="/rooms" className={`${styles.navLink} ${isActive('/rooms') ? styles.activeLink : ''}`}>Rooms</Link>
          <Link href="/about" className={`${styles.navLink} ${isActive('/about') ? styles.activeLink : ''}`}>About</Link>
          <Link href="/contact" className={`${styles.navLink} ${isActive('/contact') ? styles.activeLink : ''}`}>Contact</Link>
        </div>

        {/* Auth Controls */}
        <div className={styles.authControls}>
          {!loading && (
            !isAuthenticated ? (
              <>
                <Link href="/login" className={styles.loginBtn}>Login</Link>
                <Link href="/register" className={styles.registerBtn}>Register</Link>
              </>
            ) : (
              <>
                {user?.role === 'ROLE_ADMIN' ? (
                  <Link href="/admin" className={`${styles.navLink} ${isActive('/admin') ? styles.activeLink : ''}`}>
                    Admin Panel
                  </Link>
                ) : (
                  <>
                    <Link href="/dashboard" className={`${styles.navLink} ${isActive('/dashboard') ? styles.activeLink : ''}`}>Dashboard</Link>
                    <Link href="/my-bookings" className={`${styles.navLink} ${isActive('/my-bookings') ? styles.activeLink : ''}`}>My Bookings</Link>
                  </>
                )}
                <div className={styles.userMenu}>
                  <div className={styles.avatar}>{getInitials(user?.name)}</div>
                  <button onClick={handleLogout} className={styles.logoutBtn}>Logout</button>
                </div>
              </>
            )
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          className={`${styles.hamburger} ${menuOpen ? styles.hamburgerOpen : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className={styles.mobileMenu}>
          <Link href="/" className={styles.mobileLink}>Home</Link>
          <Link href="/rooms" className={styles.mobileLink}>Rooms</Link>
          <Link href="/about" className={styles.mobileLink}>About</Link>
          <Link href="/contact" className={styles.mobileLink}>Contact</Link>
          <div className={styles.mobileDivider} />
          {!loading && (
            !isAuthenticated ? (
              <>
                <Link href="/login" className={styles.mobileLink}>Login</Link>
                <Link href="/register" className={`${styles.mobileLink} ${styles.mobileCta}`}>Register</Link>
              </>
            ) : (
              <>
                {user?.role === 'ROLE_ADMIN' ? (
                  <Link href="/admin" className={styles.mobileLink}>Admin Panel</Link>
                ) : (
                  <>
                    <Link href="/dashboard" className={styles.mobileLink}>Dashboard</Link>
                    <Link href="/my-bookings" className={styles.mobileLink}>My Bookings</Link>
                  </>
                )}
                <button onClick={handleLogout} className={`${styles.mobileLink} ${styles.mobileLogout}`}>
                  Logout
                </button>
              </>
            )
          )}
        </div>
      )}
    </nav>
  );
}
