import React, { useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/router';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import styles from '../../styles/Booking.module.css';
import ProtectedRoute from '../../components/ProtectedRoute';

export default function Checkout() {
  const router = useRouter();
  const { user } = useContext(AuthContext);

  const [bookingData, setBookingData] = useState(null);
  const [room, setRoom] = useState(null);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [error, setError] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const storedData =
        sessionStorage.getItem('bookingData');

      if (!storedData) {
        router.replace('/rooms');
        return;
      }

      const data = JSON.parse(storedData);

      if (
        !data.roomId ||
        !data.checkInDate ||
        !data.checkOutDate
      ) {
        sessionStorage.removeItem('bookingData');
        router.replace('/rooms');
        return;
      }

      setBookingData(data);
      setRoom(data.room || null);
      fetchRoom(data.roomId, data.room);
    } catch (error) {
      console.error(
        'Failed to load booking data:',
        error
      );

      sessionStorage.removeItem('bookingData');
      router.replace('/rooms');
    }
  }, [router]);

  const fetchRoom = async (roomId, fallbackRoom) => {
    try {
      setLoading(true);
      setError('');

      /*
       * Prefer /rooms/{id} if your backend supports it.
       */
      const response = await api.get(`/rooms/${roomId}`);

      setRoom(response.data);
    } catch (error) {
      console.error('Failed to fetch room:', error);

      if (!fallbackRoom) {
        setError(
          error.response?.data?.message ||
          'Unable to load the selected room.'
        );
      } else {
        setRoom(fallbackRoom);
        setError('');
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateNights = () => {
    if (!bookingData) return 0;

    const checkIn = new Date(
      `${bookingData.checkInDate}T00:00:00`
    );

    const checkOut = new Date(
      `${bookingData.checkOutDate}T00:00:00`
    );

    if (
      Number.isNaN(checkIn.getTime()) ||
      Number.isNaN(checkOut.getTime())
    ) {
      return 0;
    }

    const difference =
      checkOut.getTime() - checkIn.getTime();

    return Math.ceil(
      difference / (1000 * 60 * 60 * 24)
    );
  };

  const validateBooking = () => {
    if (!bookingData) {
      return 'Booking information is missing.';
    }

    if (!bookingData.roomId) {
      return 'Room information is missing.';
    }

    const guests = Number(bookingData.guests);
    const rooms = Number(bookingData.rooms);
    const nights = calculateNights();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkInDate = new Date(`${bookingData.checkInDate}T00:00:00`);

    if (checkInDate < today) {
      return 'Check-in date cannot be before today.';
    }

    if (!Number.isInteger(guests) || guests < 1) {
      return 'Please provide a valid number of guests.';
    }

    if (!Number.isInteger(rooms) || rooms < 1) {
      return 'Please provide a valid number of rooms.';
    }

    if (nights <= 0) {
      return 'Check-out date must be after check-in date.';
    }

    return null;
  };

  const handleConfirmAndPay = async () => {
    if (processing) return;

    const validationError = validateBooking();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setProcessing(true);
      setError('');

      const bookingPayload = {
        roomId: Number(bookingData.roomId),
        checkInDate: bookingData.checkInDate,
        checkOutDate: bookingData.checkOutDate,
        numberOfGuests: Number(bookingData.guests),
        numberOfRooms: Number(bookingData.rooms),
        specialRequests:
          bookingData.specialRequests || '',
      };

      /*
       * IMPORTANT:
       * Backend should calculate availability and
       * totalAmount itself.
       */
      const bookingResponse = await api.post(
        '/bookings',
        bookingPayload
      );

      const booking = bookingResponse.data;

      if (!booking?.id) {
        throw new Error(
          'Booking was created but no booking ID was returned.'
        );
      }

      /*
       * Payment simulation.
       *
       * For a real payment gateway, this should be
       * replaced with the gateway's secure flow.
       */
      const paymentResponse = await api.post(
        `/bookings/${booking.id}/pay`,
        null,
        {
          params: {
            method: paymentMethod,
          },
        }
      );

      sessionStorage.removeItem('bookingData');

      sessionStorage.setItem(
        'bookingSuccess',
        JSON.stringify({
          ...(paymentResponse.data.booking || booking),
          payment: paymentResponse.data.payment,
        })
      );

      router.push('/booking/success');
    } catch (error) {
      console.error(
        'Checkout error:',
        error
      );

      setError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Error processing booking. Please try again.'
      );

      setProcessing(false);
    }
  };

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
          <h2>Loading checkout...</h2>
        </div>
      </ProtectedRoute>
    );
  }

  if (!bookingData || !room) {
    return (
      <ProtectedRoute>
        <div
          className="container"
          style={{
            padding: '100px 20px',
            textAlign: 'center',
          }}
        >
          <h2>Unable to load checkout</h2>

          {error && <p>{error}</p>}

          <button
            onClick={() => router.push('/rooms')}
          >
            Back to Rooms
          </button>
        </div>
      </ProtectedRoute>
    );
  }

  const nights = calculateNights();

  const numberOfRooms =
    Number(bookingData.rooms) || 1;

  /*
   * This is DISPLAY pricing only.
   * Backend must calculate the final amount.
   */
  const subtotal =
    Number(room.pricePerNight || 0) *
    nights *
    numberOfRooms;

  const tax = subtotal * 0.10;
  const estimatedTotal = subtotal + tax;

  return (
    <ProtectedRoute>
      <div
        className="container"
        style={{ padding: '60px 20px' }}
      >
        <h1 className={styles.title}>
          Checkout
        </h1>

        {error && (
          <div className={styles.errorAlert}>
            {error}
          </div>
        )}

        <div className={styles.checkoutGrid}>
          <div className={styles.detailsColumn}>
            <div className={styles.card}>
              <h2>Booking Summary</h2>

              <div className={styles.selectedRoomImage}>
                {room.imageUrl || room.image ? (
                  <img
                    src={room.imageUrl || room.image}
                    alt={`${room.title} selected room`}
                  />
                ) : (
                  <span>{room.title || 'Selected room'}</span>
                )}
              </div>

              <div className={styles.summaryItem}>
                <strong>Room:</strong>

                <span>
                  {room.title} ({room.roomType})
                </span>
              </div>

              <div className={styles.summaryItem}>
                <strong>Check-in:</strong>

                <span>
                  {bookingData.checkInDate}
                </span>
              </div>

              <div className={styles.summaryItem}>
                <strong>Check-out:</strong>

                <span>
                  {bookingData.checkOutDate}
                </span>
              </div>

              <div className={styles.summaryItem}>
                <strong>Guests:</strong>

                <span>
                  {bookingData.guests}
                </span>
              </div>

              <div className={styles.summaryItem}>
                <strong>Rooms:</strong>

                <span>
                  {bookingData.rooms}
                </span>
              </div>

              <div className={styles.summaryItem}>
                <strong>Duration:</strong>

                <span>
                  {nights} Nights
                </span>
              </div>
            </div>

            <div className={styles.card}>
              <h2>Customer Details</h2>

              <p>
                <strong>Name:</strong>{' '}
                {user?.name || 'Guest'}
              </p>

              <p>
                <strong>Email:</strong>{' '}
                {user?.email || '-'}
              </p>
            </div>
          </div>

          <div className={styles.paymentColumn}>
            <div className={styles.card}>
              <h2>Price Details</h2>

              <div className={styles.priceRow}>
                <span>
                  ₹{Number(
                    room.pricePerNight || 0
                  ).toLocaleString('en-IN')}
                  {' × '}
                  {nights} nights ×{' '}
                  {numberOfRooms} rooms
                </span>

                <span>
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>

              <div className={styles.priceRow}>
                <span>Taxes (10%)</span>

                <span>
                  ₹{tax.toFixed(2)}
                </span>
              </div>

              <div className={styles.totalRow}>
                <span>
                  Estimated Total
                </span>

                <span>
                  ₹{estimatedTotal.toFixed(2)}
                </span>
              </div>

              <small>
                Final amount is calculated and
                validated by the hotel server.
              </small>
            </div>

            <div className={styles.card}>
              <h2>Payment Method</h2>

              <div className={styles.paymentOptions}>
                <label
                  className={styles.radioLabel}
                >
                  <input
                    type="radio"
                    value="CARD"
                    checked={
                      paymentMethod === 'CARD'
                    }
                    onChange={(e) =>
                      setPaymentMethod(
                        e.target.value
                      )
                    }
                  />

                  Credit/Debit Card
                </label>

                <label
                  className={styles.radioLabel}
                >
                  <input
                    type="radio"
                    value="UPI"
                    checked={
                      paymentMethod === 'UPI'
                    }
                    onChange={(e) =>
                      setPaymentMethod(
                        e.target.value
                      )
                    }
                  />

                  UPI
                </label>

                <label
                  className={styles.radioLabel}
                >
                  <input
                    type="radio"
                    value="CASH"
                    checked={
                      paymentMethod === 'CASH'
                    }
                    onChange={(e) =>
                      setPaymentMethod(
                        e.target.value
                      )
                    }
                  />

                  Pay at Hotel
                </label>
              </div>

              <button
                className={styles.payBtn}
                onClick={
                  handleConfirmAndPay
                }
                disabled={processing}
              >
                {processing
                  ? 'Processing...'
                  : 'Confirm & Pay'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}