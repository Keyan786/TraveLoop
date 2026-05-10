import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin, IndianRupee, X, Plus } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import Sidebar from '../components/dashboard/Sidebar';
import Button from '../components/common/Button';
import './FavoritesPage.css';

const API = 'http://localhost:5000/api';

export default function FavoritesPage() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('traveloop_token');
  const headers = { Authorization:`Bearer ${token}`, 'Content-Type':'application/json' };

  useEffect(() => { fetchSaved(); }, []);

  const fetchSaved = async () => {
    setLoading(true);
    try { const r = await fetch(`${API}/profile/saved`, { headers }); if (r.ok) setSaved((await r.json()).saved); } catch (e) { console.error(e); }
    setLoading(false);
  };

  const removeSaved = async (id) => {
    try { await fetch(`${API}/profile/saved/${id}`, { method:'DELETE', headers }); fetchSaved(); } catch (e) { console.error(e); }
  };

  return (
    <div className="fav-layout">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} />
      <div className="fav-page">
        <header className="fav-header">
          <h1>❤️ Favorites</h1>
          <p>Destinations you've saved for future trips</p>
        </header>

        {loading && <p className="fav-loading">Loading...</p>}

        {!loading && saved.length === 0 && (
          <div className="fav-empty">
            <Heart size={56} />
            <h2>No saved destinations yet</h2>
            <p>Browse the Discover page and tap ❤️ on any city to save it here!</p>
            <Button variant="primary" size="sm" onClick={() => navigate('/discover')}>Explore Destinations</Button>
          </div>
        )}

        <div className="fav-grid">
          {saved.map((s, i) => (
            <div key={s.id} className="fav-card animate-fade-in-up" style={{ animationDelay:`${i*0.05}s` }}>
              <div className="fav-card__img">
                {s.city.imageUrl ? <img src={s.city.imageUrl} alt={s.city.name} loading="lazy" /> : <div className="fav-card__placeholder">🌍</div>}
                <button className="fav-card__remove" onClick={() => removeSaved(s.id)}><X size={14} /></button>
                <div className="fav-card__pop">{s.city.popularity}% popular</div>
              </div>
              <div className="fav-card__body">
                <h3>{s.city.name}, {s.city.country}</h3>
                <p className="fav-card__region">{s.city.region}</p>
                <div className="fav-card__meta">
                  <span><IndianRupee size={12} /> ~{formatCurrency(s.city.avgDailyCost)}/day</span>
                </div>
                <div className="fav-card__tags">
                  {(s.city.tags||[]).slice(0,3).map(t => <span key={t} className="fav-tag">{t}</span>)}
                </div>
                <div className="fav-card__actions">
                  <button className="fav-explore-btn" onClick={() => navigate('/discover')}>Explore →</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
