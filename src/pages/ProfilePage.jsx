import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Globe, IndianRupee, Lock, Trash2, Save, Heart, Camera, LogOut, X, Check } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../utils/formatters';
import Sidebar from '../components/dashboard/Sidebar';
import Button from '../components/common/Button';
import './ProfilePage.css';

const API = 'http://localhost:5000/api';
const LANGUAGES = [{ code:'en',label:'English' },{ code:'es',label:'Español' },{ code:'fr',label:'Français' },{ code:'de',label:'Deutsch' },{ code:'ja',label:'日本語' },{ code:'hi',label:'हिंदी' }];
const CURRENCIES = ['INR','USD','EUR','GBP','JPY','AUD','CAD','SGD','THB','IDR'];

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [saved, setSaved] = useState([]);
  const [tab, setTab] = useState('profile');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'', confirm:'' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showDelete, setShowDelete] = useState(false);
  const token = localStorage.getItem('traveloop_token');
  const headers = { Authorization:`Bearer ${token}`, 'Content-Type':'application/json' };

  useEffect(() => { fetchProfile(); fetchSaved(); }, []);

  const fetchProfile = async () => {
    try {
      const r = await fetch(`${API}/profile`, { headers });
      if (r.ok) { const d = await r.json(); setProfile(d.profile); setForm(d.profile); }
    } catch (e) { console.error(e); }
  };
  const fetchSaved = async () => {
    try {
      const r = await fetch(`${API}/profile/saved`, { headers });
      if (r.ok) setSaved((await r.json()).saved);
    } catch (e) { console.error(e); }
  };

  const saveProfile = async () => {
    try {
      const r = await fetch(`${API}/profile`, { method:'PUT', headers, body:JSON.stringify({
        name:form.name, bio:form.bio, phone:form.phone, location:form.location,
        language:form.language, currencyPref:form.currencyPref, isPublic:form.isPublic
      })});
      if (r.ok) { setProfile((await r.json()).profile); setEditing(false); flash('Profile updated!'); }
    } catch (e) { console.error(e); }
  };

  const changePassword = async () => {
    setError('');
    if (pwForm.newPassword !== pwForm.confirm) { setError('Passwords don\'t match'); return; }
    if (pwForm.newPassword.length < 6) { setError('Min 6 characters'); return; }
    try {
      const r = await fetch(`${API}/profile/password`, { method:'PUT', headers, body:JSON.stringify({ currentPassword:pwForm.currentPassword, newPassword:pwForm.newPassword }) });
      if (r.ok) { flash('Password changed!'); setPwForm({ currentPassword:'', newPassword:'', confirm:'' }); }
      else { const d = await r.json(); setError(d.message); }
    } catch (e) { setError('Failed'); }
  };

  const deleteAccount = async () => {
    try {
      await fetch(`${API}/profile`, { method:'DELETE', headers });
      logout(); navigate('/login');
    } catch (e) { console.error(e); }
  };

  const removeSaved = async (id) => {
    try { await fetch(`${API}/profile/saved/${id}`, { method:'DELETE', headers }); fetchSaved(); } catch (e) { console.error(e); }
  };

  const flash = (msg) => { setMessage(msg); setTimeout(() => setMessage(''), 2500); };
  const initials = (name) => name ? name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2) : '?';

  if (!profile) return <div className="profile-layout"><Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} /><div className="profile-page"><p>Loading...</p></div></div>;

  return (
    <div className="profile-layout">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} />
      <div className="profile-page">
        {message && <div className="profile-toast"><Check size={16} /> {message}</div>}

        {/* Header Card */}
        <div className="profile-hero">
          <div className="profile-avatar">{profile.photoUrl ? <img src={profile.photoUrl} alt="" /> : <span>{initials(profile.name)}</span>}</div>
          <div className="profile-hero__info">
            <h1>{profile.name}</h1>
            <p className="profile-hero__email">{profile.email}</p>
            {profile.bio && <p className="profile-hero__bio">{profile.bio}</p>}
            <div className="profile-hero__stats">
              <span>🗺️ {profile.tripCount} trips</span>
              <span>❤️ {profile.savedCount} saved</span>
              <span>🌍 {profile.language?.toUpperCase()}</span>
              <span>💰 {profile.currencyPref}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          <button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}>👤 Profile</button>
          <button className={tab === 'saved' ? 'active' : ''} onClick={() => setTab('saved')}>❤️ Saved ({saved.length})</button>
          <button className={tab === 'security' ? 'active' : ''} onClick={() => setTab('security')}>🔒 Security</button>
        </div>

        {/* Profile Tab */}
        {tab === 'profile' && (
          <div className="profile-section">
            <div className="profile-section__head">
              <h2>Personal Information</h2>
              {!editing ? <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Edit</Button>
                : <div className="profile-edit-actions">
                    <Button variant="primary" size="sm" icon={<Save size={14} />} onClick={saveProfile}>Save</Button>
                    <Button variant="secondary" size="sm" onClick={() => { setEditing(false); setForm(profile); }}>Cancel</Button>
                  </div>}
            </div>
            <div className="profile-fields">
              <div className="profile-field">
                <label><User size={14} /> Name</label>
                {editing ? <input value={form.name||''} onChange={e => setForm({...form, name:e.target.value})} className="profile-input" />
                  : <p>{profile.name}</p>}
              </div>
              <div className="profile-field">
                <label><Mail size={14} /> Email</label>
                <p className="profile-field--readonly">{profile.email}</p>
              </div>
              <div className="profile-field">
                <label>📝 Bio</label>
                {editing ? <textarea value={form.bio||''} onChange={e => setForm({...form, bio:e.target.value})} className="profile-input profile-textarea" rows={3} placeholder="Tell us about yourself..." />
                  : <p>{profile.bio || <span className="profile-empty">Not set</span>}</p>}
              </div>
              <div className="profile-field">
                <label><Phone size={14} /> Phone</label>
                {editing ? <input value={form.phone||''} onChange={e => setForm({...form, phone:e.target.value})} className="profile-input" placeholder="+1 234 567 890" />
                  : <p>{profile.phone || <span className="profile-empty">Not set</span>}</p>}
              </div>
              <div className="profile-field">
                <label><MapPin size={14} /> Location</label>
                {editing ? <input value={form.location||''} onChange={e => setForm({...form, location:e.target.value})} className="profile-input" placeholder="City, Country" />
                  : <p>{profile.location || <span className="profile-empty">Not set</span>}</p>}
              </div>
              <div className="profile-field-row">
                <div className="profile-field">
                  <label><Globe size={14} /> Language</label>
                  {editing ? <select value={form.language||'en'} onChange={e => setForm({...form, language:e.target.value})} className="profile-input">{LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}</select>
                    : <p>{LANGUAGES.find(l => l.code === profile.language)?.label || profile.language}</p>}
                </div>
                <div className="profile-field">
                  <label><IndianRupee size={14} /> Currency</label>
                  {editing ? <select value={form.currencyPref||'INR'} onChange={e => setForm({...form, currencyPref:e.target.value})} className="profile-input">{CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}</select>
                    : <p>{profile.currencyPref}</p>}
                </div>
              </div>
              {editing && (
                <label className="profile-toggle">
                  <input type="checkbox" checked={form.isPublic||false} onChange={e => setForm({...form, isPublic:e.target.checked})} />
                  <span>Public profile — let others see your trips</span>
                </label>
              )}
            </div>
          </div>
        )}

        {/* Saved Destinations Tab */}
        {tab === 'saved' && (
          <div className="profile-section">
            <h2>Saved Destinations</h2>
            {saved.length === 0 ? <div className="profile-saved-empty"><Heart size={40} /><p>No saved destinations yet. Browse <a onClick={() => navigate('/discover')}>Discover</a> to find places!</p></div>
              : <div className="profile-saved-grid">{saved.map(s => (
                <div key={s.id} className="profile-saved-card">
                  <div className="profile-saved-img">{s.city.imageUrl ? <img src={s.city.imageUrl} alt={s.city.name} /> : <div className="profile-saved-placeholder">🌍</div>}</div>
                  <div className="profile-saved-info">
                    <h4>{s.city.name}, {s.city.country}</h4>
                    <span>{s.city.region} · ~{formatCurrency(s.city.avgDailyCost)}/day</span>
                    <div className="profile-saved-tags">{s.city.tags.slice(0,3).map(t => <span key={t}>{t}</span>)}</div>
                  </div>
                  <button className="profile-saved-remove" onClick={() => removeSaved(s.id)}><X size={16} /></button>
                </div>
              ))}</div>}
          </div>
        )}

        {/* Security Tab */}
        {tab === 'security' && (
          <div className="profile-section">
            <h2>Change Password</h2>
            {error && <div className="profile-error">{error}</div>}
            <div className="profile-fields" style={{ maxWidth:400 }}>
              <div className="profile-field"><label><Lock size={14} /> Current Password</label><input type="password" value={pwForm.currentPassword} onChange={e => setPwForm({...pwForm, currentPassword:e.target.value})} className="profile-input" /></div>
              <div className="profile-field"><label><Lock size={14} /> New Password</label><input type="password" value={pwForm.newPassword} onChange={e => setPwForm({...pwForm, newPassword:e.target.value})} className="profile-input" /></div>
              <div className="profile-field"><label><Lock size={14} /> Confirm</label><input type="password" value={pwForm.confirm} onChange={e => setPwForm({...pwForm, confirm:e.target.value})} className="profile-input" /></div>
              <Button variant="primary" size="sm" onClick={changePassword}>Update Password</Button>
            </div>

            <hr className="profile-divider" />
            <h2 className="profile-danger-title">⚠️ Danger Zone</h2>
            <p className="profile-danger-text">Permanently delete your account and all associated data.</p>
            {!showDelete ? <Button variant="secondary" size="sm" onClick={() => setShowDelete(true)} icon={<Trash2 size={14} />}>Delete Account</Button>
              : <div className="profile-delete-confirm">
                  <p>Are you sure? This cannot be undone.</p>
                  <Button variant="primary" size="sm" onClick={deleteAccount} style={{ background:'#FF6B6B' }}>Yes, Delete Everything</Button>
                  <Button variant="secondary" size="sm" onClick={() => setShowDelete(false)}>Cancel</Button>
                </div>}
          </div>
        )}
      </div>
    </div>
  );
}
