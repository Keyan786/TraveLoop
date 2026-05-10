import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Plus, Trash2, Edit3, GripVertical, MapPin, Clock, IndianRupee,
  Utensils, Camera, Hotel, ShoppingBag, Gamepad2, Mountain, Bus, LayoutGrid,
  Calendar, List, ChevronDown, ChevronUp, X, Check, Save
} from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';
import Button from '../components/common/Button';
import Logo from '../components/common/Logo';
import './ItineraryPage.css';

const API_URL = 'http://localhost:5000/api';

const CATEGORY_META = {
  transport:      { icon: Bus,        color: '#4FC3F7', label: 'Transport' },
  food:           { icon: Utensils,   color: '#66BB6A', label: 'Food' },
  sightseeing:    { icon: Camera,     color: '#FFA502', label: 'Sightseeing' },
  accommodation:  { icon: Hotel,      color: '#AB47BC', label: 'Stay' },
  shopping:       { icon: ShoppingBag,color: '#FF8A65', label: 'Shopping' },
  entertainment:  { icon: Gamepad2,   color: '#FF6B6B', label: 'Entertainment' },
  adventure:      { icon: Mountain,   color: '#26A69A', label: 'Adventure' },
  general:        { icon: MapPin,     color: '#78909C', label: 'General' },
};

