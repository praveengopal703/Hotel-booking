import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import styles from '../../styles/Admin.module.css';
import ProtectedRoute from '../../components/ProtectedRoute';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/admin/dashboard');

      setStats(response.data);
    } catch (error) {
      console.error('Failed to load admin dashboard:', error);

      setError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Failed to load admin dashboard.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <ProtectedRoute adminOnly>
      <div className={styles.adminLayout}>
        <aside className={styles.sidebar}>
          <h2>Admin Panel</h2>

          <nav>
            <Link
              href="/admin"
              className={styles.activeLink}
            >
              Dashboard Overview
            </Link>

            <Link href="/admin/rooms">
              Manage Rooms
            </Link>

            <Link href="/admin/bookings">
              Manage Bookings
            </Link>
          </nav>
        </aside>

        <main className={styles.mainContent}>
          <div className={styles.pageHeader}>
            <div>
              <h1>Dashboard Overview</h1>
              <p>
                Monitor your LUXY HOTEL reservations,
                rooms, revenue and guests.
              </p>
            </div>

            <button
              onClick={fetchStats}
              className={styles.refreshBtn}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {loading ? (
            <div
              className={styles.emptyState}
              style={{ marginTop: '30px' }}
            >
              <h3>Loading Admin Dashboard...</h3>
              <p>Please wait while we load your statistics.</p>
            </div>
          ) : error ? (
            <div
              className={styles.emptyState}
              style={{ marginTop: '30px' }}
            >
              <h3>Unable to load dashboard</h3>
              <p>{error}</p>

              <button
                onClick={fetchStats}
                className={styles.refreshBtn}
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              {/* Main Statistics */}
              <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                  <h3>Total Revenue</h3>
                  <p className={styles.statNumber}>
                    ₹
                    {Number(
                      stats?.totalRevenue || 0
                    ).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className={styles.statCard}>
                  <h3>Total Bookings</h3>
                  <p className={styles.statNumber}>
                    {stats?.totalBookings || 0}
                  </p>
                </div>

                <div className={styles.statCard}>
                  <h3>Total Rooms</h3>
                  <p className={styles.statNumber}>
                    {stats?.totalRooms || 0}
                  </p>
                </div>

                <div className={styles.statCard}>
                  <h3>Registered Users</h3>
                  <p className={styles.statNumber}>
                    {stats?.totalUsers || 0}
                  </p>
                </div>
              </div>

              {/* Booking Statistics */}
              <div
                className={styles.statsGrid}
                style={{ marginTop: '30px' }}
              >
                <div
                  className={styles.statCard}
                  style={{
                    borderTopColor: '#fef08a',
                  }}
                >
                  <h3>Pending Bookings</h3>

                  <p
                    className={styles.statNumber}
                    style={{ color: '#854d0e' }}
                  >
                    {stats?.bookingStatusCounts?.PENDING || 0}
                  </p>
                </div>

                <div
                  className={styles.statCard}
                  style={{
                    borderTopColor: '#d1fae5',
                  }}
                >
                  <h3>Confirmed Bookings</h3>

                  <p
                    className={styles.statNumber}
                    style={{ color: '#065f46' }}
                  >
                    {stats?.bookingStatusCounts?.CONFIRMED || 0}
                  </p>
                </div>

                <div
                  className={styles.statCard}
                  style={{
                    borderTopColor: '#e0e7ff',
                  }}
                >
                  <h3>Completed Stays</h3>

                  <p
                    className={styles.statNumber}
                    style={{ color: '#3730a3' }}
                  >
                    {stats?.bookingStatusCounts?.COMPLETED || 0}
                  </p>
                </div>

                <div
                  className={styles.statCard}
                  style={{
                    borderTopColor: '#fee2e2',
                  }}
                >
                  <h3>Cancelled Bookings</h3>

                  <p
                    className={styles.statNumber}
                    style={{ color: '#991b1b' }}
                  >
                    {stats?.bookingStatusCounts?.CANCELLED || 0}
                  </p>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}