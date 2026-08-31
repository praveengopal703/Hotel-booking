import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import styles from '../../styles/Booking.module.css';
import ProtectedRoute from '../../components/ProtectedRoute';

export default function Success() {
  const router = useRouter();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const successData =
        sessionStorage.getItem('bookingSuccess');

      if (!successData) {
        router.replace('/');
        return;
      }

      const parsedBooking = JSON.parse(successData);

      if (!parsedBooking?.id) {
        sessionStorage.removeItem('bookingSuccess');
        router.replace('/');
        return;
      }

      setBooking(parsedBooking);

      /*
       * Remove it after reading it.
       * This prevents refreshing the success page
       * from displaying the same booking again.
       */
      sessionStorage.removeItem('bookingSuccess');
    } catch (error) {
      console.error(
        'Failed to load booking success data:',
        error
      );

      sessionStorage.removeItem('bookingSuccess');
      router.replace('/');
    } finally {
      setLoading(false);
    }
  }, [router]);

  if (loading) {
    return (
      <ProtectedRoute>
        <div
          className="container"
          style={{
            padding: '100px 20px',
            textAlign: 'center',
          }}
        >
          <h2>Loading booking confirmation...</h2>
        </div>
      </ProtectedRoute>
    );
  }

  if (!booking) {
    return null;
  }

  const totalAmount = Number(
    booking.totalAmount || 0
  );

  const guestName =
    booking.user?.name ||
    booking.user?.firstName ||
    'Guest';

  const roomName =
    booking.room?.title ||
    booking.room?.name ||
    'Hotel Room';

  const status =
    booking.bookingStatus ||
    booking.status ||
    'CONFIRMED';

  const payment = booking.payment || {};

  return (
    <ProtectedRoute>
      <div
        className="container"
        style={{
          padding: '80px 20px',
          textAlign: 'center',
        }}
      >
        <div className={styles.successCard}>
          <div className={styles.checkmark}>
            ✓
          </div>

          <h1
            style={{
              color: 'var(--success)',
            }}
          >
            Booking Confirmed!
          </h1>

          <p className={styles.subtitle}>
            Thank you for choosing LUXY HOTEL.
          </p>

          <div className={styles.referenceBox}>
            <p>Your Booking Reference</p>

            <h2>
              {booking.bookingReference ||
                `#${booking.id}`}
            </h2>
          </div>

          <div className={styles.successDetails}>
            <p>
              <strong>Guest:</strong>{' '}
              {guestName}
            </p>

            <p>
              <strong>Room:</strong>{' '}
              {roomName}
            </p>

            <p>
              <strong>Check-in:</strong>{' '}
              {booking.checkInDate || '-'}
            </p>

            <p>
              <strong>Check-out:</strong>{' '}
              {booking.checkOutDate || '-'}
            </p>

            {booking.numberOfGuests && (
              <p>
                <strong>Guests:</strong>{' '}
                {booking.numberOfGuests}
              </p>
            )}

            {booking.numberOfRooms && (
              <p>
                <strong>Rooms:</strong>{' '}
                {booking.numberOfRooms}
              </p>
            )}

            <p>
              <strong>Status:</strong>{' '}
              {status}
            </p>

            <p>
              <strong>Total Amount:</strong>{' '}
              ₹
              {totalAmount.toLocaleString(
                'en-IN',
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }
              )}
            </p>

            <div className={styles.paymentDetails}>
              <h3>Payment Details</h3>
              <p><strong>Payment status:</strong> {payment.paymentStatus || 'PAID'}</p>
              <p><strong>Method:</strong> {payment.paymentMethod || 'Card'}</p>
              <p><strong>Transaction ID:</strong> {payment.transactionId || 'Available in your booking record'}</p>
              {payment.paidAt && <p><strong>Paid at:</strong> {new Date(payment.paidAt).toLocaleString('en-IN')}</p>}
            </div>
          </div>

          <div className={styles.actionButtons}>
            <Link
              href="/my-bookings"
              className={styles.primaryBtn}
            >
              View My Bookings
            </Link>

            <Link
              href="/rooms"
              className={styles.secondaryBtn}
            >
              Book Another Room
            </Link>

            <Link
              href="/"
              className={styles.secondaryBtn}
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}