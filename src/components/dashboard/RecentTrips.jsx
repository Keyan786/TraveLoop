import { useNavigate } from 'react-router-dom';
import { formatDateRange } from '../../utils/formatters';
import Button from '../common/Button';
import './RecentTrips.css';

const COLORS = ['#FF6B6B', '#4FC3F7', '#FFA502', '#66BB6A', '#AB47BC'];

export default function RecentTrips({ trips = [], loading }) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <section className="recent-trips">
        <h2 className="section-title">Your Trips</h2>
        <div className="recent-trips__loading">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      </section>
    );
  }

  if (trips.length === 0) {
    return (
      <section className="recent-trips">
        <h2 className="section-title">Your Trips</h2>
        <div className="recent-trips__empty">
          <span className="recent-trips__empty-emoji">🗺️</span>
          <p>No trips yet — let's plan one!</p>
          <Button variant="outline" size="sm" onClick={() => navigate('/trips/new')} style={{ marginTop: '12px' }}>
            + Plan a Trip
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="recent-trips">
      <div className="section-header">
        <h2 className="section-title">Your Trips</h2>
        <a href="#" className="section-link" onClick={(e) => { e.preventDefault(); navigate('/trips'); }}>View All →</a>
      </div>
      <div className="recent-trips__grid">
        {trips.map((trip, index) => (
          <div
            key={trip.id}
            className="trip-card animate-fade-in-up"
            style={{ animationDelay: `${index * 0.1 + 0.2}s` }}
            onClick={() => navigate(`/trips/${trip.id}`)}
          >
            <div className="trip-card__image-wrapper">
              {trip.coverImage ? (
                <img
                  src={`http://localhost:5000${trip.coverImage}`}
                  alt={trip.name}
                  className="trip-card__image"
                  loading="lazy"
                />
              ) : (
                <div className="trip-card__image-placeholder" style={{ background: COLORS[index % COLORS.length] + '20' }}>
                  <span>🌍</span>
                </div>
              )}
            </div>
            <div className="trip-card__content">
              <h3 className="trip-card__city">{trip.name}</h3>
              {trip.destination && <p className="trip-card__landmark">{trip.destination}</p>}
              {trip.startDate && trip.endDate && (
                <p className="trip-card__dates">
                  {formatDateRange(trip.startDate, trip.endDate)}
                </p>
              )}
              <div className="trip-card__progress">
                <div className="trip-card__progress-bar">
                  <div
                    className="trip-card__progress-fill"
                    style={{
                      width: `${trip.progress || 0}%`,
                      background: COLORS[index % COLORS.length],
                    }}
                  />
                </div>
                <span className="trip-card__progress-text">{trip.progress || 0}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
