import React, { useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/router';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import styles from '../../styles/RoomDetails.module.css';

const FALLBACK_ROOMS = [
  {
    id: 1,
    title: 'Standard Room',
    roomType: 'STANDARD',
    pricePerNight: 2500,
    capacity: 2,
    bedType: 'Queen Bed',
    roomSize: 200,
    description: 'A cozy room designed for restful nights and a smooth city stay.',
    amenities: 'Free Wi-Fi, Air Conditioning, TV, Breakfast',
    status: 'AVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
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
    amenities: 'Free Wi-Fi, Mini Bar, Balcony, Air Conditioning',
    status: 'AVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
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
    amenities: 'Jacuzzi, City View, Premium Bath, Room Service',
    status: 'AVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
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
    amenities: 'Kitchenette, 2 TVs, Extra Storage, Wi-Fi',
    status: 'AVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 8,
    title: 'Luxury Room',
    roomType: 'PRESIDENTIAL',
    pricePerNight: 12000,
    capacity: 6,
    bedType: '2 King Beds',
    roomSize: 1200,
    floor: 5,
    description: 'An exclusive experience with sophisticated design, premium facilities, and beautiful views.',
    amenities: 'All Amenities included, Butler service',
    status: 'AVAILABLE',
    imageUrl: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
  },
];

const getTodayDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export default function RoomDetails() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuthenticated } = useContext(AuthContext);
  
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    checkInDate: '',
    checkOutDate: '',
    guests: 1,
    rooms: 1
  });

  const today = getTodayDate();
  
  useEffect(() => {
    if (id) {
      fetchRoomDetails();
    }
  }, [id]);

  const fetchRoomDetails = async () => {
    try {
      const response = await api.get(`/rooms/${id}`);
      setRoom(response.data);
    } catch (error) {
      console.error('Error fetching room details:', error);

      const fallbackRoom = FALLBACK_ROOMS.find(
        (candidate) => String(candidate.id) === String(id)
      );

      if (fallbackRoom) {
        setRoom(fallbackRoom);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBookingChange = (e) => {
    setBookingData({ ...bookingData, [e.target.name]: e.target.value });
  };

  const proceedToCheckout = (e) => {
    e.preventDefault();

    if (bookingData.checkInDate < today) {
      alert('Check-in date cannot be before today.');
      return;
    }

    if (
      bookingData.checkOutDate <= bookingData.checkInDate
    ) {
      alert('Check-out date must be after check-in date.');
      return;
    }

    if (!isAuthenticated) {
      sessionStorage.setItem(
        'redirectAfterAuth',
        '/booking/checkout'
      );
      sessionStorage.setItem(
        'bookingData',
        JSON.stringify({
          roomId: room.id,
          room,
          ...bookingData,
        })
      );

      router.push('/login');
      return;
    }
    
    // Store selected booking details in sessionStorage to pass to checkout
    sessionStorage.setItem('bookingData', JSON.stringify({
      roomId: room.id,
      room,
      ...bookingData
    }));
    
    router.push('/booking/checkout');
  };

  if (loading) return <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}><h2>Loading details...</h2></div>;
  if (!room) return <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}><h2>Room not found</h2></div>;

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div className={styles.header}>
        <h1>{room.title}</h1>
        <div className={styles.priceTag}>₹{room.pricePerNight} <span>/ night</span></div>
      </div>
      
      <div className={styles.mainImagePlaceholder}>
        <img
          src="/images/rooms/standard-room.svg"
          alt={`${room.title} room`}
          onError={(event) => {
            event.currentTarget.src = '/images/rooms/standard-room.svg';
          }}
        />
        <span>LUXY HOTEL - {room.roomType}</span>
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.detailsSection}>
          <h2>Room Description</h2>
          <p>{room.description}</p>
          
          <div className={styles.infoGrid}>
            <div>
              <h4>Room Size</h4>
              <p>{room.roomSize} sq ft</p>
            </div>
            <div>
              <h4>Capacity</h4>
              <p>Up to {room.capacity} guests</p>
            </div>
            <div>
              <h4>Bed Type</h4>
              <p>{room.bedType}</p>
            </div>
            <div>
              <h4>Floor</h4>
              <p>Level {room.floor}</p>
            </div>
          </div>

          <h2>Amenities</h2>
          <ul className={styles.amenitiesList}>
            {room.amenities.split(',').map((amenity, idx) => (
              <li key={idx}>{amenity.trim()}</li>
            ))}
          </ul>
        </div>

        <div className={styles.bookingSidebar}>
          <div className={styles.bookingCard}>
            <h3>Reserve this room</h3>
            <form onSubmit={proceedToCheckout}>
              <div className={styles.formGroup}>
                <label>Check-in</label>
                <input type="date" name="checkInDate" min={today} required onChange={handleBookingChange} />
              </div>
              <div className={styles.formGroup}>
                <label>Check-out</label>
                <input type="date" name="checkOutDate" min={bookingData.checkInDate || today} required onChange={handleBookingChange} />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <div className={styles.formGroup}>
                  <label>Guests</label>
                  <input type="number" name="guests" min="1" max={room.capacity} defaultValue="1" required onChange={handleBookingChange} />
                </div>
                <div className={styles.formGroup}>
                  <label>Rooms</label>
                  <input type="number" name="rooms" min="1" defaultValue="1" required onChange={handleBookingChange} />
                </div>
              </div>
              <button type="submit" className={styles.bookBtn}>Book This Room</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
