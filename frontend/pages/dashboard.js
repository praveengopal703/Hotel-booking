import React, {
  useEffect,
  useState,
  useContext,
} from 'react';

import { useRouter } from 'next/router';
import Link from 'next/link';

import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

import styles from '../styles/Dashboard.module.css';
import ProtectedRoute from '../components/ProtectedRoute';

export default function Dashboard() {
  const router = useRouter();

  const {
    isAuthenticated,
    user,
    loading: authLoading,
  } = useContext(AuthContext);

  const [stats, setStats] = useState({
    total: 0,
    upcoming: 0,
    completed: 0,
    cancelled: 0,
  });

  const [upcomingBooking, setUpcomingBooking] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    /*
     * Do not call the API until authentication has
     * finished restoring from localStorage.
     */
    if (authLoading) return;

    if (!isAuthenticated) return;

    fetchDashboardData();
  }, [authLoading, isAuthenticated]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/bookings/my');

      const responseData = response.data;
      const bookings = Array.isArray(responseData)
        ? responseData
        : Array.isArray(responseData?.data)
          ? responseData.data
          : Array.isArray(responseData?.bookings)
            ? responseData.bookings
            : [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      /*
       * Only confirmed future bookings count as
       * upcoming stays.
       */
      const upcoming = bookings.filter((booking) => {
        if (
          booking.bookingStatus !==
          'CONFIRMED'
        ) {
          return false;
        }

        if (!booking.checkInDate) {
          return false;
        }

        const checkIn = parseDate(
          booking.checkInDate
        );

        return checkIn >= today;
      });

      const completed = bookings.filter(
        (booking) =>
          booking.bookingStatus ===
          'COMPLETED'
      );

      const cancelled = bookings.filter(
        (booking) =>
          booking.bookingStatus ===
          'CANCELLED'
      );

      /*
       * Sort without modifying the original
       * bookings array.
       */
      const sortedUpcoming = [...upcoming].sort(
        (a, b) =>
          parseDate(a.checkInDate) -
          parseDate(b.checkInDate)
      );

      setStats({
        total: bookings.length,
        upcoming: upcoming.length,
        completed: completed.length,
        cancelled: cancelled.length,
      });

      setUpcomingBooking(
        sortedUpcoming.length > 0
          ? sortedUpcoming[0]
          : null
      );
    } catch (error) {
      console.error(
        'Dashboard error:',
        error
      );

      if (error.response?.status === 401) {
        setError(
          'Your session has expired. Please login again.'
        );
      } else if (error.response?.status === 403) {
        setError(
          'You do not have permission to view your bookings.'
        );
      } else {
        setError(
          error.response?.data?.message ||
          'Unable to load dashboard data.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  /*
   * Parse a hotel date without introducing
   * unnecessary UTC conversion.
   */
  const parseDate = (dateString) => {
    if (!dateString) {
      return new Date(NaN);
    }

    const parts = dateString
      .split('-')
      .map(Number);

    if (parts.length === 3) {
      return new Date(
        parts[0],
        parts[1] - 1,
        parts[2]
      );
    }

    return new Date(dateString);
  };

  if (authLoading || loading) {
    return (
      <ProtectedRoute>
        <div
          className="container"
          style={{
            padding: '100px 20px',
            textAlign: 'center',
          }}
        >
          <h2>
            Loading Dashboard...
          </h2>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div
        className="container"
        style={{
          padding: '40px 20px',
        }}
      >
        <div className={styles.dashboardHeader}>
          <div>
            <p className={styles.overline}>
              GUEST DASHBOARD
            </p>

            <h1 className={styles.welcome}>
              Welcome back,{' '}
              {user?.name || 'Guest'}!
            </h1>

            <p>
              Manage your stays and bookings
              from one place.
            </p>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: '15px 20px',
              marginBottom: '25px',
              borderRadius: '8px',
              background: '#fee2e2',
              color: '#991b1b',
            }}
          >
            {error}
          </div>
        )}

        {/* STATISTICS */}

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <h3>Total Bookings</h3>

            <p className={styles.statNumber}>
              {stats.total}
            </p>
          </div>

          <div className={styles.statCard}>
            <h3>Upcoming Stays</h3>

            <p className={styles.statNumber}>
              {stats.upcoming}
            </p>
          </div>

          <div className={styles.statCard}>
            <h3>Completed Stays</h3>

            <p className={styles.statNumber}>
              {stats.completed}
            </p>
          </div>

          <div className={styles.statCard}>
            <h3>Cancelled</h3>

            <p className={styles.statNumber}>
              {stats.cancelled}
            </p>
          </div>
        </div>

        {/* MAIN DASHBOARD */}

        <div className={styles.dashboardGrid}>

          {/* UPCOMING */}

          <div className={styles.upcomingSection}>
            <div className={styles.sectionHeader}>
              <h2>
                Your Next Upcoming Stay
              </h2>

              <Link href="/my-bookings">
                View All
              </Link>
            </div>

            {upcomingBooking ? (
              <div
                className={
                  styles.bookingCard
                }
              >
                <div>
                  <span>
                    CONFIRMED
                  </span>

                  <h3>
                    {upcomingBooking.room
                      ?.title ||
                      'LUXY HOTEL Room'}
                  </h3>
                </div>

                <div>
                  <p>
                    <strong>
                      Reference:
                    </strong>{' '}
                    {upcomingBooking.bookingReference ||
                      `#${upcomingBooking.id}`}
                  </p>

                  <p>
                    <strong>
                      Check-in:
                    </strong>{' '}
                    {upcomingBooking.checkInDate}
                  </p>

                  <p>
                    <strong>
                      Check-out:
                    </strong>{' '}
                    {upcomingBooking.checkOutDate}
                  </p>

                  <p>
                    <strong>
                      Guests:
                    </strong>{' '}
                    {upcomingBooking.numberOfGuests ||
                      '-'}
                  </p>

                  {upcomingBooking.totalAmount && (
                    <p>
                      <strong>
                        Total:
                      </strong>{' '}
                      ₹
                      {Number(
                        upcomingBooking.totalAmount
                      ).toLocaleString(
                        'en-IN'
                      )}
                    </p>
                  )}
                </div>

                <Link
                  href="/my-bookings"
                  className={
                    styles.actionBtn
                  }
                >
                  Manage Booking
                </Link>
              </div>
            ) : (
              <div
                className={
                  styles.emptyCard
                }
              >
                <div>
                  <h3>
                    No upcoming stays
                  </h3>

                  <p>
                    You don't have any
                    confirmed upcoming
                    bookings.
                  </p>
                </div>

                <Link
                  href="/rooms"
                  className={
                    styles.actionBtn
                  }
                >
                  Explore Rooms
                </Link>
              </div>
            )}
          </div>

          {/* QUICK LINKS */}

          <div
            className={
              styles.quickLinksSection
            }
          >
            <h2>
              Quick Links
            </h2>

            <div
              className={
                styles.linksCard
              }
            >
              <Link
                href="/my-bookings"
                className={
                  styles.linkItem
                }
              >
                <span>
                  📋
                </span>

                <span>
                  View All Bookings
                </span>
              </Link>

              <Link
                href="/profile"
                className={
                  styles.linkItem
                }
              >
                <span>
                  👤
                </span>

                <span>
                  Edit Profile
                </span>
              </Link>

              <Link
                href="/rooms"
                className={
                  styles.linkItem
                }
              >
                <span>
                  🏨
                </span>

                <span>
                  Book a New Room
                </span>
              </Link>

              <Link
                href="/contact"
                className={
                  styles.linkItem
                }
              >
                <span>
                  💬
                </span>

                <span>
                  Contact Hotel
                </span>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </ProtectedRoute>
  );
}