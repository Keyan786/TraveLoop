import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, IndianRupee, Clock, Star, Filter, Globe, Utensils, Camera, Mountain, ShoppingBag, Gamepad2, Hotel, Bus, ChevronDown, Plus, X, Check, Heart } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import Sidebar from '../components/dashboard/Sidebar';
import Button from '../components/common/Button';
import './DiscoverPage.css';

const API = 'http://localhost:5000/api';
const REGIONS = ['All', 'Europe', 'Asia', 'North America', 'Africa', 'Middle East', 'Oceania', 'Europe/Asia'];
const CATEGORIES = [
  { key: 'all', label: 'All', icon: Globe },
  { key: 'sightseeing', label: 'Sightseeing', icon: Camera },
  { key: 'food', label: 'Food', icon: Utensils },
  { key: 'adventure', label: 'Adventure', icon: Mountain },
  { key: 'entertainment', label: 'Entertainment', icon: Gamepad2 },
  { key: 'shopping', label: 'Shopping', icon: ShoppingBag },
  { key: 'transport', label: 'Transport', icon: Bus },
  { key: 'accommodation', label: 'Stay', icon: Hotel },
];
const CAT_COLORS = { sightseeing:'#FFA502', food:'#66BB6A', adventure:'#26A69A', entertainment:'#FF6B6B', shopping:'#FF8A65', transport:'#4FC3F7', accommodation:'#AB47BC', general:'#78909C' };

