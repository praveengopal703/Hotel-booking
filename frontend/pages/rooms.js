import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

import api from '../services/api';
import styles from '../styles/Rooms.module.css';

const DEFAULT_ROOM_CATALOG = [
  {
    id: 1,
    title: 'Standard Room',
    roomType: 'STANDARD',
    pricePerNight: 2500,
    capacity: 2,
    bedType: 'Queen Bed',
    roomSize: 200,
    description: 'A cozy room designed for restful nights and a smooth city stay.',
    amenities: ['Free Wi-Fi', 'Air Conditioning', 'TV', 'Breakfast'],
    status: 'AVAILABLE',
    imageUrl: '/images/rooms/standard-room.svg',
  },
  {
    id: 2,
    title: 'Deluxe Room',
    roomType: 'DELUXE',
    pricePerNight: 4000,
    capacity: 2,
    bedType: 'King Bed',
    roomSize: 350,
    description: 'Elegant interiors, soft textures, and a refined experience for every guest.',
    amenities: ['Free Wi-Fi', 'Mini Bar', 'Balcony', 'Air Conditioning'],
    status: 'AVAILABLE',
    imageUrl: '/images/rooms/deluxe-room.svg',
  },
  {
    id: 3,
    title: 'Luxury Suite',
    roomType: 'SUITE',
    pricePerNight: 6500,
    capacity: 4,
    bedType: 'King Bed',
    roomSize: 600,
    description: 'Premium comforts and a sophisticated layout for a memorable stay.',
    amenities: ['Jacuzzi', 'City View', 'Premium Bath', 'Room Service'],
    status: 'AVAILABLE',
    imageUrl: '/images/rooms/luxury-suite.svg',
  },
  {
    id: 4,
    title: 'Family Room',
    roomType: 'FAMILY',
    pricePerNight: 5500,
    capacity: 5,
    bedType: '2 Queen Beds',
    roomSize: 800,
    description: 'A spacious, welcoming stay designed for families and longer getaways.',
    amenities: ['Kitchenette', '2 TVs', 'Extra Storage', 'Wi-Fi'],
    status: 'AVAILABLE',
    imageUrl: '/images/rooms/family-room.svg',
  },
];

const GENERIC_ROOM_IMAGE = '/images/rooms/standard-room.svg';

const ROOM_TYPE_FALLBACKS = {
  STANDARD: GENERIC_ROOM_IMAGE,
  DELUXE: '/images/rooms/deluxe-room.svg',
  SUITE: '/images/rooms/luxury-suite.svg',
  FAMILY: '/images/rooms/family-room.svg',
  PRESIDENTIAL: '/images/rooms/luxury-suite.svg',
};

