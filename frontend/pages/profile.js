import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import styles from '../styles/Login.module.css';
import ProtectedRoute from '../components/ProtectedRoute';

export default function Profile() {
  const { user: authUser } = useContext(AuthContext);

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: ''
  });

  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // ==========================================
  // FETCH PROFILE
  // ==========================================

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/users/me');

      const data = response.data || {};

      setProfile({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        phone: data.phone || '',
        address: data.address || ''
      });
    } catch (err) {
      console.error('Fetch profile error:', err);

      if (err.response?.status === 401) {
        setError('Your session has expired. Please login again.');
      } else {
        setError(
          err.response?.data?.message ||
          'Unable to load your profile.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // PROFILE INPUT
  // ==========================================

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // ==========================================
  // PASSWORD INPUT
  // ==========================================

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // ==========================================
  // UPDATE PROFILE
  // ==========================================

  const updateProfile = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    if (!profile.firstName.trim()) {
      setError('First name is required.');
      return;
    }

    if (!profile.lastName.trim()) {
      setError('Last name is required.');
      return;
    }

    if (!profile.phone.trim()) {
      setError('Phone number is required.');
      return;
    }

    if (!profile.address.trim()) {
      setError('Address is required.');
      return;
    }

    try {
      setProfileLoading(true);

      /*
       * IMPORTANT:
       *
       * Do NOT send personal information through the URL:
       *
       * /users/me?firstName=...
       *
       * Instead send JSON request body.
       */

      const payload = {
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        phone: profile.phone.trim(),
        address: profile.address.trim()
      };

      await api.put('/users/me', payload);

      setMessage('Profile updated successfully!');

      // Refresh profile from backend
      await fetchProfile();

      // Remove message after a few seconds
      setTimeout(() => {
        setMessage('');
      }, 4000);

    } catch (err) {
      console.error('Update profile error:', err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to update profile.'
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // ==========================================
  // CHANGE PASSWORD
  // ==========================================

  const updatePassword = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    const {
      oldPassword,
      newPassword,
      confirmPassword
    } = passwordData;

    // ----------------------------
    // Validation
    // ----------------------------

    if (!oldPassword) {
      setError('Please enter your current password.');
      return;
    }

    if (!newPassword) {
      setError('Please enter a new password.');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must contain at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (oldPassword === newPassword) {
      setError(
        'New password must be different from your current password.'
      );
      return;
    }

    try {
      setPasswordLoading(true);

      /*
       * IMPORTANT SECURITY FIX:
       *
       * Never send passwords inside the URL.
       *
       * Bad:
       *
       * /users/change-password?oldPassword=...&newPassword=...
       *
       * Good:
       *
       * JSON request body.
       */

      const payload = {
        oldPassword: oldPassword,
        newPassword: newPassword
      };

      await api.put('/users/change-password', payload);

      setMessage('Password changed successfully!');

      // Clear password fields
      setPasswordData({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      setTimeout(() => {
        setMessage('');
      }, 4000);

    } catch (err) {
      console.error('Change password error:', err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to change password.'
      );
    } finally {
      setPasswordLoading(false);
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
        <h2>Loading profile...</h2>
        <p>Please wait...</p>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <ProtectedRoute>
      <div
        className="container"
        style={{
          padding: '50px 20px',
          minHeight: '70vh'
        }}
      >

        {/* ======================================
            PAGE HEADER
        ====================================== */}

        <div
          style={{
            marginBottom: '35px'
          }}
        >
          <h1
            style={{
              color: 'var(--primary)',
              marginBottom: '8px'
            }}
          >
            My Profile
          </h1>

          <p
            style={{
              color: '#6b7280',
              margin: 0
            }}
          >
            Manage your personal information and account security.
          </p>
        </div>

        {/* ======================================
            SUCCESS MESSAGE
        ====================================== */}

        {message && (
          <div
            style={{
              backgroundColor: '#d1fae5',
              color: '#065f46',
              padding: '15px 18px',
              borderRadius: '8px',
              marginBottom: '25px',
              border: '1px solid #a7f3d0',
              fontWeight: '500'
            }}
          >
            ✓ {message}
          </div>
        )}

        {/* ======================================
            ERROR MESSAGE
        ====================================== */}

        {error && (
          <div
            className={styles.error}
            style={{
              marginBottom: '25px'
            }}
          >
            {error}
          </div>
        )}

        {/* ======================================
            PROFILE GRID
        ====================================== */}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '30px',
            alignItems: 'start'
          }}
        >

          {/* ====================================
              PERSONAL INFORMATION
          ==================================== */}

          <div
            className={styles.formCard}
            style={{
              maxWidth: '100%',
              width: '100%',
              boxSizing: 'border-box'
            }}
          >
            <h2>Personal Information</h2>

            <p
              style={{
                color: '#6b7280',
                fontSize: '14px',
                marginBottom: '25px'
              }}
            >
              Update your personal details.
            </p>

            <form onSubmit={updateProfile}>

              {/* First Name */}

              <div className={styles.formGroup}>
                <label htmlFor="firstName">
                  First Name
                </label>

                <input
                  id="firstName"
                  type="text"
                  name="firstName"
                  value={profile.firstName}
                  onChange={handleProfileChange}
                  placeholder="Enter your first name"
                  required
                  disabled={profileLoading}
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
                  value={profile.lastName}
                  onChange={handleProfileChange}
                  placeholder="Enter your last name"
                  required
                  disabled={profileLoading}
                />
              </div>

              {/* Email */}

              <div className={styles.formGroup}>
                <label htmlFor="email">
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  value={authUser?.email || ''}
                  disabled
                  style={{
                    backgroundColor: '#f3f4f6',
                    cursor: 'not-allowed'
                  }}
                />

                <small
                  style={{
                    display: 'block',
                    marginTop: '6px',
                    color: '#6b7280',
                    fontSize: '12px'
                  }}
                >
                  Email address cannot be changed.
                </small>
              </div>

              {/* Phone */}

              <div className={styles.formGroup}>
                <label htmlFor="phone">
                  Phone Number
                </label>

                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleProfileChange}
                  placeholder="Enter your phone number"
                  required
                  disabled={profileLoading}
                />
              </div>

              {/* Address */}

              <div className={styles.formGroup}>
                <label htmlFor="address">
                  Address
                </label>

                <textarea
                  id="address"
                  name="address"
                  value={profile.address}
                  onChange={handleProfileChange}
                  placeholder="Enter your address"
                  required
                  disabled={profileLoading}
                  rows="4"
                  style={{
                    width: '100%',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                    padding: '12px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              {/* Submit */}

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={profileLoading}
                style={{
                  opacity: profileLoading ? 0.7 : 1,
                  cursor: profileLoading
                    ? 'not-allowed'
                    : 'pointer'
                }}
              >
                {profileLoading
                  ? 'Updating Profile...'
                  : 'Update Profile'}
              </button>

            </form>
          </div>

          {/* ====================================
              CHANGE PASSWORD
          ==================================== */}

          <div
            className={styles.formCard}
            style={{
              maxWidth: '100%',
              width: '100%',
              boxSizing: 'border-box'
            }}
          >
            <h2>Change Password</h2>

            <p
              style={{
                color: '#6b7280',
                fontSize: '14px',
                marginBottom: '25px'
              }}
            >
              Keep your LUXY HOTEL account secure.
            </p>

            <form onSubmit={updatePassword}>

              {/* Current Password */}

              <div className={styles.formGroup}>
                <label htmlFor="oldPassword">
                  Current Password
                </label>

                <input
                  id="oldPassword"
                  type="password"
                  name="oldPassword"
                  value={passwordData.oldPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  required
                  disabled={passwordLoading}
                  autoComplete="current-password"
                />
              </div>

              {/* New Password */}

              <div className={styles.formGroup}>
                <label htmlFor="newPassword">
                  New Password
                </label>

                <input
                  id="newPassword"
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                  required
                  minLength="6"
                  disabled={passwordLoading}
                  autoComplete="new-password"
                />

                <small
                  style={{
                    display: 'block',
                    marginTop: '6px',
                    color: '#6b7280',
                    fontSize: '12px'
                  }}
                >
                  Password must contain at least 6 characters.
                </small>
              </div>

              {/* Confirm Password */}

              <div className={styles.formGroup}>
                <label htmlFor="confirmPassword">
                  Confirm New Password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                  required
                  minLength="6"
                  disabled={passwordLoading}
                  autoComplete="new-password"
                />
              </div>

              {/* Password Match Indicator */}

              {passwordData.confirmPassword &&
                passwordData.newPassword !== passwordData.confirmPassword && (
                  <p
                    style={{
                      color: '#dc2626',
                      fontSize: '13px',
                      marginTop: '-10px',
                      marginBottom: '15px'
                    }}
                  >
                    Passwords do not match.
                  </p>
                )}

              {passwordData.confirmPassword &&
                passwordData.newPassword === passwordData.confirmPassword && (
                  <p
                    style={{
                      color: '#059669',
                      fontSize: '13px',
                      marginTop: '-10px',
                      marginBottom: '15px'
                    }}
                  >
                    ✓ Passwords match.
                  </p>
                )}

              {/* Submit */}

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={passwordLoading}
                style={{
                  opacity: passwordLoading ? 0.7 : 1,
                  cursor: passwordLoading
                    ? 'not-allowed'
                    : 'pointer'
                }}
              >
                {passwordLoading
                  ? 'Changing Password...'
                  : 'Change Password'}
              </button>

            </form>
          </div>

        </div>

        {/* ======================================
            ACCOUNT INFORMATION
        ====================================== */}

        <div
          style={{
            marginTop: '30px',
            padding: '22px',
            background: '#fff',
            borderRadius: '10px',
            border: '1px solid #e5e7eb'
          }}
        >
          <h3
            style={{
              marginTop: 0,
              color: 'var(--primary)'
            }}
          >
            Account Information
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '15px'
            }}
          >
            <div>
              <small style={{ color: '#6b7280' }}>
                Name
              </small>

              <p style={{ margin: '5px 0', fontWeight: '600' }}>
                {profile.firstName} {profile.lastName}
              </p>
            </div>

            <div>
              <small style={{ color: '#6b7280' }}>
                Email
              </small>

              <p style={{ margin: '5px 0', fontWeight: '600' }}>
                {authUser?.email || 'Not available'}
              </p>
            </div>

            <div>
              <small style={{ color: '#6b7280' }}>
                Account Role
              </small>

              <p style={{ margin: '5px 0', fontWeight: '600' }}>
                {authUser?.role === 'ROLE_ADMIN'
                  ? 'Administrator'
                  : 'Guest'}
              </p>
            </div>
          </div>
        </div>

      </div>
    </ProtectedRoute>
  );
}