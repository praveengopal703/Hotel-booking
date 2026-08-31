import React, { useEffect, useState, useContext } from 'react';
import Link from 'next/link';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import styles from '../styles/Dashboard.module.css';
import ProtectedRoute from '../components/ProtectedRoute';

export default function MyBookings() {
  const { isAuthenticated, loading: authLoading } = useContext(AuthContext);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [editForm, setEditForm] = useState(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchBookings();
    }
  }, [authLoading, isAuthenticated]);

  const fetchBookings = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/bookings/my');

      const responseData = response.data;
      const data = Array.isArray(responseData)
        ? responseData
        : Array.isArray(responseData?.data)
          ? responseData.data
          : Array.isArray(responseData?.bookings)
            ? responseData.bookings
            : [];

      const sorted = [...data].sort((a, b) => {
        return (
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
        );
      });

      setBookings(sorted);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);

      setError(
        error.response?.data?.message ||
        'Unable to load your bookings. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (booking) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel booking ${booking.bookingReference || ''}?`
    );

    if (!confirmed) {
      return;
    }

    setCancellingId(booking.id);
    setError('');

    try {
      await api.put(`/bookings/${booking.id}/cancel`);

      await fetchBookings();

      alert('Booking cancelled successfully.');
    } catch (error) {
      console.error('Cancel booking error:', error);

      alert(
        error.response?.data?.message ||
        'Failed to cancel booking. Please try again.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  const canEditBooking = (booking) => {
    if (booking.bookingStatus !== 'PENDING' || booking.paymentStatus === 'PAID') {
      return false;
    }

    if (!booking.checkInDate) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(`${booking.checkInDate}T00:00:00`) >= today;
  };

  const startEditing = (booking) => {
    setEditingId(booking.id);
    setEditForm({
      checkInDate: booking.checkInDate || '',
      checkOutDate: booking.checkOutDate || '',
      numberOfGuests: booking.numberOfGuests || 1,
      numberOfRooms: booking.numberOfRooms || 1,
      specialRequests: booking.specialRequests || '',
    });
    setError('');
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditForm((current) => ({ ...current, [name]: value }));
  };

  const saveEdit = async (booking) => {
    setSavingId(booking.id);
    setError('');

    try {
      await api.put(`/bookings/${booking.id}`, {
        roomId: booking.room?.id,
        checkInDate: editForm.checkInDate,
        checkOutDate: editForm.checkOutDate,
        numberOfGuests: Number(editForm.numberOfGuests),
        numberOfRooms: Number(editForm.numberOfRooms),
        specialRequests: editForm.specialRequests,
      });
      setEditingId(null);
      setEditForm(null);
      await fetchBookings();
    } catch (error) {
      setError(error.response?.data?.message || 'Unable to update this booking. Please try again.');
    } finally {
      setSavingId(null);
    }
  };

  const getStatusClass = (status) => {
    if (!status) {
      return '';
    }

    return styles[status.toLowerCase()] || '';
  };

  const canCancelBooking = (booking) => {
    if (
      booking.bookingStatus !== 'PENDING' &&
      booking.bookingStatus !== 'CONFIRMED'
    ) {
      return false;
    }

    if (!booking.checkInDate) {
      return true;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkInDate = new Date(booking.checkInDate);
    checkInDate.setHours(0, 0, 0, 0);

    return checkInDate > today;
  };

  if (authLoading || loading) {
    return (
      <div
        className="container"
        style={{
          padding: '100px 20px',
          textAlign: 'center',
          minHeight: '60vh'
        }}
      >
        <h2>Loading Your Bookings...</h2>
        <p style={{ marginTop: '10px', color: '#777' }}>
          Please wait while we retrieve your booking information.
        </p>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div
        className="container"
        style={{
          padding: '40px 20px',
          minHeight: '70vh'
        }}
      >
        {/* Page Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '20px',
            marginBottom: '30px',
            flexWrap: 'wrap'
          }}
        >
          <div>
            <h1 className={styles.welcome}>
              My Bookings
            </h1>

            <p
              style={{
                color: '#777',
                marginTop: '8px'
              }}
            >
              View and manage all your LUXY HOTEL reservations.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '10px'
            }}
          >
            <button
              onClick={fetchBookings}
              className={styles.actionBtn}
              disabled={loading}
            >
              Refresh
            </button>

            <Link
              href="/rooms"
              className={styles.actionBtn}
            >
              Book a Room
            </Link>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            style={{
              background: '#fee2e2',
              color: '#991b1b',
              border: '1px solid #fecaca',
              padding: '15px 18px',
              borderRadius: '8px',
              marginBottom: '25px'
            }}
          >
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* No Bookings */}
        {bookings.length === 0 ? (
          <div className={styles.emptyCard}>
            <div
              style={{
                fontSize: '50px',
                marginBottom: '15px'
              }}
            >
              🏨
            </div>

            <h2>No Bookings Yet</h2>

            <p
              style={{
                color: '#777',
                marginTop: '8px'
              }}
            >
              You haven't made any reservations at LUXY HOTEL yet.
            </p>

            <Link
              href="/rooms"
              className={styles.actionBtn}
              style={{
                display: 'inline-block',
                marginTop: '20px'
              }}
            >
              Explore Rooms
            </Link>
          </div>
        ) : (
          <>
            {/* Booking Count */}
            <div
              style={{
                marginBottom: '20px',
                color: '#666'
              }}
            >
              <strong>{bookings.length}</strong>{' '}
              {bookings.length === 1
                ? 'booking'
                : 'bookings'} found
            </div>

            {/* Bookings */}
            <div className={styles.bookingsList}>
              {bookings.map((booking) => {
                const roomTitle =
                  booking.room?.title || 'Hotel Room';

                const bookingStatus =
                  booking.bookingStatus || 'UNKNOWN';

                const paymentStatus =
                  booking.paymentStatus || 'NOT AVAILABLE';

                const isCancelling =
                  cancellingId === booking.id;

                const canCancel =
                  canCancelBooking(booking);
                const canEdit = canEditBooking(booking);
                const isEditing = editingId === booking.id;
                const isSaving = savingId === booking.id;

                return (
                  <div
                    key={booking.id}
                    className={styles.bookingListItem}
                  >
                    {/* Booking Information */}
                    <div className={styles.bookingInfo}>

                      {/* Title + Status */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '15px',
                          flexWrap: 'wrap'
                        }}
                      >
                        <h3>
                          {roomTitle}
                        </h3>

                        <span
                          className={`${styles.statusBadge} ${getStatusClass(
                            bookingStatus
                          )}`}
                        >
                          {bookingStatus}
                        </span>
                      </div>

                      {/* Booking Details */}
                      <div
                        className={
                          styles.bookingDetailsRow
                        }
                      >
                        <p>
                          <strong>
                            Reference:
                          </strong>{' '}
                          {booking.bookingReference ||
                            `#${booking.id}`}
                        </p>

                        <p>
                          <strong>
                            Check-in:
                          </strong>{' '}
                          {booking.checkInDate ||
                            'N/A'}
                        </p>

                        <p>
                          <strong>
                            Check-out:
                          </strong>{' '}
                          {booking.checkOutDate ||
                            'N/A'}
                        </p>

                        <p>
                          <strong>
                            Guests:
                          </strong>{' '}
                          {booking.numberOfGuests ||
                            0}
                        </p>

                        <p>
                          <strong>
                            Amount:
                          </strong>{' '}
                          ₹
                          {Number(
                            booking.totalAmount || 0
                          ).toFixed(2)}
                        </p>

                        <p>
                          <strong>
                            Payment:
                          </strong>{' '}
                          {paymentStatus}
                        </p>

                        <p>
                          <strong>
                            Nights:
                          </strong>{' '}
                          {booking.numberOfNights || 'N/A'}
                        </p>

                        <p>
                          <strong>
                            Price per night:
                          </strong>{' '}
                          ₹
                          {Number(
                            booking.pricePerNight ||
                              booking.room?.pricePerNight ||
                              0
                          ).toLocaleString('en-IN')}
                        </p>

                        {booking.specialRequests && (
                          <p>
                            <strong>
                              Special requests:
                            </strong>{' '}
                            {booking.specialRequests}
                          </p>
                        )}
                      </div>

                      {isEditing && editForm && (
                        <div className={styles.editForm}>
                          <label>
                            Check-in
                            <input type="date" name="checkInDate" value={editForm.checkInDate} onChange={handleEditChange} />
                          </label>
                          <label>
                            Check-out
                            <input type="date" name="checkOutDate" value={editForm.checkOutDate} onChange={handleEditChange} />
                          </label>
                          <label>
                            Guests
                            <input type="number" min="1" name="numberOfGuests" value={editForm.numberOfGuests} onChange={handleEditChange} />
                          </label>
                          <label>
                            Rooms
                            <input type="number" min="1" name="numberOfRooms" value={editForm.numberOfRooms} onChange={handleEditChange} />
                          </label>
                          <label className={styles.editRequestField}>
                            Special requests
                            <textarea name="specialRequests" rows="2" value={editForm.specialRequests} onChange={handleEditChange} />
                          </label>
                        </div>
                      )}

                      {/* Room Information */}
                      {booking.room && (
                        <div
                          style={{
                            marginTop: '15px',
                            paddingTop: '15px',
                            borderTop:
                              '1px solid #eee',
                            color: '#666',
                            fontSize: '14px'
                          }}
                        >
                          <span>
                            <strong>
                              Room Type:
                            </strong>{' '}
                            {booking.room.roomType ||
                              'N/A'}
                          </span>

                          {' • '}

                          <span>
                            <strong>
                              Price:
                            </strong>{' '}
                            ₹
                            {Number(
                              booking.room
                                .pricePerNight || 0
                            ).toFixed(2)}
                            /night
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div
                      className={
                        styles.bookingActions
                      }
                    >
                      {canEdit && !isEditing && (
                        <button
                          className={styles.editBtn}
                          onClick={() => startEditing(booking)}
                        >
                          Edit Booking
                        </button>
                      )}

                      {isEditing && (
                        <>
                          <button
                            className={styles.actionBtn}
                            onClick={() => saveEdit(booking)}
                            disabled={isSaving}
                          >
                            {isSaving ? 'Saving...' : 'Save Changes'}
                          </button>
                          <button
                            className={styles.cancelBtn}
                            onClick={() => {
                              setEditingId(null);
                              setEditForm(null);
                            }}
                            disabled={isSaving}
                          >
                            Keep Original
                          </button>
                        </>
                      )}

                      {canCancel && (
                        <button
                          className={
                            styles.cancelBtn
                          }
                          onClick={() =>
                            handleCancel(booking)
                          }
                          disabled={isCancelling}
                        >
                          {isCancelling
                            ? 'Cancelling...'
                            : 'Cancel Booking'}
                        </button>
                      )}

                      {booking.bookingStatus ===
                        'COMPLETED' && (
                          <button
                            className={
                              styles.reviewBtn
                            }
                            onClick={() =>
                              alert(
                                'Review feature coming soon!'
                              )
                            }
                          >
                            Leave a Review
                          </button>
                        )}

                      {booking.bookingStatus ===
                        'CANCELLED' && (
                          <span
                            style={{
                              color: '#999',
                              fontSize: '14px'
                            }}
                          >
                            This booking has been
                            cancelled.
                          </span>
                        )}

                      {booking.bookingStatus ===
                        'CONFIRMED' &&
                        !canCancel && (
                          <span
                            style={{
                              color: '#777',
                              fontSize: '14px'
                            }}
                          >
                            Cancellation is no longer
                            available.
                          </span>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </ProtectedRoute>
  );
}