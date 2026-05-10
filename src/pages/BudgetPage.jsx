import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Edit3, IndianRupee, TrendingUp, AlertTriangle, Check, X, PieChart, BarChart3, Calendar } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';
import Button from '../components/common/Button';
import './BudgetPage.css';

const API = 'http://localhost:5000/api';
const CATS = ['transport','food','accommodation','sightseeing','shopping','entertainment','adventure','insurance','visa','communication','general'];
const CAT_COLORS = { transport:'#4FC3F7', food:'#66BB6A', accommodation:'#AB47BC', sightseeing:'#FFA502', shopping:'#FF8A65', entertainment:'#FF6B6B', adventure:'#26A69A', insurance:'#78909C', visa:'#5C6BC0', communication:'#42A5F5', general:'#BDBDBD' };
const CAT_EMOJI = { transport:'🚌', food:'🍽️', accommodation:'🏨', sightseeing:'📸', shopping:'🛍️', entertainment:'🎭', adventure:'⛰️', insurance:'🛡️', visa:'📄', communication:'📱', general:'📦' };

export default function BudgetPage() {
  const { id: tripId } = useParams();
  const [trip, setTrip] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ title:'', amount:'', category:'general', date:'', notes:'', isPlanned:false });
  const [catFilter, setCatFilter] = useState('all');
  const pieRef = useRef(null);
  const barRef = useRef(null);
  const token = localStorage.getItem('traveloop_token');
  const headers = { Authorization:`Bearer ${token}`, 'Content-Type':'application/json' };

  useEffect(() => { fetchAll(); }, [tripId]);
  useEffect(() => { if (analytics) { drawPie(); drawBar(); } }, [analytics]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [tRes, eRes, aRes] = await Promise.all([
        fetch(`${API}/trips/${tripId}`, { headers }),
        fetch(`${API}/trips/${tripId}/budget/expenses`, { headers }),
        fetch(`${API}/trips/${tripId}/budget/analytics`, { headers }),
      ]);
      if (tRes.ok) setTrip((await tRes.json()).trip);
      if (eRes.ok) setExpenses((await eRes.json()).expenses);
      if (aRes.ok) setAnalytics(await aRes.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const saveExpense = async () => {
    if (!form.title || !form.amount) return;
    const url = editId ? `${API}/trips/${tripId}/budget/expenses/${editId}` : `${API}/trips/${tripId}/budget/expenses`;
    const method = editId ? 'PUT' : 'POST';
    try {
      const r = await fetch(url, { method, headers, body: JSON.stringify({ ...form, amount: parseFloat(form.amount) }) });
      if (r.ok) { setForm({ title:'', amount:'', category:'general', date:'', notes:'', isPlanned:false }); setShowAdd(false); setEditId(null); fetchAll(); }
    } catch (e) { console.error(e); }
  };

  const deleteExpense = async (id) => {
    try { await fetch(`${API}/trips/${tripId}/budget/expenses/${id}`, { method:'DELETE', headers }); fetchAll(); } catch (e) { console.error(e); }
  };

  const startEdit = (exp) => { setEditId(exp.id); setForm({ title:exp.title, amount:exp.amount, category:exp.category, date:exp.date?.slice(0,10)||'', notes:exp.notes||'', isPlanned:exp.isPlanned }); setShowAdd(true); };

  // ========== PIE CHART ==========
  const drawPie = () => {
    const canvas = pieRef.current; if (!canvas || !analytics?.categoryBreakdown?.length) return;
    const ctx = canvas.getContext('2d'); const w = canvas.width = 240; const h = canvas.height = 240;
    ctx.clearRect(0,0,w,h);
    const data = analytics.categoryBreakdown; const total = data.reduce((s,d) => s+d.total, 0);
    if (total === 0) return;
    let start = -Math.PI/2;
    const cx = w/2, cy = h/2, r = 90;
    data.forEach(d => {
      const slice = (d.total/total) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,r,start,start+slice); ctx.closePath();
      ctx.fillStyle = CAT_COLORS[d.category]||'#ccc'; ctx.fill();
      start += slice;
    });
    // Center hole (donut)
    ctx.beginPath(); ctx.arc(cx,cy,55,0,Math.PI*2); ctx.fillStyle = '#FFF9F5'; ctx.fill();
    ctx.font = 'bold 16px Nunito'; ctx.fillStyle = '#2D3436'; ctx.textAlign = 'center';
    ctx.fillText(formatCurrency(total), cx, cy+6);
  };

  // ========== BAR CHART ==========
  const drawBar = () => {
    const canvas = barRef.current; if (!canvas || !analytics?.dailySpending?.length) return;
    const ctx = canvas.getContext('2d'); const w = canvas.width = Math.max(analytics.dailySpending.length * 50, 300); const h = canvas.height = 180;
    ctx.clearRect(0,0,w,h);
    const data = analytics.dailySpending; const max = Math.max(...data.map(d => d.total), 1);
    const barW = Math.min(30, (w-40) / data.length - 8); const padding = 30;
    data.forEach((d, i) => {
      const barH = ((d.total/max) * (h-padding-30));
      const x = padding + i * (barW + 8); const y = h - padding - barH;
      // Bar
      ctx.fillStyle = '#FF6B6B'; ctx.beginPath();
      const radius = 4;
      ctx.moveTo(x, y+radius); ctx.arcTo(x, y, x+barW, y, radius); ctx.arcTo(x+barW, y, x+barW, y+barH, radius); ctx.lineTo(x+barW, h-padding); ctx.lineTo(x, h-padding); ctx.closePath(); ctx.fill();
      // Label
      ctx.fillStyle = '#636E72'; ctx.font = '10px Nunito'; ctx.textAlign = 'center';
      const dateStr = new Date(d.date).toLocaleDateString('en-US',{month:'short',day:'numeric'});
      ctx.fillText(dateStr, x+barW/2, h-10);
      ctx.fillStyle = '#2D3436'; ctx.font = 'bold 10px Nunito';
      ctx.fillText('₹'+Math.round(d.total), x+barW/2, y-6);
    });
  };

  const filteredExpenses = catFilter === 'all' ? expenses : expenses.filter(e => e.category === catFilter);
  const alertMsg = analytics?.alert === 'over_budget' ? '🚨 You\'re over budget!' : analytics?.alert === 'near_limit' ? '⚠️ Nearing budget limit!' : null;

  if (loading) return <div className="budget-page"><div className="skeleton-block" style={{height:200}} /></div>;

  return (
    <div className="budget-page">
      <header className="budget-header">
        <Link to={`/trips/${tripId}`} className="budget-back"><ArrowLeft size={18} /> Trip</Link>
        <h1>💰 Budget — {trip?.name}</h1>
      </header>

      {/* Alert */}
      {alertMsg && <div className={`budget-alert budget-alert--${analytics.alert}`}><AlertTriangle size={16} /> {alertMsg}</div>}

      {/* Summary Cards */}
      {analytics && (
        <div className="budget-summary">
          <div className="budget-card budget-card--total"><span className="budget-card__label">Total Budget</span><span className="budget-card__value">{formatCurrency(analytics.budget)}</span></div>
          <div className="budget-card budget-card--spent"><span className="budget-card__label">Spent</span><span className="budget-card__value">{formatCurrency(analytics.totalSpent)}</span><span className="budget-card__sub">{analytics.percentUsed}% used</span></div>
          <div className="budget-card budget-card--remaining"><span className="budget-card__label">Remaining</span><span className="budget-card__value">{formatCurrency(analytics.remaining)}</span></div>
          <div className="budget-card budget-card--planned"><span className="budget-card__label">Planned</span><span className="budget-card__value">{formatCurrency(analytics.totalPlanned)}</span></div>
          <div className="budget-card budget-card--daily"><span className="budget-card__label">Daily Budget</span><span className="budget-card__value">{formatCurrency(analytics.dailyBudget)}</span><span className="budget-card__sub">{analytics.tripDays} days</span></div>
          <div className="budget-card budget-card--itin"><span className="budget-card__label">Itinerary Est.</span><span className="budget-card__value">{formatCurrency(analytics.itinEstimate)}</span></div>
        </div>
      )}

      {/* Budget Progress Bar */}
      {analytics && analytics.budget > 0 && (
        <div className="budget-progress">
          <div className="budget-progress__bar">
            <div className="budget-progress__fill" style={{ width: `${Math.min(analytics.percentUsed, 100)}%`, background: analytics.percentUsed > 90 ? '#FF6B6B' : analytics.percentUsed > 70 ? '#FFA502' : '#66BB6A' }} />
            {analytics.totalPlanned > 0 && <div className="budget-progress__planned" style={{ width: `${Math.min((analytics.totalPlanned / analytics.budget) * 100, 100)}%` }} />}
          </div>
          <div className="budget-progress__labels">
            <span>₹0</span><span>{formatCurrency(analytics.budget)}</span>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="budget-charts">
        <div className="budget-chart-card">
          <h3><PieChart size={16} /> Category Breakdown</h3>
          <div className="budget-chart-content">
            <canvas ref={pieRef} />
            <div className="budget-legend">
              {analytics?.categoryBreakdown?.map(d => (
                <div key={d.category} className="budget-legend__item">
                  <span className="budget-legend__dot" style={{ background: CAT_COLORS[d.category] }} />
                  <span>{CAT_EMOJI[d.category]} {d.category}</span>
                  <span className="budget-legend__val">{formatCurrency(d.total)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="budget-chart-card">
          <h3><BarChart3 size={16} /> Daily Spending</h3>
          <div className="budget-chart-scroll"><canvas ref={barRef} /></div>
          {analytics?.dailyAvg > 0 && <p className="budget-chart-avg">Avg: {formatCurrency(analytics.dailyAvg)}/day</p>}
        </div>
      </div>

      {/* Expense List */}
      <div className="budget-expenses">
        <div className="budget-expenses__header">
          <h3>Expenses ({filteredExpenses.length})</h3>
          <div className="budget-expenses__actions">
            <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="budget-select">
              <option value="all">All Categories</option>
              {CATS.map(c => <option key={c} value={c}>{CAT_EMOJI[c]} {c}</option>)}
            </select>
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => { setShowAdd(true); setEditId(null); setForm({ title:'', amount:'', category:'general', date:'', notes:'', isPlanned:false }); }}>Add</Button>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showAdd && (
          <div className="budget-form">
            <input value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="Expense title" className="budget-input" autoFocus />
            <div className="budget-form__row">
              <input type="number" value={form.amount} onChange={e => setForm({...form, amount:e.target.value})} placeholder="Amount" className="budget-input budget-input--sm" />
              <select value={form.category} onChange={e => setForm({...form, category:e.target.value})} className="budget-input budget-input--sm">
                {CATS.map(c => <option key={c} value={c}>{CAT_EMOJI[c]} {c}</option>)}
              </select>
              <input type="date" value={form.date} onChange={e => setForm({...form, date:e.target.value})} className="budget-input budget-input--sm" />
            </div>
            <label className="budget-checkbox"><input type="checkbox" checked={form.isPlanned} onChange={e => setForm({...form, isPlanned:e.target.checked})} /> Planned (estimated)</label>
            <div className="budget-form__actions">
              <Button variant="primary" size="sm" onClick={saveExpense}>{editId ? 'Update' : 'Add'}</Button>
              <Button variant="secondary" size="sm" onClick={() => { setShowAdd(false); setEditId(null); }}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Expense Rows */}
        <div className="budget-exp-list">
          {filteredExpenses.map(exp => (
            <div key={exp.id} className={`budget-exp ${exp.isPlanned ? 'budget-exp--planned' : ''}`}>
              <div className="budget-exp__icon" style={{ background: (CAT_COLORS[exp.category]||'#ccc')+'18', color: CAT_COLORS[exp.category] }}>{CAT_EMOJI[exp.category]}</div>
              <div className="budget-exp__info">
                <h4>{exp.title}{exp.isPlanned && <span className="budget-exp__planned-tag">Planned</span>}</h4>
                <span className="budget-exp__meta">{exp.category} {exp.date ? `· ${formatDate(exp.date)}` : ''}</span>
              </div>
              <span className="budget-exp__amount">{formatCurrency(exp.amount)}</span>
              <div className="budget-exp__actions">
                <button onClick={() => startEdit(exp)}><Edit3 size={14} /></button>
                <button onClick={() => deleteExpense(exp.id)}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
          {filteredExpenses.length === 0 && <p className="budget-exp-empty">No expenses yet</p>}
        </div>
      </div>
    </div>
  );
}
