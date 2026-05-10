import { useState, useEffect, useRef } from 'react';
import { Users, Map, IndianRupee, Share2, Eye, StickyNote, TrendingUp, Globe } from 'lucide-react';
import Sidebar from '../components/dashboard/Sidebar';
import { formatCurrency } from '../utils/formatters';
import './AdminPage.css';

const API = 'http://localhost:5000/api';
const STATUS_COLORS = { planning:'#FFA502', upcoming:'#4FC3F7', ongoing:'#66BB6A', completed:'#AB47BC' };
const CAT_COLORS = { sightseeing:'#FFA502', food:'#66BB6A', transport:'#4FC3F7', accommodation:'#AB47BC', entertainment:'#FF6B6B', adventure:'#26A69A', shopping:'#FF8A65', general:'#78909C' };

export default function AdminPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const destRef = useRef(null);
  const token = localStorage.getItem('traveloop_token');
  const headers = { Authorization:`Bearer ${token}` };

  useEffect(() => { fetchStats(); fetchUsers(); }, []);
  useEffect(() => { if (data) drawDestChart(); }, [data]);

  const fetchStats = async () => {
    try {
      const r = await fetch(`${API}/admin/stats`, { headers });
      if (r.ok) setData(await r.json());
      else setError('Admin access required');
    } catch { setError('Failed to load'); }
  };
  const fetchUsers = async () => {
    try { const r = await fetch(`${API}/admin/users`, { headers }); if (r.ok) setUsers((await r.json()).users); } catch {}
  };

  const drawDestChart = () => {
    const c = destRef.current; if (!c || !data?.topDestinations?.length) return;
    const ctx = c.getContext('2d'); const w = c.width = 400; const h = c.height = 200;
    ctx.clearRect(0,0,w,h);
    const d = data.topDestinations.slice(0,8); const max = Math.max(...d.map(x => x.count), 1);
    const barW = Math.min(36, (w-60)/d.length - 6); const pad = 30;
    const colors = ['#FF6B6B','#FFA502','#66BB6A','#4FC3F7','#AB47BC','#FF8A65','#26A69A','#5C6BC0'];
    d.forEach((item, i) => {
      const barH = (item.count/max)*(h-pad-30);
      const x = pad + i*(barW+6); const y = h-pad-barH;
      ctx.fillStyle = colors[i%colors.length];
      ctx.beginPath(); const r = 4;
      ctx.moveTo(x,y+r); ctx.arcTo(x,y,x+barW,y,r); ctx.arcTo(x+barW,y,x+barW,y+barH,r); ctx.lineTo(x+barW,h-pad); ctx.lineTo(x,h-pad); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#636E72'; ctx.font = '10px Nunito'; ctx.textAlign = 'center';
      const label = item.destination?.split(',')[0]?.slice(0,8) || '?';
      ctx.fillText(label, x+barW/2, h-10);
      ctx.fillStyle = '#2D3436'; ctx.font = 'bold 11px Nunito';
      ctx.fillText(item.count, x+barW/2, y-5);
    });
  };

  if (error) return <div className="admin-layout"><Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} /><div className="admin-page"><p className="admin-error">{error}</p></div></div>;
  if (!data) return <div className="admin-layout"><Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} /><div className="admin-page"><p>Loading...</p></div></div>;

  const o = data.overview;
  return (
    <div className="admin-layout">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} />
      <div className="admin-page">
        <h1>📊 Admin Dashboard</h1>
        <p className="admin-subtitle">Platform analytics & management</p>

        {/* Stat Cards */}
        <div className="admin-stats">
          <div className="admin-stat" style={{borderLeftColor:'#FF6B6B'}}><Users size={20} /><div><span className="admin-stat__val">{o.totalUsers}</span><span className="admin-stat__lbl">Users</span></div></div>
          <div className="admin-stat" style={{borderLeftColor:'#FFA502'}}><Map size={20} /><div><span className="admin-stat__val">{o.totalTrips}</span><span className="admin-stat__lbl">Trips</span></div></div>
          <div className="admin-stat" style={{borderLeftColor:'#66BB6A'}}><IndianRupee size={20} /><div><span className="admin-stat__val">{formatCurrency(o.totalExpenses)}</span><span className="admin-stat__lbl">Total Spent</span></div></div>
          <div className="admin-stat" style={{borderLeftColor:'#4FC3F7'}}><StickyNote size={20} /><div><span className="admin-stat__val">{o.totalNotes}</span><span className="admin-stat__lbl">Notes</span></div></div>
          <div className="admin-stat" style={{borderLeftColor:'#AB47BC'}}><Share2 size={20} /><div><span className="admin-stat__val">{o.activeShares}</span><span className="admin-stat__lbl">Shared</span></div></div>
          <div className="admin-stat" style={{borderLeftColor:'#FF8A65'}}><Eye size={20} /><div><span className="admin-stat__val">{o.totalShareViews}</span><span className="admin-stat__lbl">Views</span></div></div>
          <div className="admin-stat" style={{borderLeftColor:'#26A69A'}}><TrendingUp size={20} /><div><span className="admin-stat__val">{formatCurrency(o.avgBudget)}</span><span className="admin-stat__lbl">Avg Budget</span></div></div>
        </div>

        <div className="admin-grid">
          {/* Trip Status */}
          <div className="admin-card">
            <h3>Trip Status</h3>
            <div className="admin-status-list">
              {data.tripsByStatus.map(s => (
                <div key={s.status} className="admin-status-row">
                  <span className="admin-status-dot" style={{background:STATUS_COLORS[s.status]||'#ccc'}} />
                  <span className="admin-status-label">{s.status}</span>
                  <span className="admin-status-count">{s.count}</span>
                  <div className="admin-status-bar"><div style={{width:`${(s.count/o.totalTrips)*100}%`, background:STATUS_COLORS[s.status]}} /></div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Destinations */}
          <div className="admin-card">
            <h3>Top Destinations</h3>
            <canvas ref={destRef} />
          </div>

          {/* Activity Categories */}
          <div className="admin-card">
            <h3>Activity Categories</h3>
            <div className="admin-cat-list">
              {data.activityCategories.map(c => (
                <div key={c.category} className="admin-cat-row">
                  <span className="admin-cat-dot" style={{background:CAT_COLORS[c.category]||'#ccc'}} />
                  <span>{c.category}</span>
                  <span className="admin-cat-count">{c.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Popular Cities */}
          <div className="admin-card">
            <h3>🌍 Popular Cities</h3>
            <div className="admin-cities">
              {data.popularCities.map((c, i) => (
                <div key={c.name} className="admin-city-row">
                  <span className="admin-city-rank">#{i+1}</span>
                  <span>{c.name}, {c.country}</span>
                  <span className="admin-city-pop">{c.popularity}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Shared */}
          <div className="admin-card">
            <h3>🔗 Most Viewed Shared Trips</h3>
            {data.topSharedTrips.map((t, i) => (
              <div key={i} className="admin-shared-row">
                <div><strong>{t.name}</strong><br/><small>{t.destination} · by {t.owner}</small></div>
                <span className="admin-shared-views"><Eye size={12} /> {t.views}</span>
              </div>
            ))}
          </div>

          {/* Users */}
          <div className="admin-card admin-card--wide">
            <h3>👥 Users ({users.length})</h3>
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Email</th><th>Trips</th><th>Spent</th><th>Role</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.name}</td><td>{u.email}</td><td>{u.tripCount}</td><td>{formatCurrency(u.totalSpent)}</td>
                    <td>{u.isAdmin ? <span className="admin-badge">Admin</span> : 'User'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
