import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, MapPin, Calendar, Trash2, Edit3, Eye, MoreVertical, Menu } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatDateRange, formatCurrency } from '../utils/formatters';
import Sidebar from '../components/dashboard/Sidebar';
import Button from '../components/common/Button';
import './MyTripsPage.css';

const API_URL = 'http://localhost:5000/api';

const STATUS_LABELS = {
  all: 'All Trips',
  planning: 'Planning',
  upcoming: 'Upcoming',
  ongoing: 'Ongoing',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const STATUS_COLORS = {
  planning: { bg: '#FFF0E6', text: '#FFA502' },
  upcoming: { bg: '#E8F4FD', text: '#4FC3F7' },
  ongoing: { bg: '#E6F9ED', text: '#66BB6A' },
  completed: { bg: '#F0EEFF', text: '#AB47BC' },
  cancelled: { bg: '#FFE0E0', text: '#FF6B6B' },
};

const COVER_COLORS = ['#FF6B6B', '#4FC3F7', '#FFA502', '#66BB6A', '#AB47BC', '#FF8A65'];

export default function MyTripsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [deleteId, setDeleteId] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);

  useEffect(() => { fetchTrips(); }, [filter, sort]);

  const fetchTrips = async () => {
    try {
      const token = localStorage.getItem('traveloop_token');
      const params = new URLSearchParams();
      if (filter !== 'all') params.set('status', filter);
      if (search) params.set('search', search);
      params.set('sort', sort);

      const res = await fetch(`${API_URL}/trips?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTrips(data.trips);
      }
    } catch (err) {
      console.error('Failed to fetch trips:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTrips();
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('traveloop_token');
      const res = await fetch(`${API_URL}/trips/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setTrips((prev) => prev.filter((t) => t.id !== id));
        setDeleteId(null);
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('traveloop_token');
      const res = await fetch(`${API_URL}/trips/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setTrips((prev) => prev.map((t) => (t.id === id ? data.trip : t)));
      }
    } catch (err) {
      console.error('Status update failed:', err);
    }
    setOpenMenu(null);
  };

  return (
    <div className="my-trips-layout">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} />
      <div className="my-trips-page">
      {/* Header */}
      <header className="my-trips-header">
        <div className="my-trips-header__left">
          <button className="my-trips-header__menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu size={24} />
          </button>
          <div>
            <h1>My Trips</h1>
            <p>{trips.length} trip{trips.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <Button variant="primary" size="sm" icon={<Plus size={16} />} onClick={() => navigate('/trips/new')}>
          New Trip
        </Button>
      </header>

      {/* Filters & Search */}
      <div className="my-trips-toolbar">
        <div className="my-trips-filters">
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <button
              key={key}
              className={`filter-pill ${filter === key ? 'filter-pill--active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="my-trips-toolbar__right">
          <form className="my-trips-search" onSubmit={handleSearch}>
            <Search size={16} />
            <input
              type="text"
              placeholder="Search trips..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onBlur={fetchTrips}
            />
          </form>
          <select className="my-trips-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A–Z</option>
            <option value="date-asc">Date ↑</option>
            <option value="date-desc">Date ↓</option>
          </select>
        </div>
      </div>

      {/* Trip Cards */}
      {loading ? (
        <div className="my-trips-grid">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton-trip-card" />)}
        </div>
      ) : trips.length === 0 ? (
        <div className="my-trips-empty">
          <span>🧳</span>
          <h3>{filter !== 'all' ? `No ${STATUS_LABELS[filter].toLowerCase()} trips` : 'No trips yet!'}</h3>
          <p>Start planning your next adventure</p>
          <Button variant="outline" size="sm" onClick={() => navigate('/trips/new')}>
            + Plan a Trip
          </Button>
        </div>
      ) : (
        <div className="my-trips-grid">
          {trips.map((trip, i) => (
            <div key={trip.id} className="my-trip-card animate-fade-in-up" style={{ animationDelay: `${i * 0.06}s` }}>
              {/* Cover */}
              <div className="my-trip-card__cover" onClick={() => navigate(`/trips/${trip.id}`)}>
                {trip.coverImage ? (
                  <img src={`http://localhost:5000${trip.coverImage}`} alt={trip.name} />
                ) : (
                  <div className="my-trip-card__cover-placeholder" style={{ background: `${COVER_COLORS[i % COVER_COLORS.length]}18` }}>
                    <span style={{ fontSize: 40 }}>🌍</span>
                  </div>
                )}
                <span className="my-trip-card__status" style={{
                  background: STATUS_COLORS[trip.status]?.bg,
                  color: STATUS_COLORS[trip.status]?.text,
                }}>
                  {trip.status}
                </span>
              </div>

              {/* Content */}
              <div className="my-trip-card__body">
                <h3 className="my-trip-card__name" onClick={() => navigate(`/trips/${trip.id}`)}>{trip.name}</h3>
                {trip.destination && (
                  <p className="my-trip-card__destination"><MapPin size={14} /> {trip.destination}</p>
                )}
                {trip.startDate && trip.endDate && (
                  <p className="my-trip-card__dates"><Calendar size={14} /> {formatDateRange(trip.startDate, trip.endDate)}</p>
                )}
                {trip.budget > 0 && (
                  <p className="my-trip-card__budget">{formatCurrency(trip.budget)} budget</p>
                )}

                {/* Progress */}
                <div className="my-trip-card__progress">
                  <div className="my-trip-card__progress-bar">
                    <div className="my-trip-card__progress-fill" style={{
                      width: `${trip.progress}%`,
                      background: COVER_COLORS[i % COVER_COLORS.length],
                    }} />
                  </div>
                  <span>{trip.progress}%</span>
                </div>

                {/* Actions */}
                <div className="my-trip-card__actions">
                  <button className="my-trip-card__action" title="View" onClick={() => navigate(`/trips/${trip.id}`)}>
                    <Eye size={16} />
                  </button>
                  <button className="my-trip-card__action" title="Edit" onClick={() => navigate(`/trips/${trip.id}/edit`)}>
                    <Edit3 size={16} />
                  </button>
                  <button className="my-trip-card__action my-trip-card__action--danger" title="Delete" onClick={() => setDeleteId(trip.id)}>
                    <Trash2 size={16} />
                  </button>
                  <div className="my-trip-card__menu-wrapper">
                    <button className="my-trip-card__action" onClick={() => setOpenMenu(openMenu === trip.id ? null : trip.id)}>
                      <MoreVertical size={16} />
                    </button>
                    {openMenu === trip.id && (
                      <div className="my-trip-card__menu">
                        {['planning', 'upcoming', 'ongoing', 'completed', 'cancelled']
                          .filter((s) => s !== trip.status)
                          .map((s) => (
                            <button key={s} onClick={() => handleStatusChange(trip.id, s)}>
                              Mark as {s}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="delete-modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <span className="delete-modal__emoji">🗑️</span>
            <h3>Delete this trip?</h3>
            <p>This action cannot be undone. All trip data will be permanently removed.</p>
            <div className="delete-modal__actions">
              <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
              <Button variant="primary" onClick={() => handleDelete(deleteId)} style={{ background: '#FF6B6B' }}>
                Delete Trip
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