export default function Rooms() {
  const router = useRouter();

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  /*
   * Fetch rooms from backend
   */
  useEffect(() => {
    if (!router.isReady) return;

    const {
      checkIn,
      checkOut,
      guests,
      type,
    } = router.query;

    fetchRooms(
      checkIn,
      checkOut,
      guests,
      type
    );
  }, [
    router.isReady,
    router.query.checkIn,
    router.query.checkOut,
    router.query.guests,
    router.query.type,
  ]);

  /*
   * Fetch available rooms
   */
  const fetchRooms = async (
    checkIn,
    checkOut,
    guests,
    type
  ) => {
    try {
      setLoading(true);
      setError('');

      let url = '/rooms/available';

      const params = new URLSearchParams();

      /*
       * Date availability
       */
      if (checkIn && checkOut) {
        params.set(
          'checkInDate',
          Array.isArray(checkIn)
            ? checkIn[0]
            : checkIn
        );

        params.set(
          'checkOutDate',
          Array.isArray(checkOut)
            ? checkOut[0]
            : checkOut
        );

        params.set(
          'guests',
          Array.isArray(guests)
            ? guests[0]
            : guests || '1'
        );
      }

      /*
       * Room type
       */
      if (type) {
        params.set(
          'roomType',
          Array.isArray(type)
            ? type[0]
            : type
        );
      }

      const queryString = params.toString();

      if (queryString) {
        url += `?${queryString}`;
      }

      const response = await api.get(url);

      /*
       * Backend may return:
       *
       * []
       *
       * or
       *
       * { data: [] }
       */
      let roomData = response.data;

      if (roomData && Array.isArray(roomData.data)) {
        roomData = roomData.data;
      } else if (roomData && Array.isArray(roomData.rooms)) {
        roomData = roomData.rooms;
      }

      if (!Array.isArray(roomData)) {
        roomData = [];
      }

      const hasFilters = Boolean(
        checkIn || checkOut || guests || type
      );

      setRooms(
        roomData.length > 0 || hasFilters
          ? roomData
          : DEFAULT_ROOM_CATALOG
      );
    } catch (err) {
      console.error(
        'Error fetching rooms:',
        err
      );

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Unable to load rooms. Please try again.'
      );

      const hasFilters = Boolean(checkIn || checkOut || guests || type);
      setRooms(hasFilters ? [] : DEFAULT_ROOM_CATALOG);
    } finally {
      setLoading(false);
    }
  };

  /*
   * Get fallback image based on room type.
   *
   * Database imageUrl has priority.
   */
  const getFallbackRoomImage = (room) => {
    const roomType = String(
      room?.roomType ||
      room?.type ||
      ''
    ).toUpperCase();

    const title = String(
      room?.title || ''
    ).toLowerCase();

    const normalizedType = roomType.includes('SUITE') || title.includes('suite')
      ? 'SUITE'
      : roomType.includes('DELUXE') || title.includes('deluxe')
        ? 'DELUXE'
        : roomType.includes('FAMILY') || title.includes('family')
          ? 'FAMILY'
          : roomType;

    return ROOM_TYPE_FALLBACKS[normalizedType] || GENERIC_ROOM_IMAGE;
  };

  /*
   * Get actual image.
   *
   * Priority:
   *
   * 1. imageUrl from database
   * 2. image from database
   * 3. imagePath from database
   * 4. fallback according to room type
   */
  const getRoomImage = (room) => {
    const imageValue = [
      room?.imageUrl,
      room?.image,
      room?.imagePath,
    ].find((value) => typeof value === 'string' && value.trim() !== '');

    if (!imageValue) {
      return getFallbackRoomImage(room);
    }

    const image = imageValue.trim();
    if (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('/')) {
      return image;
    }

    return `/images/rooms/${encodeURIComponent(image)}`;
  };

  /*
   * Image error fallback
   */
  const handleImageError = (event, room) => {
    const fallbackImage =
      getFallbackRoomImage(room);
    const failedImage = event.currentTarget.src;

    /*
     * Prevent infinite image-error loop.
     */
    if (event.currentTarget.dataset.fallbackApplied === 'true') {
      if (event.currentTarget.dataset.genericFallbackApplied === 'true') {
        event.currentTarget.style.visibility = 'hidden';
        event.currentTarget.parentElement.style.background = '#24201b';
        return;
      }

      event.currentTarget.dataset.genericFallbackApplied = 'true';
      if (failedImage !== `${window.location.origin}${GENERIC_ROOM_IMAGE}`) {
        event.currentTarget.src = GENERIC_ROOM_IMAGE;
      } else {
        event.currentTarget.style.visibility = 'hidden';
        event.currentTarget.parentElement.style.background = '#24201b';
      }
      return;
    }

    event.currentTarget.dataset.fallbackApplied = 'true';

    if (failedImage !== `${window.location.origin}${fallbackImage}`) {
      event.currentTarget.src = fallbackImage;
    } else {
      event.currentTarget.dataset.genericFallbackApplied = 'true';
      event.currentTarget.src = GENERIC_ROOM_IMAGE;
    }
  };

  /*
   * Format price in Indian currency
   */
  const formatPrice = (price) => {
    const number = Number(price);

    if (Number.isNaN(number)) {
      return '0';
    }

    return number.toLocaleString(
      'en-IN'
    );
  };

  /*
   * Format room type
   *
   * DELUXE_ROOM
   * -> Deluxe Room
   */
  const formatRoomType = (type) => {
    if (!type) {
      return 'Room';
    }

    return String(type)
      .toLowerCase()
      .split('_')
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1)
      )
      .join(' ');
  };

  /*
   * Get amenities
   */
  const getAmenities = (room) => {
    if (!room) {
      return [];
    }

    if (
      Array.isArray(room.amenities)
    ) {
      return room.amenities;
    }

    if (
      typeof room.amenities === 'string'
    ) {
      return room.amenities
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }

    return [];
  };

  /*
   * Retry
   */
  const handleRetry = () => {
    if (!router.isReady) return;

    const {
      checkIn,
      checkOut,
      guests,
      type,
    } = router.query;

    fetchRooms(
      checkIn,
      checkOut,
      guests,
      type
    );
  };

  /*
   * Loading
   */
  if (loading) {
    return (
      <div className="container loadingContainer">
        <div className={styles.loadingBox}>
          <div
            className={styles.loader}
          ></div>

          <h2>
            Finding Your Perfect Room...
          </h2>

          <p>
            Please wait while we check
            availability.
          </p>
        </div>
      </div>
    );
  }

  /*
   * Main page
   */
  return (
    <div
      className="container"
      style={{
        padding: '60px 20px',
      }}
    >
      {/* =========================
          PAGE HEADER
      ========================== */}

      <div className={styles.pageHeader}>
        <p className={styles.eyebrow}>
          LUXY HOTEL
        </p>

        <h1 className={styles.title}>
          Our Rooms & Suites
        </h1>

        <div
          className={styles.goldDivider}
        ></div>

        <p className={styles.subtitle}>
          Discover elegant spaces designed
          for comfort, relaxation and an
          unforgettable stay.
        </p>
      </div>

      {/* =========================
          SEARCH INFORMATION
      ========================== */}

      {(router.query.checkIn ||
        router.query.checkOut ||
        router.query.guests ||
        router.query.type) && (
          <div
            className={styles.searchSummary}
          >
            <div>
              <strong>
                Your Search
              </strong>
            </div>

            {router.query.checkIn && (
              <span>
                Check-in:{' '}
                {Array.isArray(
                  router.query.checkIn
                )
                  ? router.query.checkIn[0]
                  : router.query.checkIn}
              </span>
            )}

            {router.query.checkOut && (
              <span>
                Check-out:{' '}
                {Array.isArray(
                  router.query.checkOut
                )
                  ? router.query.checkOut[0]
                  : router.query.checkOut}
              </span>
            )}

            {router.query.guests && (
              <span>
                Guests:{' '}
                {Array.isArray(
                  router.query.guests
                )
                  ? router.query.guests[0]
                  : router.query.guests}
              </span>
            )}

            {router.query.type && (
              <span>
                Type:{' '}
                {formatRoomType(
                  Array.isArray(
                    router.query.type
                  )
                    ? router.query.type[0]
                    : router.query.type
                )}
              </span>
            )}
          </div>
        )}

      {/* =========================
          ERROR
      ========================== */}

      {error && (
        <div
          className={styles.errorState}
        >
          <div
            className={styles.errorIcon}
          >
            !
          </div>

          <h3>
            Unable to load rooms
          </h3>

          <p>{error}</p>

          <button
            className={styles.retryBtn}
            onClick={handleRetry}
          >
            Try Again
          </button>
        </div>
      )}

      {/* =========================
          EMPTY
      ========================== */}

      {!error &&
        rooms.length === 0 && (
          <div
            className={styles.emptyState}
          >
            <div
              className={styles.emptyIcon}
            >
              🏨
            </div>

            <h2>
              No Rooms Available
            </h2>

            <p>
              We couldn't find an available
              room for your selected dates.
              Try different dates or explore
              another room category.
            </p>

            <Link
              href="/rooms"
              className={styles.bookBtn}
            >
              View All Rooms
            </Link>
          </div>
        )}

      {/* =========================
          ROOMS
      ========================== */}

      {!error &&
        rooms.length > 0 && (
          <>
            <div
              className={styles.resultHeader}
            >
              <div>
                <h2>
                  Available Rooms
                </h2>

                <p>
                  {rooms.length}{' '}
                  {rooms.length === 1
                    ? 'room'
                    : 'rooms'}{' '}
                  available
                </p>
              </div>
            </div>

            <div
              className={styles.roomsGrid}
            >
              {rooms.map((room) => {
                const image =
                  getRoomImage(room);

                const amenities =
                  getAmenities(room);

                return (
                  <div
                    key={room.id}
                    className={
                      styles.roomCard
                    }
                  >
                    {/* =====================
                        IMAGE
                    ====================== */}

                    <div
                      className={
                        styles.roomImageWrapper
                      }
                    >
                      <img
                        src={image}
                        alt={
                          room.title ||
                          'Luxy Hotel Room'
                        }
                        className={
                          styles.roomImage
                        }
                        loading="lazy"
                        onError={(event) =>
                          handleImageError(
                            event,
                            room
                          )
                        }
                      />

                      <div
                        className={
                          styles.imageOverlay
                        }
                      >
                        <span>
                          {formatRoomType(
                            room.roomType ||
                            room.type
                          )}
                        </span>
                      </div>

                      {room.status && (
                        <div
                          className={
                            styles.statusBadge
                          }
                        >
                          {formatRoomType(
                            room.status
                          )}
                        </div>
                      )}
                    </div>

                    {/* =====================
                        CONTENT
                    ====================== */}

                    <div
                      className={
                        styles.roomContent
                      }
                    >
                      {/* Header */}

                      <div
                        className={
                          styles.roomHeader
                        }
                      >
                        <div>
                          <h3>
                            {room.title ||
                              'Luxury Room'}
                          </h3>

                          <span
                            className={
                              styles.roomType
                            }
                          >
                            {formatRoomType(
                              room.roomType
                            )}
                          </span>
                        </div>

                        <div
                          className={
                            styles.price
                          }
                        >
                          ₹
                          {formatPrice(
                            room.pricePerNight
                          )}

                          <small>
                            / night
                          </small>
                        </div>
                      </div>

                      {/* Description */}

                      <p
                        className={
                          styles.description
                        }
                      >
                        {room.description ||
                          'Experience exceptional comfort and elegant interiors at LUXY HOTEL.'}
                      </p>

                      {/* Features */}

                      <div
                        className={
                          styles.features
                        }
                      >
                        <span>
                          <span
                            className={
                              styles.featureIcon
                            }
                          >
                            👤
                          </span>

                          {room.capacity ||
                            2}{' '}
                          Guests
                        </span>

                        <span>
                          <span
                            className={
                              styles.featureIcon
                            }
                          >
                            🛏️
                          </span>

                          {room.bedType ||
                            'King Bed'}
                        </span>

                        {room.roomSize && (
                          <span>
                            <span
                              className={
                                styles.featureIcon
                              }
                            >
                              📐
                            </span>

                            {
                              room.roomSize
                            }{' '}
                            sq ft
                          </span>
                        )}

                        {room.floor && (
                          <span>
                            <span
                              className={
                                styles.featureIcon
                              }
                            >
                              🏢
                            </span>

                            Floor{' '}
                            {room.floor}
                          </span>
                        )}
                      </div>

                      {/* Amenities */}

                      {amenities.length >
                        0 && (
                          <div
                            className={
                              styles.amenities
                            }
                          >
                            {amenities
                              .slice(0, 4)
                              .map(
                                (
                                  amenity,
                                  index
                                ) => (
                                  <span
                                    key={`${room.id}-amenity-${index}`}
                                    className={
                                      styles.amenity
                                    }
                                  >
                                    ✓{' '}
                                    {amenity}
                                  </span>
                                )
                              )}
                          </div>
                        )}

                      {/* Bottom */}

                      <div
                        className={
                          styles.cardBottom
                        }
                      >
                        <span
                          className={
                            styles.availability
                          }
                        >
                          <span>●</span>{' '}
                          Available
                        </span>

                        <Link
                          href={`/rooms/${room.id}`}
                          className={
                            styles.bookBtn
                          }
                        >
                          Book This Room
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
    </div>
  );
}