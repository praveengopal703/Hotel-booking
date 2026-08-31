import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../services/api';
import styles from '../../styles/Admin.module.css';
import ProtectedRoute from '../../components/ProtectedRoute';

const initialFormData = {
  title: '',
  description: '',
  roomType: 'STANDARD',
  pricePerNight: '',
  capacity: '',
  bedType: '',
  roomSize: '',
  floor: '',
  amenities: '',
  status: 'AVAILABLE',
};

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState(initialFormData);

  const fetchRooms = async () => {
    try {
      setLoading(true);

      const response = await api.get('/rooms');

      const data = Array.isArray(response.data)
        ? response.data
        : [];

      setRooms(data);
    } catch (error) {
      console.error('Failed to fetch rooms:', error);

      alert(
        error.response?.data?.message ||
        'Failed to load rooms.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setFormData({ ...initialFormData });
    setIsEditing(false);
    setEditId(null);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ ...initialFormData });
    setIsEditing(false);
    setEditId(null);
    setShowForm(false);
  };

  const handleEdit = (room) => {
    setFormData({
      title: room.title || '',
      description: room.description || '',
      roomType: room.roomType || 'STANDARD',
      pricePerNight: room.pricePerNight ?? '',
      capacity: room.capacity ?? '',
      bedType: room.bedType || '',
      roomSize: room.roomSize ?? '',
      floor: room.floor ?? '',
      amenities: Array.isArray(room.amenities)
        ? room.amenities.join(', ')
        : room.amenities || '',
      status: room.status || 'AVAILABLE',
    });

    setIsEditing(true);
    setEditId(room.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this room?'
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await api.delete(`/rooms/${id}`);

      setRooms((previous) =>
        previous.filter((room) => room.id !== id)
      );
    } catch (error) {
      console.error('Delete room error:', error);

      alert(
        error.response?.data?.message ||
        'Failed to delete room.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    try {
      setSaving(true);

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        roomType: formData.roomType,
        pricePerNight: Number(formData.pricePerNight),
        capacity: Number(formData.capacity),
        bedType: formData.bedType.trim(),
        roomSize: formData.roomSize
          ? Number(formData.roomSize)
          : null,
        floor: formData.floor
          ? Number(formData.floor)
          : null,
        amenities: formData.amenities
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        status: formData.status,
      };

      if (isEditing) {
        await api.put(`/rooms/${editId}`, payload);
      } else {
        await api.post('/rooms', payload);
      }

      await fetchRooms();
      resetForm();
    } catch (error) {
      console.error('Save room error:', error);

      alert(
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Error saving room.'
      );
    } finally {
      setSaving(false);
    }
  };

  const getStatusClass = (status) => {
    if (!status) return '';

    return styles[status.toLowerCase()] || '';
  };

  return (
    <ProtectedRoute adminOnly>
      <div className={styles.adminLayout}>
        <aside className={styles.sidebar}>
          <h2>Admin Panel</h2>

          <nav>
            <Link href="/admin">
              Dashboard Overview
            </Link>

            <Link
              href="/admin/rooms"
              className={styles.activeLink}
            >
              Manage Rooms
            </Link>

            <Link href="/admin/bookings">
              Manage Bookings
            </Link>
          </nav>
        </aside>

        <main className={styles.mainContent}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              gap: '15px',
            }}
          >
            <div>
              <h1>Manage Rooms</h1>
              <p>
                Add, edit, update and remove hotel rooms.
              </p>
            </div>

            {!showForm && (
              <button
                className={styles.primaryBtn}
                onClick={openAddForm}
              >
                + Add New Room
              </button>
            )}

            {showForm && (
              <button
                className={styles.deleteBtn}
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>

          {showForm && (
            <div className={styles.formCard}>
              <h2>
                {isEditing ? 'Edit Room' : 'Add New Room'}
              </h2>

              <form onSubmit={handleSubmit}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label htmlFor="title">Title</label>

                    <input
                      id="title"
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="roomType">
                      Room Type
                    </label>

                    <select
                      id="roomType"
                      name="roomType"
                      value={formData.roomType}
                      onChange={handleInputChange}
                    >
                      <option value="STANDARD">
                        Standard
                      </option>
                      <option value="DELUXE">
                        Deluxe
                      </option>
                      <option value="SUITE">
                        Suite
                      </option>
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="pricePerNight">
                      Price Per Night (₹)
                    </label>

                    <input
                      id="pricePerNight"
                      type="number"
                      min="0"
                      name="pricePerNight"
                      value={formData.pricePerNight}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="capacity">
                      Capacity
                    </label>

                    <input
                      id="capacity"
                      type="number"
                      min="1"
                      name="capacity"
                      value={formData.capacity}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="bedType">
                      Bed Type
                    </label>

                    <input
                      id="bedType"
                      type="text"
                      name="bedType"
                      value={formData.bedType}
                      onChange={handleInputChange}
                      placeholder="King / Queen / Twin"
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="roomSize">
                      Room Size (sq ft)
                    </label>

                    <input
                      id="roomSize"
                      type="number"
                      min="0"
                      name="roomSize"
                      value={formData.roomSize}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="floor">Floor</label>

                    <input
                      id="floor"
                      type="number"
                      min="0"
                      name="floor"
                      value={formData.floor}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="status">Status</label>

                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                    >
                      <option value="AVAILABLE">
                        Available
                      </option>
                      <option value="OCCUPIED">
                        Occupied
                      </option>
                      <option value="MAINTENANCE">
                        Maintenance
                      </option>
                    </select>
                  </div>

                  <div
                    className={styles.formGroup}
                    style={{ gridColumn: '1 / -1' }}
                  >
                    <label htmlFor="amenities">
                      Amenities
                    </label>

                    <input
                      id="amenities"
                      type="text"
                      name="amenities"
                      value={formData.amenities}
                      onChange={handleInputChange}
                      placeholder="WiFi, AC, TV, Breakfast"
                    />
                  </div>

                  <div
                    className={styles.formGroup}
                    style={{ gridColumn: '1 / -1' }}
                  >
                    <label htmlFor="description">
                      Description
                    </label>

                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      rows="4"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className={styles.primaryBtn}
                  style={{ marginTop: '20px' }}
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : isEditing
                      ? 'Update Room'
                      : 'Save Room'}
                </button>
              </form>
            </div>
          )}

          {loading ? (
            <div style={{ padding: '40px 0' }}>
              <h3>Loading rooms...</h3>
            </div>
          ) : rooms.length === 0 ? (
            <div
              className={styles.emptyState}
              style={{ marginTop: '30px' }}
            >
              <h3>No rooms found</h3>
              <p>
                Add your first hotel room to get started.
              </p>
            </div>
          ) : (
            <div className={styles.dataTableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {rooms.map((room) => {
                    const status =
                      room.status || 'UNKNOWN';

                    return (
                      <tr key={room.id}>
                        <td>{room.id}</td>

                        <td>
                          <strong>
                            {room.title || 'Untitled Room'}
                          </strong>
                        </td>

                        <td>
                          {room.roomType || '-'}
                        </td>

                        <td>
                          ₹
                          {Number(
                            room.pricePerNight || 0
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
                          <button
                            className={styles.editBtn}
                            onClick={() => handleEdit(room)}
                          >
                            Edit
                          </button>

                          <button
                            className={styles.deleteBtn}
                            disabled={
                              deletingId === room.id
                            }
                            onClick={() =>
                              handleDelete(room.id)
                            }
                          >
                            {deletingId === room.id
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>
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