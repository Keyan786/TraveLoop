import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Edit3, Pin, PinOff, Search, X, Save, StickyNote } from 'lucide-react';
import { formatDate } from '../utils/formatters';
import Button from '../components/common/Button';
import './NotesPage.css';

const API = 'http://localhost:5000/api';
const TYPES = ['all','general','reminder','hotel','transport','experience','food','tip','emergency'];
const TYPE_META = { general:{emoji:'📝',color:'#78909C'}, reminder:{emoji:'⏰',color:'#FFA502'}, hotel:{emoji:'🏨',color:'#AB47BC'}, transport:{emoji:'🚌',color:'#4FC3F7'}, experience:{emoji:'✨',color:'#FF6B6B'}, food:{emoji:'🍽️',color:'#66BB6A'}, tip:{emoji:'💡',color:'#FFD93D'}, emergency:{emoji:'🚨',color:'#FF5252'} };

export default function NotesPage() {
  const { id: tripId } = useParams();
  const [notes, setNotes] = useState([]);
  const [trip, setTrip] = useState(null);
  const [typeFilter, setTypeFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ title:'', content:'', noteType:'general', dayNumber:'', isPinned:false });
  const [searchQ, setSearchQ] = useState('');
  const token = localStorage.getItem('traveloop_token');
  const headers = { Authorization:`Bearer ${token}`, 'Content-Type':'application/json' };

  useEffect(() => { fetchNotes(); fetchTrip(); }, [tripId]);

  const fetchNotes = async (type) => {
    const params = new URLSearchParams();
    if (type && type !== 'all') params.set('type', type);
    try { const r = await fetch(`${API}/trips/${tripId}/notes?${params}`, { headers }); if (r.ok) setNotes((await r.json()).notes); } catch (e) { console.error(e); }
  };
  const fetchTrip = async () => {
    try { const r = await fetch(`${API}/trips/${tripId}`, { headers }); if (r.ok) setTrip((await r.json()).trip); } catch (e) { console.error(e); }
  };

  const saveNote = async () => {
    if (!form.content) return;
    const url = editId ? `${API}/trips/${tripId}/notes/${editId}` : `${API}/trips/${tripId}/notes`;
    const method = editId ? 'PUT' : 'POST';
    const body = { ...form, dayNumber: form.dayNumber ? parseInt(form.dayNumber) : null };
    try { const r = await fetch(url, { method, headers, body: JSON.stringify(body) }); if (r.ok) { resetForm(); fetchNotes(typeFilter); } } catch (e) { console.error(e); }
  };

  const deleteNote = async (id) => {
    try { await fetch(`${API}/trips/${tripId}/notes/${id}`, { method:'DELETE', headers }); fetchNotes(typeFilter); } catch (e) { console.error(e); }
  };

  const togglePin = async (id) => {
    try { await fetch(`${API}/trips/${tripId}/notes/pin/${id}`, { method:'PATCH', headers }); fetchNotes(typeFilter); } catch (e) { console.error(e); }
  };

  const startEdit = (n) => { setEditId(n.id); setForm({ title:n.title||'', content:n.content, noteType:n.noteType, dayNumber:n.dayNumber||'', isPinned:n.isPinned }); setShowAdd(true); };
  const resetForm = () => { setForm({ title:'', content:'', noteType:'general', dayNumber:'', isPinned:false }); setShowAdd(false); setEditId(null); };
  const handleTypeFilter = (t) => { setTypeFilter(t); fetchNotes(t); };

  const filtered = searchQ ? notes.filter(n => (n.title||'').toLowerCase().includes(searchQ.toLowerCase()) || n.content.toLowerCase().includes(searchQ.toLowerCase())) : notes;
  const pinned = filtered.filter(n => n.isPinned);
  const unpinned = filtered.filter(n => !n.isPinned);

  return (
    <div className="notes-page">
      <header className="notes-header">
        <Link to={`/trips/${tripId}`} className="notes-back"><ArrowLeft size={18} /> Trip</Link>
        <h1>📓 Journal{trip ? ` — ${trip.name}` : ''}</h1>
      </header>

      {/* Actions */}
      <div className="notes-toolbar">
        <div className="notes-search"><Search size={14} /><input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search notes..." /></div>
        <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => { resetForm(); setShowAdd(true); }}>New Note</Button>
      </div>

      {/* Type pills */}
      <div className="notes-types">
        {TYPES.map(t => (
          <button key={t} className={`notes-pill ${typeFilter === t ? 'notes-pill--active' : ''}`} onClick={() => handleTypeFilter(t)}>
            {t !== 'all' && <span>{TYPE_META[t]?.emoji}</span>} {t}
          </button>
        ))}
      </div>

      {/* Add/Edit Form */}
      {showAdd && (
        <div className="notes-form">
          <input value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="Note title (optional)" className="notes-input" />
          <textarea value={form.content} onChange={e => setForm({...form, content:e.target.value})} placeholder="Write your note..." className="notes-textarea" rows={4} autoFocus />
          <div className="notes-form__row">
            <select value={form.noteType} onChange={e => setForm({...form, noteType:e.target.value})} className="notes-select">
              {TYPES.filter(t => t !== 'all').map(t => <option key={t} value={t}>{TYPE_META[t]?.emoji} {t}</option>)}
            </select>
            <input type="number" min="1" value={form.dayNumber} onChange={e => setForm({...form, dayNumber:e.target.value})} placeholder="Day #" className="notes-input notes-input--sm" />
            <label className="notes-pin-label"><input type="checkbox" checked={form.isPinned} onChange={e => setForm({...form, isPinned:e.target.checked})} /> 📌 Pin</label>
          </div>
          <div className="notes-form__actions">
            <Button variant="primary" size="sm" icon={<Save size={14} />} onClick={saveNote}>{editId ? 'Update' : 'Save'}</Button>
            <Button variant="secondary" size="sm" onClick={resetForm}>Cancel</Button>
          </div>
        </div>
      )}

      {/* Pinned */}
      {pinned.length > 0 && (
        <div className="notes-section">
          <h3>📌 Pinned</h3>
          <div className="notes-grid">{pinned.map(n => <NoteCard key={n.id} note={n} onEdit={startEdit} onDelete={deleteNote} onPin={togglePin} />)}</div>
        </div>
      )}

      {/* All */}
      <div className="notes-section">
        {pinned.length > 0 && <h3>📝 All Notes</h3>}
        {unpinned.length === 0 && pinned.length === 0 && (
          <div className="notes-empty"><StickyNote size={48} /><p>No notes yet — start journaling!</p></div>
        )}
        <div className="notes-grid">{unpinned.map(n => <NoteCard key={n.id} note={n} onEdit={startEdit} onDelete={deleteNote} onPin={togglePin} />)}</div>
      </div>
    </div>
  );
}

function NoteCard({ note, onEdit, onDelete, onPin }) {
  const meta = TYPE_META[note.noteType] || TYPE_META.general;
  return (
    <div className="note-card" style={{ borderTopColor: meta.color }}>
      <div className="note-card__head">
        <span className="note-card__type" style={{ background: meta.color + '18', color: meta.color }}>{meta.emoji} {note.noteType}</span>
        {note.dayNumber && <span className="note-card__day">Day {note.dayNumber}</span>}
        {note.isPinned && <span className="note-card__pin">📌</span>}
      </div>
      {note.title && <h4>{note.title}</h4>}
      <p className="note-card__content">{note.content}</p>
      <div className="note-card__footer">
        <span>{formatDate(note.updatedAt)}</span>
        <div className="note-card__actions">
          <button onClick={() => onPin(note.id)} title={note.isPinned ? 'Unpin' : 'Pin'}>{note.isPinned ? <PinOff size={14} /> : <Pin size={14} />}</button>
          <button onClick={() => onEdit(note)}><Edit3 size={14} /></button>
          <button onClick={() => onDelete(note.id)}><Trash2 size={14} /></button>
        </div>
      </div>
    </div>
  );
}