export default function ItineraryPage() {
  const { id: tripId } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('timeline'); // timeline | calendar
  const [expandedDays, setExpandedDays] = useState({});
  const [addingDay, setAddingDay] = useState(false);
  const [newDay, setNewDay] = useState({ city: '', date: '', notes: '' });
  const [addingActivityFor, setAddingActivityFor] = useState(null);
  const [newActivity, setNewActivity] = useState({ title: '', startTime: '', endTime: '', cost: '', category: 'general', location: '', description: '' });
  const [editingActivity, setEditingActivity] = useState(null);
  const [editData, setEditData] = useState({});
  const [dragItem, setDragItem] = useState(null);
  const [dragOverItem, setDragOverItem] = useState(null);
  const token = localStorage.getItem('traveloop_token');
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  useEffect(() => {
    fetchTrip();
    fetchItinerary();
  }, [tripId]);

  useEffect(() => {
    // Auto-expand all days on first load
    if (itinerary.length > 0 && Object.keys(expandedDays).length === 0) {
      const expanded = {};
      itinerary.forEach((d) => { expanded[d.id] = true; });
      setExpandedDays(expanded);
    }
  }, [itinerary]);

  const fetchTrip = async () => {
    try {
      const res = await fetch(`${API_URL}/trips/${tripId}`, { headers });
      if (res.ok) { const d = await res.json(); setTrip(d.trip); }
      else navigate('/trips');
    } catch { navigate('/trips'); }
  };

  const fetchItinerary = async () => {
    try {
      const res = await fetch(`${API_URL}/trips/${tripId}/itinerary`, { headers });
      if (res.ok) { const d = await res.json(); setItinerary(d.itinerary); }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  // ========== DAY ACTIONS ==========
  const addDay = async () => {
    try {
      const res = await fetch(`${API_URL}/trips/${tripId}/itinerary/days`, {
        method: 'POST', headers, body: JSON.stringify(newDay),
      });
      if (res.ok) {
        const d = await res.json();
        setItinerary([...itinerary, d.day]);
        setExpandedDays({ ...expandedDays, [d.day.id]: true });
        setNewDay({ city: '', date: '', notes: '' });
        setAddingDay(false);
      }
    } catch (err) { console.error(err); }
  };

  const deleteDay = async (dayId) => {
    try {
      await fetch(`${API_URL}/trips/${tripId}/itinerary/days/${dayId}`, { method: 'DELETE', headers });
      setItinerary(itinerary.filter((d) => d.id !== dayId));
    } catch (err) { console.error(err); }
  };

  // ========== ACTIVITY ACTIONS ==========
  const addActivity = async (dayId) => {
    if (!newActivity.title.trim()) return;
    try {
      const res = await fetch(`${API_URL}/trips/${tripId}/itinerary/days/${dayId}/activities`, {
        method: 'POST', headers, body: JSON.stringify(newActivity),
      });
      if (res.ok) {
        const d = await res.json();
        setItinerary(itinerary.map((day) =>
          day.id === dayId ? { ...day, activities: [...day.activities, d.activity] } : day
        ));
        setNewActivity({ title: '', startTime: '', endTime: '', cost: '', category: 'general', location: '', description: '' });
        setAddingActivityFor(null);
      }
    } catch (err) { console.error(err); }
  };

  const updateActivity = async (activityId) => {
    try {
      const res = await fetch(`${API_URL}/trips/${tripId}/itinerary/activities/${activityId}`, {
        method: 'PUT', headers, body: JSON.stringify(editData),
      });
      if (res.ok) {
        const d = await res.json();
        setItinerary(itinerary.map((day) => ({
          ...day,
          activities: day.activities.map((a) => a.id === activityId ? d.activity : a),
        })));
        setEditingActivity(null);
      }
    } catch (err) { console.error(err); }
  };

  const deleteActivity = async (dayId, activityId) => {
    try {
      await fetch(`${API_URL}/trips/${tripId}/itinerary/activities/${activityId}`, { method: 'DELETE', headers });
      setItinerary(itinerary.map((day) =>
        day.id === dayId ? { ...day, activities: day.activities.filter((a) => a.id !== activityId) } : day
      ));
    } catch (err) { console.error(err); }
  };

  // ========== DRAG & DROP (DAYS) ==========
  const handleDayDragStart = (idx) => setDragItem(idx);
  const handleDayDragOver = (e, idx) => { e.preventDefault(); setDragOverItem(idx); };
  const handleDayDrop = async () => {
    if (dragItem === null || dragOverItem === null || dragItem === dragOverItem) {
      setDragItem(null); setDragOverItem(null); return;
    }
    const items = [...itinerary];
    const [moved] = items.splice(dragItem, 1);
    items.splice(dragOverItem, 0, moved);
    const reNumbered = items.map((d, i) => ({ ...d, dayNumber: i + 1, sortOrder: i }));
    setItinerary(reNumbered);
    setDragItem(null); setDragOverItem(null);

    try {
      await fetch(`${API_URL}/trips/${tripId}/itinerary/reorder-days`, {
        method: 'PUT', headers, body: JSON.stringify({ dayIds: reNumbered.map((d) => d.id) }),
      });
    } catch (err) { console.error(err); }
  };

  const toggleDay = (id) => setExpandedDays({ ...expandedDays, [id]: !expandedDays[id] });

  const totalCost = itinerary.reduce((sum, day) =>
    sum + day.activities.reduce((s, a) => s + (a.cost || 0), 0), 0
  );

  const totalActivities = itinerary.reduce((s, d) => s + d.activities.length, 0);

  if (loading) {
    return (
      <div className="itin-page">
        <div className="itin-skeleton"><div className="skeleton-block" style={{ height: 60 }} /><div className="skeleton-block" style={{ height: 200 }} /><div className="skeleton-block" style={{ height: 200 }} /></div>
      </div>
    );
  }

  return (
    <div className="itin-page">
      {/* Header */}
      <header className="itin-header">
        <div className="itin-header__left">
          <Link to={`/trips/${tripId}`} className="itin-back"><ArrowLeft size={20} /><span>Trip</span></Link>
          <div>
            <h1>{trip?.name || 'Itinerary'}</h1>
            <p className="itin-header__sub">{itinerary.length} days · {totalActivities} activities · {formatCurrency(totalCost)} est.</p>
          </div>
        </div>
        <div className="itin-header__right">
          <div className="itin-view-toggle">
            <button className={view === 'timeline' ? 'active' : ''} onClick={() => setView('timeline')}><List size={16} /> Timeline</button>
            <button className={view === 'calendar' ? 'active' : ''} onClick={() => setView('calendar')}><Calendar size={16} /> Calendar</button>
          </div>
        </div>
      </header>

      {/* Content */}
      {view === 'timeline' ? (
        <div className="itin-timeline">
          {itinerary.map((day, dayIdx) => {
            const cat = CATEGORY_META;
            const dayCost = day.activities.reduce((s, a) => s + (a.cost || 0), 0);
            const isExpanded = expandedDays[day.id];

            return (
              <div
                key={day.id}
                className={`itin-day ${dragOverItem === dayIdx ? 'itin-day--drag-over' : ''}`}
                draggable
                onDragStart={() => handleDayDragStart(dayIdx)}
                onDragOver={(e) => handleDayDragOver(e, dayIdx)}
                onDrop={handleDayDrop}
                onDragEnd={() => { setDragItem(null); setDragOverItem(null); }}
              >
                {/* Day Header */}
                <div className="itin-day__header" onClick={() => toggleDay(day.id)}>
                  <div className="itin-day__grip"><GripVertical size={16} /></div>
                  <div className="itin-day__badge">Day {day.dayNumber}</div>
                  <div className="itin-day__info">
                    {day.city && <span className="itin-day__city"><MapPin size={14} /> {day.city}</span>}
                    {day.date && <span className="itin-day__date">{formatDate(day.date)}</span>}
                  </div>
                  <div className="itin-day__meta">
                    <span>{day.activities.length} activities</span>
                    {dayCost > 0 && <span>· {formatCurrency(dayCost)}</span>}
                  </div>
                  <div className="itin-day__actions">
                    <button onClick={(e) => { e.stopPropagation(); deleteDay(day.id); }} title="Delete day"><Trash2 size={14} /></button>
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </div>

                {/* Day Content */}
                {isExpanded && (
                  <div className="itin-day__body">
                    {day.notes && <p className="itin-day__notes">{day.notes}</p>}

                    {/* Activities */}
                    {day.activities.map((act, actIdx) => {
                      const meta = cat[act.category] || cat.general;
                      const Icon = meta.icon;
                      const isEditing = editingActivity === act.id;

                      return (
                        <div key={act.id} className="itin-act" style={{ borderLeftColor: meta.color }}>
                          {isEditing ? (
                            <div className="itin-act-edit">
                              <input value={editData.title || ''} onChange={(e) => setEditData({ ...editData, title: e.target.value })} placeholder="Title" className="itin-input" />
                              <div className="itin-act-edit__row">
                                <input type="time" value={editData.startTime || ''} onChange={(e) => setEditData({ ...editData, startTime: e.target.value })} className="itin-input itin-input--sm" />
                                <input type="time" value={editData.endTime || ''} onChange={(e) => setEditData({ ...editData, endTime: e.target.value })} className="itin-input itin-input--sm" />
                                <input type="number" value={editData.cost || ''} onChange={(e) => setEditData({ ...editData, cost: e.target.value })} placeholder="Cost" className="itin-input itin-input--sm" />
                                <select value={editData.category || 'general'} onChange={(e) => setEditData({ ...editData, category: e.target.value })} className="itin-input itin-input--sm">
                                  {Object.entries(CATEGORY_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                </select>
                              </div>
                              <div className="itin-act-edit__actions">
                                <button className="itin-btn-icon itin-btn--save" onClick={() => updateActivity(act.id)}><Check size={14} /></button>
                                <button className="itin-btn-icon" onClick={() => setEditingActivity(null)}><X size={14} /></button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="itin-act__icon" style={{ background: meta.color + '18', color: meta.color }}><Icon size={16} /></div>
                              <div className="itin-act__content">
                                <h4>{act.title}</h4>
                                <div className="itin-act__details">
                                  {act.startTime && <span><Clock size={12} /> {act.startTime.slice(0, 5)}{act.endTime ? ` – ${act.endTime.slice(0, 5)}` : ''}</span>}
                                  {act.location && <span><MapPin size={12} /> {act.location}</span>}
                                  {act.cost > 0 && <span><IndianRupee size={12} /> {formatCurrency(act.cost)}</span>}
                                </div>
                                {act.description && <p className="itin-act__desc">{act.description}</p>}
                              </div>
                              <div className="itin-act__actions">
                                <button onClick={() => { setEditingActivity(act.id); setEditData({ title: act.title, startTime: act.startTime?.slice(0,5) || '', endTime: act.endTime?.slice(0,5) || '', cost: act.cost || '', category: act.category, location: act.location || '', description: act.description || '' }); }}><Edit3 size={14} /></button>
                                <button onClick={() => deleteActivity(day.id, act.id)}><Trash2 size={14} /></button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}

                    {/* Add Activity Form */}
                    {addingActivityFor === day.id ? (
                      <div className="itin-add-activity">
                        <input value={newActivity.title} onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })} placeholder="What's the activity?" className="itin-input" autoFocus />
                        <div className="itin-add-activity__row">
                          <input type="time" value={newActivity.startTime} onChange={(e) => setNewActivity({ ...newActivity, startTime: e.target.value })} className="itin-input itin-input--sm" placeholder="Start" />
                          <input type="time" value={newActivity.endTime} onChange={(e) => setNewActivity({ ...newActivity, endTime: e.target.value })} className="itin-input itin-input--sm" placeholder="End" />
                          <input type="number" value={newActivity.cost} onChange={(e) => setNewActivity({ ...newActivity, cost: e.target.value })} placeholder="Cost" className="itin-input itin-input--sm" />
                          <select value={newActivity.category} onChange={(e) => setNewActivity({ ...newActivity, category: e.target.value })} className="itin-input itin-input--sm">
                            {Object.entries(CATEGORY_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                          </select>
                        </div>
                        <input value={newActivity.location} onChange={(e) => setNewActivity({ ...newActivity, location: e.target.value })} placeholder="Location (optional)" className="itin-input" />
                        <div className="itin-add-activity__actions">
                          <Button variant="primary" size="sm" onClick={() => addActivity(day.id)}>Add Activity</Button>
                          <Button variant="secondary" size="sm" onClick={() => setAddingActivityFor(null)}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <button className="itin-add-btn" onClick={() => setAddingActivityFor(day.id)}>
                        <Plus size={16} /> Add Activity
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Add Day */}
          {addingDay ? (
            <div className="itin-add-day">
              <h3>Add a New Day</h3>
              <div className="itin-add-day__form">
                <input value={newDay.city} onChange={(e) => setNewDay({ ...newDay, city: e.target.value })} placeholder="City (e.g. Paris)" className="itin-input" autoFocus />
                <input type="date" value={newDay.date} onChange={(e) => setNewDay({ ...newDay, date: e.target.value })} className="itin-input" />
                <input value={newDay.notes} onChange={(e) => setNewDay({ ...newDay, notes: e.target.value })} placeholder="Notes (optional)" className="itin-input" />
              </div>
              <div className="itin-add-day__actions">
                <Button variant="primary" size="sm" onClick={addDay}>Add Day</Button>
                <Button variant="secondary" size="sm" onClick={() => setAddingDay(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <button className="itin-add-day-btn" onClick={() => setAddingDay(true)}>
              <Plus size={20} /> Add Day
            </button>
          )}
        </div>
      ) : (
        /* Calendar View */
        <div className="itin-calendar">
          {itinerary.length === 0 ? (
            <div className="itin-empty"><span>📅</span><p>No days planned yet. Switch to Timeline and add your first day!</p></div>
          ) : (
            <div className="itin-calendar-grid">
              {itinerary.map((day) => {
                const dayCost = day.activities.reduce((s, a) => s + (a.cost || 0), 0);
                return (
                  <div key={day.id} className="itin-cal-card">
                    <div className="itin-cal-card__header">
                      <span className="itin-cal-card__day">Day {day.dayNumber}</span>
                      {day.date && <span className="itin-cal-card__date">{formatDate(day.date)}</span>}
                    </div>
                    {day.city && <p className="itin-cal-card__city"><MapPin size={14} /> {day.city}</p>}
                    <div className="itin-cal-card__activities">
                      {day.activities.length === 0 ? (
                        <p className="itin-cal-card__empty">No activities</p>
                      ) : (
                        day.activities.map((act) => {
                          const meta = CATEGORY_META[act.category] || CATEGORY_META.general;
                          const Icon = meta.icon;
                          return (
                            <div key={act.id} className="itin-cal-act" style={{ borderLeftColor: meta.color }}>
                              <div className="itin-cal-act__icon" style={{ color: meta.color }}><Icon size={12} /></div>
                              <div>
                                <span className="itin-cal-act__title">{act.title}</span>
                                {act.startTime && <span className="itin-cal-act__time">{act.startTime.slice(0, 5)}</span>}
                              </div>
                              {act.cost > 0 && <span className="itin-cal-act__cost">{formatCurrency(act.cost)}</span>}
                            </div>
                          );
                        })
                      )}
                    </div>
                    <div className="itin-cal-card__footer">
                      <span>{day.activities.length} activities</span>
                      {dayCost > 0 && <span>{formatCurrency(dayCost)}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
