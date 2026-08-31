import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import styles from '../styles/Home.module.css';

/* =========================================================
   HOTEL FACILITIES
========================================================= */

const FACILITIES = [
  {
    icon: '🌐',
    title: 'Free Wi-Fi',
    desc: 'Ultra-fast fiber internet throughout all areas of the hotel.',
  },
  {
    icon: '🏊',
    title: 'Infinity Pool',
    desc: 'A temperature-controlled rooftop pool with panoramic city views.',
  },
  {
    icon: '🍽️',
    title: 'Fine Dining',
    desc: 'World-class cuisine crafted by award-winning chefs.',
  },
  {
    icon: '🛎️',
    title: '24/7 Concierge',
    desc: 'Round-the-clock personalized service at your fingertips.',
  },
  {
    icon: '🧖',
    title: 'Luxury Spa',
    desc: 'Rejuvenate with premium spa treatments and wellness rituals.',
  },
  {
    icon: '🏋️',
    title: 'Fitness Centre',
    desc: 'State-of-the-art gym equipment and personal trainers on call.',
  },
];

/* =========================================================
   TESTIMONIALS
========================================================= */

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Business Traveller',
    initials: 'PS',
    rating: 5,
    text: 'Absolutely stunning experience. The room was impeccably designed, the service was flawless. Luxy Hotel redefined luxury for me.',
  },
  {
    name: 'Arjun Mehta',
    role: 'Honeymooner',
    initials: 'AM',
    rating: 5,
    text: 'We celebrated our honeymoon here and it was beyond magical. Every detail was attended to. We will be back every anniversary.',
  },
  {
    name: 'Kavya Nair',
    role: 'Weekend Retreat',
    initials: 'KN',
    rating: 5,
    text: 'The infinity pool view alone is worth every rupee. Staff were warm, attentive, and went out of their way to make us feel special.',
  },
];

/* =========================================================
   HOTEL STATS
========================================================= */

const STATS = [
  {
    number: '120+',
    label: 'Luxury Rooms',
  },
  {
    number: '15K+',
    label: 'Happy Guests',
  },
  {
    number: '12+',
    label: 'Awards Won',
  },
];

/* =========================================================
   FEATURED ROOMS
========================================================= */

const ROOMS = [
  {
    id: 3,
    name: 'Deluxe Room',
    type: 'DELUXE',
    description: 'Elegant comfort with modern amenities and a relaxing atmosphere.',
    price: 'From ₹4,999 / night',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 5,
    name: 'Suite Room',
    type: 'SUITE',
    description: 'Spacious living, refined interiors, and exceptional comfort for a luxurious stay.',
    price: 'From ₹7,999 / night',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=85',
  },
  {
    id: 8,
    name: 'Luxury Room',
    type: 'LUXURY',
    description: 'An exclusive experience with sophisticated design, premium facilities, and beautiful views.',
    price: 'From ₹11,999 / night',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=85',
  },
];

/* =========================================================
   GET LOCAL DATE
   Avoids UTC timezone problems.
========================================================= */

