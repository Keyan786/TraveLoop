import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Check, RotateCcw, Download, Save, Package, Shirt, Smartphone, FileText, Heart, Watch, UtensilsCrossed, Gamepad2, Box, X } from 'lucide-react';
import Button from '../components/common/Button';
import './PackingPage.css';

const API = 'http://localhost:5000/api';
const CATS = ['clothing','toiletries','electronics','documents','health','accessories','food','entertainment','general'];
const CAT_META = {
  clothing:{emoji:'👕',icon:Shirt,color:'#4FC3F7'},toiletries:{emoji:'🧴',icon:Heart,color:'#AB47BC'},electronics:{emoji:'📱',icon:Smartphone,color:'#FFA502'},
  documents:{emoji:'📄',icon:FileText,color:'#FF6B6B'},health:{emoji:'💊',icon:Heart,color:'#66BB6A'},accessories:{emoji:'⌚',icon:Watch,color:'#FF8A65'},
  food:{emoji:'🍫',icon:UtensilsCrossed,color:'#26A69A'},entertainment:{emoji:'🎮',icon:Gamepad2,color:'#5C6BC0'},general:{emoji:'📦',icon:Box,color:'#78909C'},
};

export default function PackingPage() {
  const { id: tripId } = useParams();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [packed, setPacked] = useState(0);
  const [progress, setProgress] = useState(0);
  const [trip, setTrip] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSave, setShowSave] = useState(false);
  const [form, setForm] = useState({ title:'', category:'general', quantity:1 });
  const [templateName, setTemplateName] = useState('');
  const [message, setMessage] = useState('');
  const token = localStorage.getItem('traveloop_token');
  const headers = { Authorization:`Bearer ${token}`, 'Content-Type':'application/json' };

  useEffect(() => { fetchItems(); fetchTrip(); }, [tripId]);

  const fetchItems = async () => {
    try {
      const r = await fetch(`${API}/trips/${tripId}/packing`, { headers });
      if (r.ok) { const d = await r.json(); setItems(d.items); setTotal(d.total); setPacked(d.packed); setProgress(d.progress); }
    } catch (e) { console.error(e); }
  };
  const fetchTrip = async () => {
    try { const r = await fetch(`${API}/trips/${tripId}`, { headers }); if (r.ok) setTrip((await r.json()).trip); } catch (e) { console.error(e); }
  };
  const fetchTemplates = async () => {
    try { const r = await fetch(`${API}/trips/${tripId}/packing/templates`, { headers }); if (r.ok) { setTemplates((await r.json()).templates); setShowTemplates(true); } } catch (e) { console.error(e); }
  };

  const addItem = async () => {
    if (!form.title) return;
    try {
      const r = await fetch(`${API}/trips/${tripId}/packing`, { method:'POST', headers, body: JSON.stringify(form) });
      if (r.ok) { setForm({ title:'', category:'general', quantity:1 }); setShowAdd(false); fetchItems(); }
    } catch (e) { console.error(e); }
  };

  const toggleItem = async (id) => {
    try { await fetch(`${API}/trips/${tripId}/packing/toggle/${id}`, { method:'PATCH', headers }); fetchItems(); } catch (e) { console.error(e); }
  };

  const deleteItem = async (id) => {
    try { await fetch(`${API}/trips/${tripId}/packing/${id}`, { method:'DELETE', headers }); fetchItems(); } catch (e) { console.error(e); }
  };

  const resetAll = async () => {
    try { await fetch(`${API}/trips/${tripId}/packing/reset`, { method:'POST', headers }); fetchItems(); flash('All items unpacked'); } catch (e) { console.error(e); }
  };

  const applyTemplate = async (templateId) => {
    try {
      const r = await fetch(`${API}/trips/${tripId}/packing/from-template`, { method:'POST', headers, body: JSON.stringify({ templateId }) });
      if (r.ok) { const d = await r.json(); flash(d.message); setShowTemplates(false); fetchItems(); }
    } catch (e) { console.error(e); }
  };

  const saveTemplate = async () => {
    if (!templateName) return;
    try {
      const r = await fetch(`${API}/trips/${tripId}/packing/save-template`, { method:'POST', headers, body: JSON.stringify({ name: templateName }) });
      if (r.ok) { flash('Template saved!'); setShowSave(false); setTemplateName(''); }
    } catch (e) { console.error(e); }
  };

  const flash = (msg) => { setMessage(msg); setTimeout(() => setMessage(''), 2000); };

  // Group by category
  const grouped = {};
  items.forEach(item => {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  });

  return (
    <div className="packing-page">
      <header className="packing-header">
        <Link to={`/trips/${tripId}`} className="packing-back"><ArrowLeft size={18} /> Trip</Link>
        <h1>🧳 Packing List{trip ? ` — ${trip.name}` : ''}</h1>
      </header>

      {message && <div className="packing-toast"><Check size={16} /> {message}</div>}

      {/* Progress */}
      <div className="packing-progress-card">
        <div className="packing-progress-info">
          <span className="packing-progress-count">{packed}/{total}</span>
          <span className="packing-progress-label">items packed</span>
        </div>
        <div className="packing-progress-bar">
          <div className="packing-progress-fill" style={{ width: `${progress}%`, background: progress === 100 ? '#66BB6A' : progress > 50 ? '#FFA502' : '#FF6B6B' }} />
        </div>
        <span className="packing-progress-pct">{progress}%</span>
        {progress === 100 && <span className="packing-progress-done">🎉 All packed!</span>}
      </div>

      {/* Actions */}
      <div className="packing-actions">
        <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => setShowAdd(true)}>Add Item</Button>
        <Button variant="outline" size="sm" icon={<Download size={14} />} onClick={fetchTemplates}>Use Template</Button>
        <Button variant="outline" size="sm" icon={<Save size={14} />} onClick={() => setShowSave(true)}>Save as Template</Button>
        <Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={resetAll}>Reset</Button>
      </div>

      {/* Add Item Form */}
      {showAdd && (
        <div className="packing-add-form">
          <input value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="Item name..." className="packing-input" autoFocus onKeyDown={e => e.key==='Enter' && addItem()} />
          <select value={form.category} onChange={e => setForm({...form, category:e.target.value})} className="packing-select">
            {CATS.map(c => <option key={c} value={c}>{CAT_META[c].emoji} {c}</option>)}
          </select>
          <input type="number" min="1" value={form.quantity} onChange={e => setForm({...form, quantity:parseInt(e.target.value)||1})} className="packing-qty" />
          <Button variant="primary" size="sm" onClick={addItem}>Add</Button>
          <button className="packing-close" onClick={() => setShowAdd(false)}><X size={16} /></button>
        </div>
      )}

      {/* Checklist */}
      <div className="packing-list">
        {Object.entries(grouped).map(([cat, catItems]) => {
          const meta = CAT_META[cat] || CAT_META.general;
          const catPacked = catItems.filter(i => i.isPacked).length;
          return (
            <div key={cat} className="packing-group">
              <div className="packing-group__header">
                <span className="packing-group__icon" style={{ background: meta.color + '18', color: meta.color }}>{meta.emoji}</span>
                <h3>{cat}</h3>
                <span className="packing-group__count">{catPacked}/{catItems.length}</span>
              </div>
              {catItems.map(item => (
                <div key={item.id} className={`packing-item ${item.isPacked ? 'packing-item--packed' : ''}`}>
                  <button className="packing-check" onClick={() => toggleItem(item.id)} style={{ borderColor: meta.color, background: item.isPacked ? meta.color : 'transparent' }}>
                    {item.isPacked && <Check size={12} color="white" />}
                  </button>
                  <span className="packing-item__title">{item.title}</span>
                  {item.quantity > 1 && <span className="packing-item__qty">×{item.quantity}</span>}
                  <button className="packing-item__delete" onClick={() => deleteItem(item.id)}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="packing-empty">
            <Package size={48} />
            <p>No items yet — add items or use a template!</p>
          </div>
        )}
      </div>

      {/* Template Modal */}
      {showTemplates && (
        <div className="packing-modal-overlay" onClick={() => setShowTemplates(false)}>
          <div className="packing-modal" onClick={e => e.stopPropagation()}>
            <div className="packing-modal__head"><h3>📦 Packing Templates</h3><button onClick={() => setShowTemplates(false)}><X size={18} /></button></div>
            <div className="packing-template-list">
              {templates.map(t => (
                <div key={t.id} className="packing-template-card" onClick={() => applyTemplate(t.id)}>
                  <h4>{t.name}</h4>
                  <p>{t.description}</p>
                  <span>{t.itemCount} items</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Save Template Modal */}
      {showSave && (
        <div className="packing-modal-overlay" onClick={() => setShowSave(false)}>
          <div className="packing-modal packing-modal--sm" onClick={e => e.stopPropagation()}>
            <div className="packing-modal__head"><h3>Save as Template</h3><button onClick={() => setShowSave(false)}><X size={18} /></button></div>
            <input value={templateName} onChange={e => setTemplateName(e.target.value)} placeholder="Template name..." className="packing-input" autoFocus />
            <Button variant="primary" size="sm" onClick={saveTemplate} style={{ marginTop: 12 }}>Save ({total} items)</Button>
          </div>
        </div>
      )}
    </div>
  );
}
