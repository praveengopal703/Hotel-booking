import React, { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { AuthContext } from '../context/AuthContext';
import styles from '../styles/Login.module.css';

export default function Login() {
  const router = useRouter();
  const { login, user, loading } = useContext(AuthContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setSubmitting(true);

      const result = await login({
        email: email.trim(),
        password
      });

      if (!result?.success) {
        throw new Error(result?.message || 'Login failed.');
      }

      const redirectPath =
        sessionStorage.getItem('redirectAfterAuth') || '/dashboard';

      sessionStorage.removeItem('redirectAfterAuth');

      router.replace(redirectPath);
    } catch (err) {
      console.error('Login error:', err);

      setError(
        err?.message ||
        'Login failed. Please check your email and password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.formCard}>
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.formCard}>

        <h2>Welcome Back</h2>

        {error && (
          <div className={styles.error}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className={styles.formGroup}>
            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              disabled={submitting}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Login'}
          </button>

        </form>

        <p style={{ textAlign: 'center', marginTop: '20px' }}>
          Don't have an account?{' '}
          <Link href="/register">
            Register
          </Link>
        </p>

      </div>
    </div>
  );
}