const getTodayDate = () => {
  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    date.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

/* =========================================================
   HOME PAGE
========================================================= */

export default function Home() {
  const router = useRouter();

  /* -------------------------------------------------------
     SEARCH STATE
  ------------------------------------------------------- */

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [roomType, setRoomType] = useState('');

  /* -------------------------------------------------------
     UI STATE
  ------------------------------------------------------- */

  const [heroLoaded, setHeroLoaded] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  /* -------------------------------------------------------
     TODAY'S DATE
  ------------------------------------------------------- */

  const [today, setToday] = useState('');

  /* -------------------------------------------------------
     HERO ANIMATION
  ------------------------------------------------------- */

  useEffect(() => {
    const timer = setTimeout(() => {
      setHeroLoaded(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  /* -------------------------------------------------------
     SET TODAY AFTER COMPONENT MOUNTS
  ------------------------------------------------------- */

  useEffect(() => {
    setToday(getTodayDate());
  }, []);

  /* =======================================================
     HANDLE CHECK-IN CHANGE
  ======================================================= */

  const handleCheckInChange = (e) => {
    const selectedDate = e.target.value;

    setCheckIn(selectedDate);

    /*
     * If the existing check-out date is before
     * or equal to the new check-in date,
     * reset it.
     */
    if (
      checkOut &&
      selectedDate >= checkOut
    ) {
      setCheckOut('');
    }

    setError('');
  };

  /* =======================================================
     HANDLE CHECK-OUT CHANGE
  ======================================================= */

  const handleCheckOutChange = (e) => {
    const selectedDate = e.target.value;

    setCheckOut(selectedDate);
    setError('');
  };

  /* =======================================================
     HANDLE GUEST CHANGE
  ======================================================= */

  const handleGuestsChange = (e) => {
    const value = Number(e.target.value);

    setGuests(value);
    setError('');
  };

  /* =======================================================
     SEARCH VALIDATION
  ======================================================= */

  const validateSearch = () => {
    if (!checkIn) {
      return 'Please select your check-in date.';
    }

    if (!checkOut) {
      return 'Please select your check-out date.';
    }

    if (checkOut <= checkIn) {
      return 'Check-out date must be after the check-in date.';
    }

    if (!guests || guests < 1) {
      return 'Please select at least one guest.';
    }

    if (guests > 10) {
      return 'Maximum 10 guests are allowed.';
    }

    return '';
  };

  /* =======================================================
     SEARCH ROOMS
  ======================================================= */

  const handleSearch = async (e) => {
    e.preventDefault();

    setError('');

    const validationError =
      validateSearch();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSearching(true);

      /*
       * Build query parameters.
       *
       * Example:
       *
       * /rooms?checkIn=2026-09-01
       * &checkOut=2026-09-05
       * &guests=2
       * &type=DELUXE
       */

      const params = new URLSearchParams();

      params.set(
        'checkIn',
        checkIn
      );

      params.set(
        'checkOut',
        checkOut
      );

      params.set(
        'guests',
        String(guests)
      );

      if (roomType) {
        params.set(
          'type',
          roomType
        );
      }

      await router.push(
        `/rooms?${params.toString()}`
      );
    } catch (error) {
      console.error(
        'Room search error:',
        error
      );

      setError(
        'Unable to search rooms. Please try again.'
      );

      setSearching(false);
    }
  };

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className={styles.page}>

      {/* =================================================
          HERO SECTION
      ================================================= */}

      <section
        className={styles.hero}
        aria-label="LUXY HOTEL introduction"
      >
        <div
          className={styles.heroOverlay}
        />

        <div
          className={`${styles.heroContent} ${heroLoaded
              ? styles.heroLoaded
              : ''
            }`}
        >
          <p
            className={
              styles.heroEyebrow
            }
          >
            Welcome to
          </p>

          <h1
            className={
              styles.heroTitle
            }
          >
            LUXY HOTEL
          </h1>

          <p
            className={
              styles.heroSubtitle
            }
          >
            Experience Comfort.
            Stay Beautiful.
          </p>

          <div
            className={
              styles.heroActions
            }
          >
            <Link
              href="/rooms"
              className={
                styles.heroBtn
              }
            >
              Explore Rooms
            </Link>

            <Link
              href="/about"
              className={
                styles.heroBtnGhost
              }
            >
              Our Story
            </Link>
          </div>
        </div>

        <div
          className={
            styles.scrollIndicator
          }
          aria-hidden="true"
        >
          <span />
        </div>
      </section>

      {/* =================================================
          SEARCH WIDGET
      ================================================= */}

      <section
        className={
          styles.searchSection
        }
        aria-label="Search available hotel rooms"
      >
        <div
          className={
            styles.searchCard
          }
        >
          <h2
            className={
              styles.searchTitle
            }
          >
            Find Your Perfect Room
          </h2>

          <p
            style={{
              textAlign: 'center',
              marginBottom: '25px',
              color: '#777',
            }}
          >
            Choose your dates and
            discover our available rooms.
          </p>

          {/* Error */}

          {error && (
            <div
              role="alert"
              style={{
                marginBottom: '20px',
                padding: '12px 16px',
                borderRadius: '8px',
                background:
                  '#fee2e2',
                color: '#991b1b',
                textAlign: 'center',
                fontSize: '14px',
              }}
            >
              {error}
            </div>
          )}

          <form
            className={
              styles.searchForm
            }
            onSubmit={handleSearch}
            id="search-form"
          >

            {/* CHECK-IN */}

            <div
              className={
                styles.formGroup
              }
            >
              <label htmlFor="checkIn">
                Check-in
              </label>

              <input
                id="checkIn"
                type="date"
                name="checkIn"
                min={today}
                value={checkIn}
                onChange={
                  handleCheckInChange
                }
                required
                aria-required="true"
              />
            </div>

            {/* CHECK-OUT */}

            <div
              className={
                styles.formGroup
              }
            >
              <label htmlFor="checkOut">
                Check-out
              </label>

              <input
                id="checkOut"
                type="date"
                name="checkOut"
                min={
                  checkIn || today
                }
                value={checkOut}
                onChange={
                  handleCheckOutChange
                }
                required
                aria-required="true"
              />
            </div>

            {/* GUESTS */}

            <div
              className={
                styles.formGroup
              }
            >
              <label htmlFor="guests">
                Guests
              </label>

              <input
                id="guests"
                type="number"
                name="guests"
                min="1"
                max="10"
                value={guests}
                onChange={
                  handleGuestsChange
                }
                required
              />
            </div>

            {/* ROOM TYPE */}

            <div
              className={
                styles.formGroup
              }
            >
              <label htmlFor="roomType">
                Room Type
              </label>

              <select
                id="roomType"
                name="type"
                value={roomType}
                onChange={(e) => {
                  setRoomType(
                    e.target.value
                  );
                  setError('');
                }}
              >
                <option value="">
                  Any Type
                </option>

                <option value="STANDARD">
                  Standard
                </option>

                <option value="DELUXE">
                  Deluxe
                </option>

                <option value="SUITE">
                  Suite
                </option>

                <option value="LUXURY">
                  Luxury
                </option>
              </select>
            </div>

            {/* SEARCH BUTTON */}

            <button
              type="submit"
              className={
                styles.searchBtn
              }
              id="search-rooms-btn"
              disabled={searching}
            >
              {searching
                ? 'Searching...'
                : 'Search Rooms'}
            </button>
          </form>
        </div>
      </section>

      {/* =================================================
          FEATURED ROOMS
      ================================================= */}

      <section
        className={
          styles.roomsSection
        }
        aria-labelledby="featured-rooms-title"
      >
        <div className="container">

          <div className={styles.roomsHeader}>
            <h2 id="featured-rooms-title">
              Explore Our Rooms
            </h2>

            <div className="gold-divider" />

            <p>
              Choose from beautifully designed rooms created for comfort, elegance, and an unforgettable stay.
            </p>
          </div>

          <div className={styles.roomsGrid}>
            {ROOMS.map((room) => (
              <Link
                key={room.type}
                href={`/rooms/${room.id}`}
                className={styles.roomCard}
              >
                <article>
                  <div className={styles.roomImageWrap}>
                    <img
                      src={room.image}
                      alt={room.name}
                      className={styles.roomImage}
                    />

                    <div className={styles.roomOverlay} />

                    <div className={styles.roomInfo}>
                      <h3>{room.name}</h3>
                      <p>{room.description}</p>
                      <span className={styles.roomPrice}>
                        {room.price}
                      </span>
                      <span className={styles.roomLink}>
                        View Room
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>

          <Link
            href="/rooms"
            className={styles.viewAllRooms}
          >
            View All Rooms
          </Link>

        </div>
      </section>

      {/* =================================================
          STATS
      ================================================= */}

      <section
        className={
          styles.statsSection
        }
      >
        <div className="container">

          <div
            className={
              styles.statsGrid
            }
          >
            {STATS.map(
              (stat, index) => (
                <div
                  key={index}
                  className={
                    styles.statItem
                  }
                >
                  <div
                    className={
                      styles.statNumber
                    }
                  >
                    {stat.number}
                  </div>

                  <div
                    className={
                      styles.statLabel
                    }
                  >
                    {stat.label}
                  </div>
                </div>
              )
            )}
          </div>

        </div>
      </section>

      {/* =================================================
          FACILITIES
      ================================================= */}

      <section
        className={
          styles.facilitiesSection
        }
      >
        <div className="container">

          <div className="section-header">

            <h2>
              World-Class Amenities
            </h2>

            <div className="gold-divider" />

            <p>
              Everything you need for
              an exceptional stay,
              all under one roof.
            </p>

          </div>

          <div
            className={
              styles.facilitiesGrid
            }
          >
            {FACILITIES.map(
              (facility, index) => (
                <div
                  key={index}
                  className={
                    styles.facilityCard
                  }
                  style={{
                    animationDelay:
                      `${index * 0.08}s`,
                  }}
                >

                  <div
                    className={
                      styles.facilityIcon
                    }
                  >
                    {facility.icon}
                  </div>

                  <h3>
                    {facility.title}
                  </h3>

                  <p>
                    {facility.desc}
                  </p>

                </div>
              )
            )}
          </div>

        </div>
      </section>

      {/* =================================================
          TESTIMONIALS
      ================================================= */}

      <section
        className={
          styles.testimonialsSection
        }
      >
        <div className="container">

          <div className="section-header">

            <h2>
              Guest Experiences
            </h2>

            <div className="gold-divider" />

            <p>
              Don't take our word for
              it — hear from our guests.
            </p>

          </div>

          <div
            className={
              styles.testimonialsGrid
            }
          >
            {TESTIMONIALS.map(
              (testimonial, index) => (
                <div
                  key={index}
                  className={
                    styles.testimonialCard
                  }
                >

                  {/* Rating */}

                  <div
                    className={
                      styles.stars
                    }
                    aria-label={`${testimonial.rating} out of 5 stars`}
                  >
                    {'★'.repeat(
                      testimonial.rating
                    )}
                  </div>

                  {/* Review */}

                  <p
                    className={
                      styles.testimonialText
                    }
                  >
                    "{testimonial.text}"
                  </p>

                  {/* Author */}

                  <div
                    className={
                      styles.testimonialAuthor
                    }
                  >

                    <div
                      className={
                        styles.testimonialAvatar
                      }
                    >
                      {testimonial.initials}
                    </div>

                    <div>

                      <div
                        className={
                          styles.testimonialName
                        }
                      >
                        {testimonial.name}
                      </div>

                      <div
                        className={
                          styles.testimonialRole
                        }
                      >
                        {testimonial.role}
                      </div>

                    </div>

                  </div>

                </div>
              )
            )}
          </div>

        </div>
      </section>

      {/* =================================================
          FINAL CTA
      ================================================= */}

      <section
        className={
          styles.ctaSection
        }
      >
        <div className="container">

          <div
            className={
              styles.ctaContent
            }
          >

            <p
              className={
                styles.ctaEyebrow
              }
            >
              Ready for an escape?
            </p>

            <h2>
              Your Perfect Stay Awaits
            </h2>

            <p
              className={
                styles.ctaSubtext
              }
            >
              Book directly for the
              best rates and exclusive
              member perks.
            </p>

            <div
              className={
                styles.ctaActions
              }
            >

              <Link
                href="/rooms"
                className={
                  styles.ctaBtn
                }
                id="cta-explore-rooms"
              >
                Explore All Rooms
              </Link>

              <Link
                href="/register"
                className={
                  styles.ctaBtnOutline
                }
              >
                Create Account
              </Link>

            </div>

          </div>

        </div>
      </section>

    </div>
  );
}