import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, IndianRupee, Edit3, Trash2, Clock, CheckCircle, List, Package, Share2, NotebookPen } from 'lucide-react';
import { formatDateRange, formatCurrency } from '../utils/formatters';
import Button from '../components/common/Button';
import Logo from '../components/common/Logo';
import './TripDetailPage.css';

const API_URL = 'http://localhost:5000/api';

const STATUS_COLORS = {
  planning: { bg: '#FFF0E6', text: '#FFA502', label: '📝 Planning' },
  upcoming: { bg: '#E8F4FD', text: '#4FC3F7', label: '🗓️ Upcoming' },
  ongoing: { bg: '#E6F9ED', text: '#66BB6A', label: '✈️ Ongoing' },
  completed: { bg: '#F0EEFF', text: '#AB47BC', label: '✅ Completed' },
  cancelled: { bg: '#FFE0E0', text: '#FF6B6B', label: '❌ Cancelled' },
};

export default function TripDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [shareLoading, setShareLoading] = useState(false);

  useEffect(() => { fetchTrip(); }, [id]);

  const fetchTrip = async () => {
    try {
      const token = localStorage.getItem('traveloop_token');
      const res = await fetch(`${API_URL}/trips/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTrip(data.trip);
      } else {
        navigate('/trips');
      }
    } catch (err) {
      console.error('Failed to fetch trip:', err);
      navigate('/trips');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('traveloop_token');
      await fetch(`${API_URL}/trips/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate('/trips');
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const token = localStorage.getItem('traveloop_token');
      const res = await fetch(`${API_URL}/trips/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setTrip(data.trip);
      }
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="trip-detail-page">
        <div className="trip-detail-skeleton">
          <div className="skeleton-block skeleton-block--cover" />
          <div className="skeleton-block skeleton-block--title" />
          <div className="skeleton-block skeleton-block--text" />
        </div>
      </div>
    );
  }

  if (!trip) return null;

  const statusInfo = STATUS_COLORS[trip.status] || STATUS_COLORS.planning;
  const daysUntil = trip.startDate ? Math.ceil((new Date(trip.startDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
  const duration = trip.startDate && trip.endDate
    ? Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="trip-detail-page">
      {/* Back nav */}
      <div className="trip-detail-nav">
        <Link to="/trips" className="trip-detail-nav__back">
          <ArrowLeft size={20} />
          <span>My Trips</span>
        </Link>
        <Logo size="sm" />
      </div>

      {/* Cover */}
      <div className="trip-detail-cover animate-fade-in-up">
        {trip.coverImage ? (
          <img src={`http://localhost:5000${trip.coverImage}`} alt={trip.name} />
        ) : (
          <div className="trip-detail-cover__placeholder">
            <span>🌍</span>
          </div>
        )}
        <div className="trip-detail-cover__overlay">
          <span className="trip-detail-cover__status" style={{ background: statusInfo.bg, color: statusInfo.text }}>
            {statusInfo.label}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="trip-detail-content animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="trip-detail-top">
          <div>
            <h1 className="trip-detail-title">{trip.name}</h1>
            {trip.destination && (
              <p className="trip-detail-destination"><MapPin size={16} /> {trip.destination}</p>
            )}
          </div>
          <div className="trip-detail-actions">
            <Button variant="primary" size="sm" icon={<List size={16} />} onClick={() => navigate(`/trips/${id}/itinerary`)}>
              Itinerary
            </Button>
            <Button variant="outline" size="sm" icon={<IndianRupee size={16} />} onClick={() => navigate(`/trips/${id}/budget`)}>
              Budget
            </Button>
            <Button variant="outline" size="sm" icon={<Package size={16} />} onClick={() => navigate(`/trips/${id}/packing`)}>
              Packing
            </Button>
            <Button variant="outline" size="sm" icon={<NotebookPen size={16} />} onClick={() => navigate(`/trips/${id}/notes`)}>
              Notes
            </Button>
            <Button variant="outline" size="sm" icon={<Share2 size={16} />} onClick={async () => {
              setShareLoading(true);
              try {
                const r = await fetch(`${API_URL}/share/create`, { method:'POST', headers:{ Authorization:`Bearer ${localStorage.getItem('traveloop_token')}`, 'Content-Type':'application/json' }, body:JSON.stringify({ tripId:id }) });
                if (r.ok) { const d = await r.json(); setShareLink(`${window.location.origin}/shared/${d.shareToken}`); }
              } catch(e) { console.error(e); }
              setShareLoading(false);
            }} disabled={shareLoading}>
              {shareLoading ? 'Sharing...' : 'Share'}
            </Button>
            <Button variant="secondary" size="sm" icon={<Edit3 size={16} />} onClick={() => navigate(`/trips/${id}/edit`)}>
              Edit
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Trash2 size={16} />}
              onClick={() => setShowDelete(true)}
              style={{ color: '#FF6B6B' }}
            >
              Delete
            </Button>
          </div>
        </div>

        {shareLink && (
          <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 16px', background:'#E6F9ED', borderRadius:'var(--radius-md)', marginBottom:'var(--space-md)', fontSize:'13px', fontWeight:600 }}>
            <Share2 size={14} />
            <span style={{ flex:1, wordBreak:'break-all' }}>{shareLink}</span>
            <button onClick={() => { navigator.clipboard.writeText(shareLink); }} style={{ padding:'4px 12px', borderRadius:'var(--radius-full)', background:'#66BB6A', color:'white', fontSize:12, fontWeight:700, cursor:'pointer', border:'none' }}>Copy</button>
            <button onClick={() => setShareLink('')} style={{ background:'none', cursor:'pointer', color:'#999', border:'none' }}>✕</button>
          </div>
        )}

        {/* Info grid */}
        <div className="trip-detail-grid">
          {trip.startDate && trip.endDate && (
            <div className="trip-info-card trip-info-card--blue">
              <Calendar size={22} />
              <div>
                <span className="trip-info-card__label">Dates</span>
                <span className="trip-info-card__value">{formatDateRange(trip.startDate, trip.endDate)}</span>
                {duration && <span className="trip-info-card__sub">{duration} days</span>}
              </div>
            </div>
          )}
          {trip.budget > 0 && (
            <div className="trip-info-card trip-info-card--green">
              <IndianRupee size={22} />
              <div>
                <span className="trip-info-card__label">Budget</span>
                <span className="trip-info-card__value">{formatCurrency(trip.budget)}</span>
                <span className="trip-info-card__sub">{formatCurrency(trip.spent)} spent</span>
              </div>
            </div>
          )}
          {daysUntil !== null && trip.status !== 'completed' && trip.status !== 'cancelled' && (
            <div className="trip-info-card trip-info-card--peach">
              <Clock size={22} />
              <div>
                <span className="trip-info-card__label">
                  {daysUntil > 0 ? 'Days Until Trip' : daysUntil === 0 ? 'Today!' : 'Days Ago'}
                </span>
                <span className="trip-info-card__value">{Math.abs(daysUntil)}</span>
              </div>
            </div>
          )}
          <div className="trip-info-card trip-info-card--purple">
            <CheckCircle size={22} />
            <div>
              <span className="trip-info-card__label">Progress</span>
              <span className="trip-info-card__value">{trip.progress}%</span>
              <div className="trip-info-card__bar">
                <div style={{ width: `${trip.progress}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        {trip.description && (
          <div className="trip-detail-section">
            <h3>About This Trip</h3>
            <p>{trip.description}</p>
          </div>
        )}

        {/* Status change */}
        <div className="trip-detail-section">
          <h3>Change Status</h3>
          <div className="trip-status-options">
            {Object.entries(STATUS_COLORS).map(([key, val]) => (
              <button
                key={key}
                className={`trip-status-btn ${trip.status === key ? 'trip-status-btn--active' : ''}`}
                style={{
                  background: trip.status === key ? val.text : val.bg,
                  color: trip.status === key ? 'white' : val.text,
                  borderColor: val.text,
                }}
                onClick={() => handleStatusChange(key)}
              >
                {val.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Delete Confirm Modal */}
      {showDelete && (
        <div className="delete-modal-overlay" onClick={() => setShowDelete(false)}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <span className="delete-modal__emoji">🗑️</span>
            <h3>Delete "{trip.name}"?</h3>
            <p>This action cannot be undone.</p>
            <div className="delete-modal__actions">
              <Button variant="secondary" onClick={() => setShowDelete(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleDelete} style={{ background: '#FF6B6B' }}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
