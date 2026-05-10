import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Clock, IndianRupee, Copy, Eye, Share2, Check } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';
import Button from '../components/common/Button';
import Logo from '../components/common/Logo';
import './SharedTripPage.css';

const API = 'http://localhost:5000/api';
const CAT_COLORS = { transport:'#4FC3F7',food:'#66BB6A',accommodation:'#AB47BC',sightseeing:'#FFA502',shopping:'#FF8A65',entertainment:'#FF6B6B',adventure:'#26A69A',general:'#78909C' };
const CAT_EMOJI = { transport:'🚌',food:'🍽️',accommodation:'🏨',sightseeing:'📸',shopping:'🛍️',entertainment:'🎭',adventure:'⛰️',general:'📦' };

export default function SharedTripPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyingTrip, setCopyingTrip] = useState(false);
  const authToken = localStorage.getItem('traveloop_token');

  useEffect(() => { fetchShared(); }, [token]);

  const fetchShared = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/share/${token}`);
      if (r.ok) setData(await r.json());
      else setError('This shared trip is no longer available.');
    } catch { setError('Failed to load shared trip.'); }
    setLoading(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const copyTrip = async () => {
    if (!authToken) { navigate('/login'); return; }
    setCopyingTrip(true);
    try {
      const r = await fetch(`${API}/share/${token}/copy`, { method:'POST', headers: { Authorization:`Bearer ${authToken}`, 'Content-Type':'application/json' } });
      if (r.ok) { const d = await r.json(); navigate(`/trips/${d.tripId}`); }
    } catch { alert('Failed to copy trip'); }
    setCopyingTrip(false);
  };

  if (loading) return <div className="shared-page"><div className="shared-loading">Loading shared trip...</div></div>;
  if (error) return <div className="shared-page"><div className="shared-error"><h2>😢 Oops!</h2><p>{error}</p><Button variant="primary" size="sm" onClick={() => navigate('/login')}>Go to Traveloop</Button></div></div>;

  const { trip, itinerary, allowCopy, viewCount } = data;
  const totalCost = itinerary.reduce((s,d) => s + d.activities.reduce((a,act) => a + act.cost, 0), 0);
  const totalActs = itinerary.reduce((s,d) => s + d.activities.length, 0);

  return (
    <div className="shared-page">
      <header className="shared-header">
        <Logo size="sm" />
        <div className="shared-header__meta">
          <span><Eye size={14} /> {viewCount} views</span>
          <button className="shared-copy-link" onClick={copyLink}>{copied ? <><Check size={14} /> Copied!</> : <><Share2 size={14} /> Share</>}</button>
        </div>
      </header>

      <div className="shared-hero">
        <h1>{trip.name}</h1>
        <p className="shared-hero__owner">by {trip.ownerName}</p>
        <p className="shared-hero__dest"><MapPin size={14} /> {trip.destination}</p>
        {trip.description && <p className="shared-hero__desc">{trip.description}</p>}
        <div className="shared-hero__stats">
          {trip.startDate && <span><Calendar size={14} /> {formatDate(trip.startDate)} — {formatDate(trip.endDate)}</span>}
          <span>📅 {itinerary.length} days</span>
          <span>🎯 {totalActs} activities</span>
          <span><IndianRupee size={14} /> ~{formatCurrency(totalCost)} est.</span>
        </div>
        {allowCopy && <Button variant="primary" size="sm" icon={<Copy size={14} />} onClick={copyTrip} disabled={copyingTrip}>{copyingTrip ? 'Copying...' : 'Copy this Trip'}</Button>}
      </div>

      <div className="shared-timeline">
        {itinerary.map(day => (
          <div key={day.dayNumber} className="shared-day">
            <div className="shared-day__head">
              <span className="shared-day__num">Day {day.dayNumber}</span>
              <h3>{day.city || 'TBD'}</h3>
              {day.date && <span className="shared-day__date">{formatDate(day.date)}</span>}
            </div>
            {day.notes && <p className="shared-day__notes">📝 {day.notes}</p>}
            <div className="shared-acts">
              {day.activities.map((a, i) => {
                const color = CAT_COLORS[a.category] || CAT_COLORS.general;
                return (
                  <div key={i} className="shared-act" style={{ borderLeftColor: color }}>
                    <span className="shared-act__emoji">{CAT_EMOJI[a.category] || '📦'}</span>
                    <div className="shared-act__info">
                      <h4>{a.title}</h4>
                      <div className="shared-act__meta">
                        {a.startTime && <span><Clock size={12} /> {a.startTime.slice(0,5)}</span>}
                        {a.cost > 0 && <span><IndianRupee size={12} /> {formatCurrency(a.cost)}</span>}
                        {a.location && <span><MapPin size={12} /> {a.location}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
              {day.activities.length === 0 && <p className="shared-act-empty">No activities planned yet</p>}
            </div>
          </div>
        ))}
      </div>

      <footer className="shared-footer">
        <p>Planned with ❤️ on <strong>Traveloop</strong></p>
        <Button variant="outline" size="sm" onClick={() => navigate('/login')}>Create your own trip →</Button>
      </footer>
    </div>
  );
}
