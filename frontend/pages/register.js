import React, { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { AuthContext } from '../context/AuthContext';
import styles from '../styles/Login.module.css';

export default function Register() {
  const router = useRouter();

  const {
    register,
    isAuthenticated,
    user,
    loading
  } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ==========================================
  // REDIRECT IF ALREADY LOGGED IN
  // ==========================================

  useEffect(() => {
    if (isAuthenticated && !loading) {
      if (user?.role === 'ROLE_ADMIN') {
        router.replace('/admin');
      } else {
        router.replace('/dashboard');
      }
    }
  }, [isAuthenticated, loading, user, router]);

  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    // Clear errors while typing
    if (error) {
      setError('');
    }

    if (success) {
      setSuccess('');
    }
  };

  // ==========================================
  // VALIDATION
  // ==========================================

  const validateForm = () => {
    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();
    const email = formData.email.trim();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;
    const phone = formData.phone.trim();
    const address = formData.address.trim();

    if (!firstName) {
      setError('First name is required.');
      return false;
    }

    if (firstName.length < 2) {
      setError('First name must contain at least 2 characters.');
      return false;
    }

    if (!lastName) {
      setError('Last name is required.');
      return false;
    }

    if (lastName.length < 2) {
      setError('Last name must contain at least 2 characters.');
      return false;
    }

    if (!email) {
      setError('Email is required.');
      return false;
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return false;
    }

    if (!password) {
      setError('Password is required.');
      return false;
    }

    if (password.length < 6) {
      setError(
        'Password must contain at least 6 characters.'
      );
      return false;
    }

    if (!confirmPassword) {
      setError('Please confirm your password.');
      return false;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }

    if (!phone) {
      setError('Phone number is required.');
      return false;
    }

    // Allows +, spaces, -, brackets and digits
    const phoneRegex =
      /^[+]?[\d\s()-]{10,15}$/;

    if (!phoneRegex.test(phone)) {
      setError('Please enter a valid phone number.');
      return false;
    }

    if (!address) {
      setError('Address is required.');
      return false;
    }

    return true;
  };

  // ==========================================
  // SUBMIT REGISTRATION
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    // Prevent duplicate requests
    if (submitting) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);

      /*
       * IMPORTANT:
       *
       * confirmPassword is only for frontend validation.
       * Do NOT send it to the backend unless your backend
       * specifically requires it.
       */

      const registrationData = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone.trim(),
        address: formData.address.trim()
      };

      const res = await register(registrationData);

      if (res.success) {
        setSuccess(
          'Registration successful! Preparing your stay...'
        );

        const role = res.role;
        const redirectPath =
          sessionStorage.getItem('redirectAfterAuth') ||
          (role === 'ROLE_ADMIN' ? '/admin' : '/rooms');

        sessionStorage.removeItem('redirectAfterAuth');

        setTimeout(() => {
          router.replace(redirectPath);
        }, 500);

      } else {
        setError(
          res.message ||
          'Registration failed. Please try again.'
        );
      }

    } catch (err) {
      console.error('Registration error:', err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Registration failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div
        className="container"
        style={{
          padding: '100px 20px',
          textAlign: 'center'
        }}
      >
        <h2>Loading...</h2>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className={styles.container}>

      <div
        className={styles.formCard}
        style={{
          maxWidth: '520px',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >

        {/* ======================================
            HEADER
        ====================================== */}

        <div
          style={{
            textAlign: 'center',
            marginBottom: '25px'
          }}
        >
          <h2>Create an Account</h2>

          <p
            style={{
              color: '#6b7280',
              fontSize: '14px',
              marginTop: '8px'
            }}
          >
            Join LUXY HOTEL and start booking your
            perfect stay.
          </p>
        </div>

        {/* ======================================
            ERROR
        ====================================== */}

        {error && (
          <div
            className={styles.error}
            style={{
              marginBottom: '20px'
            }}
          >
            {error}
          </div>
        )}

        {/* ======================================
            SUCCESS
        ====================================== */}

        {success && (
          <div
            style={{
              backgroundColor: '#d1fae5',
              color: '#065f46',
              padding: '14px',
              borderRadius: '6px',
              marginBottom: '20px',
              border: '1px solid #a7f3d0',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            ✓ {success}
          </div>
        )}

        {/* ======================================
            FORM
        ====================================== */}

        <form onSubmit={handleSubmit}>

          {/* ====================================
              FIRST + LAST NAME
          ==================================== */}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '12px'
            }}
          >

            {/* First Name */}

            <div className={styles.formGroup}>
              <label htmlFor="firstName">
                First Name
              </label>

              <input
                id="firstName"
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First name"
                required
                disabled={submitting}
                autoComplete="given-name"
              />
            </div>

            {/* Last Name */}

            <div className={styles.formGroup}>
              <label htmlFor="lastName">
                Last Name
              </label>

              <input
                id="lastName"
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last name"
                required
                disabled={submitting}
                autoComplete="family-name"
              />
            </div>

          </div>

          {/* ====================================
              EMAIL
          ==================================== */}

          <div className={styles.formGroup}>
            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              disabled={submitting}
              autoComplete="email"
            />
          </div>

          {/* ====================================
              PASSWORD
          ==================================== */}

          <div className={styles.formGroup}>
            <label htmlFor="password">
              Password
            </label>

            <div
              style={{
                position: 'relative'
              }}
            >
              <input
                id="password"
                type={
                  showPassword
                    ? 'text'
                    : 'password'
                }
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                required
                minLength="6"
                disabled={submitting}
                autoComplete="new-password"
                style={{
                  width: '100%',
                  paddingRight: '70px',
                  boxSizing: 'border-box'
                }}
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                disabled={submitting}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: '#6b7280',
                  fontSize: '13px'
                }}
              >
                {showPassword
                  ? 'Hide'
                  : 'Show'}
              </button>
            </div>

            <small
              style={{
                display: 'block',
                marginTop: '5px',
                color: '#6b7280',
                fontSize: '12px'
              }}
            >
              Minimum 6 characters.
            </small>
          </div>

          {/* ====================================
              CONFIRM PASSWORD
          ==================================== */}

          <div className={styles.formGroup}>
            <label htmlFor="confirmPassword">
              Confirm Password
            </label>

            <div
              style={{
                position: 'relative'
              }}
            >
              <input
                id="confirmPassword"
                type={
                  showConfirmPassword
                    ? 'text'
                    : 'password'
                }
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
                minLength="6"
                disabled={submitting}
                autoComplete="new-password"
                style={{
                  width: '100%',
                  paddingRight: '70px',
                  boxSizing: 'border-box'
                }}
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
                disabled={submitting}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: '#6b7280',
                  fontSize: '13px'
                }}
              >
                {showConfirmPassword
                  ? 'Hide'
                  : 'Show'}
              </button>
            </div>

            {/* Password Match */}

            {formData.confirmPassword && (
              <small
                style={{
                  display: 'block',
                  marginTop: '5px',
                  color:
                    formData.password ===
                      formData.confirmPassword
                      ? '#059669'
                      : '#dc2626'
                }}
              >
                {formData.password ===
                  formData.confirmPassword
                  ? '✓ Passwords match'
                  : '✕ Passwords do not match'}
              </small>
            )}
          </div>

          {/* ====================================
              PHONE
          ==================================== */}

          <div className={styles.formGroup}>
            <label htmlFor="phone">
              Phone Number
            </label>

            <input
              id="phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              required
              disabled={submitting}
              autoComplete="tel"
            />
          </div>

          {/* ====================================
              ADDRESS
          ==================================== */}

          <div className={styles.formGroup}>
            <label htmlFor="address">
              Address
            </label>

            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter your address"
              required
              disabled={submitting}
              rows="3"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                resize: 'vertical',
                padding: '12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                fontFamily: 'inherit'
              }}
              autoComplete="street-address"
            />
          </div>

          {/* ====================================
              REGISTER BUTTON
          ==================================== */}

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={submitting}
            style={{
              width: '100%',
              opacity: submitting ? 0.7 : 1,
              cursor: submitting
                ? 'not-allowed'
                : 'pointer'
            }}
          >
            {submitting
              ? 'Creating Account...'
              : 'Create Account'}
          </button>

        </form>

        {/* ======================================
            LOGIN LINK
        ====================================== */}

        <p
          style={{
            marginTop: '22px',
            textAlign: 'center',
            color: '#6b7280'
          }}
        >
          Already have an account?{' '}

          <Link
            href="/login"
            style={{
              color: 'var(--secondary)',
              fontWeight: '600',
              textDecoration: 'none'
            }}
          >
            Login here
          </Link>
        </p>

      </div>
    </div>
  );
}