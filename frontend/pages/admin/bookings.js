import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import styles from '../../styles/Admin.module.css';
import ProtectedRoute from '../../components/ProtectedRoute';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);

      const response = await api.get('/bookings');

      const data = Array.isArray(response.data)
        ? response.data
        : [];

      const sorted = [...data].sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );

      setBookings(sorted);
    } catch (error) {
      console.error('Failed to load bookings:', error);

      alert(
        error.response?.data?.message ||
        'Failed to load bookings.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      setActionLoading(id);

      if (newStatus === 'CANCELLED') {
        await api.put(`/bookings/${id}/cancel`);
      } else {
        alert(
          `Backend endpoint for ${newStatus} is not implemented yet.`
        );
        return;
      }

      await fetchBookings();
    } catch (error) {
      console.error('Booking status update failed:', error);

      alert(
        error.response?.data?.message ||
        'Failed to update booking status.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusClass = (status) => {
    if (!status) return '';

    return styles[status.toLowerCase()] || '';
  };

  const getGuestName = (booking) => {
    if (booking.user) {
      const firstName = booking.user.firstName || '';
      const lastName = booking.user.lastName || '';

      const fullName = `${firstName} ${lastName}`.trim();

      return fullName || booking.user.name || 'Guest';
    }

    return booking.guestName || 'Guest';
  };

  if (loading) {
    return (
      <ProtectedRoute adminOnly>
        <div className={styles.mainContent}>
          <h1>Manage Bookings</h1>
          <p>Loading bookings...</p>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute adminOnly>
      <div className={styles.adminLayout}>
        <aside className={styles.sidebar}>
          <h2>Admin Panel</h2>

          <nav>
            <Link href="/admin">
              Dashboard Overview
            </Link>

            <Link href="/admin/rooms">
              Manage Rooms
            </Link>

            <Link
              href="/admin/bookings"
              className={styles.activeLink}
            >
              Manage Bookings
            </Link>
          </nav>
        </aside>

        <main className={styles.mainContent}>
          <div className={styles.pageHeader}>
            <div>
              <h1>Manage Bookings</h1>
              <p>
                View and manage all hotel reservations.
              </p>
            </div>

            <button
              onClick={fetchBookings}
              className={styles.refreshBtn}
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          {bookings.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>No bookings found</h3>
              <p>
                There are currently no hotel reservations.
              </p>
            </div>
          ) : (
            <div className={styles.dataTableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Guest</th>
                    <th>Room</th>
                    <th>Dates</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((booking) => {
                    const status =
                      booking.bookingStatus || 'UNKNOWN';

                    return (
                      <tr key={booking.id}>
                        <td>
                          <strong>
                            {booking.bookingReference ||
                              `#${booking.id}`}
                          </strong>
                        </td>

                        <td>
                          <strong>
                            {getGuestName(booking)}
                          </strong>

                          {booking.user?.email && (
                            <>
                              <br />
                              <small>
                                {booking.user.email}
                              </small>
                            </>
                          )}
                        </td>

                        <td>
                          {booking.room?.title ||
                            booking.room?.name ||
                            'Room unavailable'}
                        </td>

                        <td>
                          {booking.checkInDate || '-'}
                          <br />
                          to
                          <br />
                          {booking.checkOutDate || '-'}
                        </td>

                        <td>
                          ₹
                          {Number(
                            booking.totalAmount || 0
                          ).toLocaleString('en-IN')}
                        </td>

                        <td>
                          <span
                            className={`${styles.badge} ${getStatusClass(
                              status
                            )}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td>
                          {status === 'PENDING' ||
                            status === 'CONFIRMED' ? (
                            <button
                              className={styles.deleteBtn}
                              disabled={
                                actionLoading === booking.id
                              }
                              onClick={() =>
                                updateStatus(
                                  booking.id,
                                  'CANCELLED'
                                )
                              }
                            >
                              {actionLoading === booking.id
                                ? 'Cancelling...'
                                : 'Cancel'}
                            </button>
                          ) : (
                            <span
                              style={{
                                color: '#888',
                                fontSize: '0.9rem',
                              }}
                            >
                              N/A
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}