export default function DiscoverPage() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tab, setTab] = useState('cities');
  const [cities, setCities] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [citySearch, setCitySearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('All');
  const [actSearch, setActSearch] = useState('');
  const [actCategory, setActCategory] = useState('all');
  const [costMax, setCostMax] = useState('');
  const [durMax, setDurMax] = useState('');
  const [selectedCity, setSelectedCity] = useState(null);
  const [cityActivities, setCityActivities] = useState([]);
  const [trips, setTrips] = useState([]);
  const [addModal, setAddModal] = useState(null); // { type:'city'|'activity', item }
  const [selectedTrip, setSelectedTrip] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [tripDays, setTripDays] = useState([]);
  const [addSuccess, setAddSuccess] = useState('');
  const token = localStorage.getItem('traveloop_token');
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  useEffect(() => { fetchCities(); fetchActivities(); fetchTrips(); }, []);

  const fetchCities = async (search, region) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (region && region !== 'All') params.set('region', region);
    try {
      const r = await fetch(`${API}/discover/cities?${params}`, { headers });
      if (r.ok) { const d = await r.json(); setCities(d.cities); }
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const fetchActivities = async (search, category, maxCost, maxDur) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'all') params.set('category', category);
    if (maxCost) params.set('cost_max', maxCost);
    if (maxDur) params.set('duration_max', maxDur);
    try {
      const r = await fetch(`${API}/discover/activities?${params}`, { headers });
      if (r.ok) { const d = await r.json(); setActivities(d.activities); }
    } catch (e) { console.error(e); }
  };

  const fetchTrips = async () => {
    try {
      const r = await fetch(`${API}/trips`, { headers });
      if (r.ok) { const d = await r.json(); setTrips(d.trips); }
    } catch (e) { console.error(e); }
  };

  const fetchCityDetail = async (city) => {
    setSelectedCity(city);
    try {
      const r = await fetch(`${API}/discover/cities/${city.id}`, { headers });
      if (r.ok) { const d = await r.json(); setCityActivities(d.activities); }
    } catch (e) { console.error(e); }
  };

  const fetchTripDays = async (tripId) => {
    try {
      const r = await fetch(`${API}/trips/${tripId}/itinerary`, { headers });
      if (r.ok) { const d = await r.json(); setTripDays(d.itinerary); }
    } catch (e) { console.error(e); }
  };

  const handleCitySearch = (e) => { e.preventDefault(); fetchCities(citySearch, regionFilter); };
  const handleRegion = (r) => { setRegionFilter(r); fetchCities(citySearch, r); };
  const handleActSearch = (e) => { e.preventDefault(); fetchActivities(actSearch, actCategory, costMax, durMax); };
  const handleCategory = (c) => { setActCategory(c); fetchActivities(actSearch, c, costMax, durMax); };

  const openAddModal = (type, item) => { setAddModal({ type, item }); setSelectedTrip(''); setSelectedDay(''); setTripDays([]); };

  const handleAddToTrip = async () => {
    if (!selectedTrip) return;
    try {
      if (addModal.type === 'city') {
        const r = await fetch(`${API}/discover/add-city-to-trip`, { method: 'POST', headers, body: JSON.stringify({ cityId: addModal.item.id, tripId: selectedTrip }) });
        if (r.ok) { setAddSuccess(`${addModal.item.name} added as a new day!`); setTimeout(() => { setAddSuccess(''); setAddModal(null); }, 1500); }
      } else {
        if (!selectedDay) return;
        const r = await fetch(`${API}/discover/add-activity-to-trip`, { method: 'POST', headers, body: JSON.stringify({ activityId: addModal.item.id, tripId: selectedTrip, dayId: selectedDay }) });
        if (r.ok) { setAddSuccess(`${addModal.item.title} added!`); setTimeout(() => { setAddSuccess(''); setAddModal(null); }, 1500); }
      }
    } catch (e) { console.error(e); }
  };

  const saveFavorite = async (cityId) => {
    try {
      await fetch(`${API}/profile/saved`, { method:'POST', headers, body: JSON.stringify({ cityId }) });
    } catch (e) { console.error(e); }
  };

  return (
    <div className="discover-layout">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} />
      <div className="discover-page">
        {/* Header */}
        <header className="disc-header">
          <div><h1>Discover 🌍</h1><p>Find destinations and activities for your next adventure</p></div>
        </header>

        {/* Tabs */}
        <div className="disc-tabs">
          <button className={tab === 'cities' ? 'active' : ''} onClick={() => setTab('cities')}>🏙️ Cities</button>
          <button className={tab === 'activities' ? 'active' : ''} onClick={() => setTab('activities')}>🎯 Activities</button>
        </div>

        {/* ========== CITIES TAB ========== */}
        {tab === 'cities' && !selectedCity && (
          <>
            <form className="disc-search" onSubmit={handleCitySearch}>
              <Search size={18} />
              <input value={citySearch} onChange={(e) => setCitySearch(e.target.value)} placeholder="Search cities or countries..." />
            </form>
            <div className="disc-filters">
              {REGIONS.map(r => (
                <button key={r} className={`disc-pill ${regionFilter === r ? 'disc-pill--active' : ''}`} onClick={() => handleRegion(r)}>{r}</button>
              ))}
            </div>
            <div className="disc-city-grid">
              {cities.map((c, i) => (
                <div key={c.id} className="disc-city-card animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="disc-city-card__img" onClick={() => fetchCityDetail(c)}>
                    {c.imageUrl ? <img src={c.imageUrl} alt={c.name} loading="lazy" /> : <div className="disc-city-card__placeholder">🌍</div>}
                    <div className="disc-city-card__pop">{c.popularity}% popular</div>
                  </div>
                  <div className="disc-city-card__body">
                    <h3 onClick={() => fetchCityDetail(c)}>{c.name}, {c.country}</h3>
                    <p className="disc-city-card__region">{c.region}</p>
                    <div className="disc-city-card__meta">
                      <span><IndianRupee size={12} /> ~{formatCurrency(c.avgDailyCost)}/day</span>
                      <span><Camera size={12} /> {c.activityCount} activities</span>
                    </div>
                    <div className="disc-city-card__tags">
                      {c.tags.slice(0, 3).map(t => <span key={t} className="disc-tag">{t}</span>)}
                    </div>
                    <div className="disc-city-card__actions">
                      <button className="disc-view-btn" onClick={() => fetchCityDetail(c)}>Explore →</button>
                      <button className="disc-add-btn" onClick={() => openAddModal('city', c)}><Plus size={14} /> Add to Trip</button>
                      <button className="disc-view-btn" onClick={() => saveFavorite(c.id)} title="Save"><Heart size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ========== CITY DETAIL ========== */}
        {tab === 'cities' && selectedCity && (
          <div className="disc-city-detail">
            <button className="disc-back" onClick={() => { setSelectedCity(null); setCityActivities([]); }}>← Back to Cities</button>
            <div className="disc-city-hero">
              {selectedCity.imageUrl && <img src={selectedCity.imageUrl} alt={selectedCity.name} />}
              <div className="disc-city-hero__overlay">
                <h2>{selectedCity.name}, {selectedCity.country}</h2>
                <p>{selectedCity.description}</p>
              </div>
            </div>
            <div className="disc-city-info-row">
              <div className="disc-info-chip"><IndianRupee size={14} /> ~{formatCurrency(selectedCity.avgDailyCost)}/day</div>
              <div className="disc-info-chip"><Globe size={14} /> {selectedCity.language}</div>
              <div className="disc-info-chip"><Star size={14} /> {selectedCity.bestSeason}</div>
              <div className="disc-info-chip">{selectedCity.currency}</div>
            </div>
            <Button variant="outline" size="sm" onClick={() => openAddModal('city', selectedCity)} icon={<Plus size={14} />}>Add City to Trip</Button>
            <h3 className="disc-section-title">Activities in {selectedCity.name}</h3>
            <div className="disc-act-list">
              {cityActivities.map(a => {
                const color = CAT_COLORS[a.category] || CAT_COLORS.general;
                return (
                  <div key={a.id} className="disc-act-card" style={{ borderLeftColor: color }}>
                    <div className="disc-act-card__top">
                      <h4>{a.title}</h4>
                      <span className="disc-act-badge" style={{ background: color + '18', color }}>{a.category}</span>
                    </div>
                    <p>{a.description}</p>
                    <div className="disc-act-meta">
                      {a.cost > 0 && <span><IndianRupee size={12} /> {formatCurrency(a.cost)}</span>}
                      {a.cost === 0 && <span style={{ color: '#66BB6A' }}>Free!</span>}
                      <span><Clock size={12} /> {a.durationMin} min</span>
                      <span><Star size={12} /> {a.rating}</span>
                      {a.location && <span><MapPin size={12} /> {a.location}</span>}
                    </div>
                    <button className="disc-add-btn" onClick={() => openAddModal('activity', a)}><Plus size={14} /> Add to Trip</button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========== ACTIVITIES TAB ========== */}
        {tab === 'activities' && (
          <>
            <form className="disc-search" onSubmit={handleActSearch}>
              <Search size={18} />
              <input value={actSearch} onChange={(e) => setActSearch(e.target.value)} placeholder="Search activities..." />
            </form>
            <div className="disc-filters">
              {CATEGORIES.map(({ key, label, icon: Icon }) => (
                <button key={key} className={`disc-pill ${actCategory === key ? 'disc-pill--active' : ''}`} onClick={() => handleCategory(key)}>
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>
            <div className="disc-filter-row">
              <div className="disc-filter-input">
                <IndianRupee size={14} />
                <input type="number" placeholder="Max cost" value={costMax} onChange={(e) => { setCostMax(e.target.value); fetchActivities(actSearch, actCategory, e.target.value, durMax); }} />
              </div>
              <div className="disc-filter-input">
                <Clock size={14} />
                <input type="number" placeholder="Max mins" value={durMax} onChange={(e) => { setDurMax(e.target.value); fetchActivities(actSearch, actCategory, costMax, e.target.value); }} />
              </div>
            </div>
            <div className="disc-act-grid">
              {activities.map((a, i) => {
                const color = CAT_COLORS[a.category] || CAT_COLORS.general;
                return (
                  <div key={a.id} className="disc-act-card animate-fade-in-up" style={{ animationDelay: `${i * 0.04}s`, borderLeftColor: color }}>
                    <div className="disc-act-card__top">
                      <h4>{a.title}</h4>
                      <span className="disc-act-badge" style={{ background: color + '18', color }}>{a.category}</span>
                    </div>
                    <p className="disc-act-card__city"><MapPin size={12} /> {a.cityName}, {a.cityCountry}</p>
                    <p>{a.description}</p>
                    <div className="disc-act-meta">
                      {a.cost > 0 ? <span><IndianRupee size={12} /> {formatCurrency(a.cost)}</span> : <span style={{ color: '#66BB6A' }}>Free!</span>}
                      <span><Clock size={12} /> {a.durationMin} min</span>
                      <span><Star size={12} /> {a.rating}</span>
                    </div>
                    <button className="disc-add-btn" onClick={() => openAddModal('activity', a)}><Plus size={14} /> Add to Trip</button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ========== ADD TO TRIP MODAL ========== */}
        {addModal && (
          <div className="disc-modal-overlay" onClick={() => setAddModal(null)}>
            <div className="disc-modal" onClick={e => e.stopPropagation()}>
              {addSuccess ? (
                <div className="disc-modal__success"><Check size={32} /><p>{addSuccess}</p></div>
              ) : (
                <>
                  <div className="disc-modal__header">
                    <h3>Add to Trip</h3>
                    <button onClick={() => setAddModal(null)}><X size={18} /></button>
                  </div>
                  <p className="disc-modal__item">
                    {addModal.type === 'city' ? `🏙️ ${addModal.item.name}, ${addModal.item.country}` : `🎯 ${addModal.item.title}`}
                  </p>
                  <label className="disc-modal__label">Select Trip</label>
                  <select value={selectedTrip} onChange={(e) => { setSelectedTrip(e.target.value); if (addModal.type === 'activity') fetchTripDays(e.target.value); }} className="disc-modal__select">
                    <option value="">— Choose a trip —</option>
                    {trips.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  {addModal.type === 'activity' && selectedTrip && (
                    <>
                      <label className="disc-modal__label">Select Day</label>
                      <select value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)} className="disc-modal__select">
                        <option value="">— Choose a day —</option>
                        {tripDays.map(d => <option key={d.id} value={d.id}>Day {d.dayNumber}: {d.city || 'Unassigned'}</option>)}
                      </select>
                    </>
                  )}
                  <div className="disc-modal__actions">
                    <Button variant="secondary" size="sm" onClick={() => setAddModal(null)}>Cancel</Button>
                    <Button variant="primary" size="sm" onClick={handleAddToTrip} disabled={!selectedTrip || (addModal.type === 'activity' && !selectedDay)}>
                      Add {addModal.type === 'city' ? 'City' : 'Activity'}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
