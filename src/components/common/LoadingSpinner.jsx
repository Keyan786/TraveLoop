import './LoadingSpinner.css';

export default function LoadingSpinner({ fullScreen = false, text = 'Getting things ready...' }) {
  return (
    <div className={`spinner ${fullScreen ? 'spinner--fullscreen' : ''}`}>
      <div className="spinner__icon">
        <svg viewBox="0 0 50 50" className="spinner__svg">
          <circle cx="25" cy="25" r="20" fill="none" stroke="#FFE0E0" strokeWidth="4" />
          <circle cx="25" cy="25" r="20" fill="none" stroke="url(#spinGrad)" strokeWidth="4" strokeLinecap="round" strokeDasharray="80 200" className="spinner__circle" />
          <defs>
            <linearGradient id="spinGrad" x1="0" y1="0" x2="50" y2="50">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="100%" stopColor="#FFA502" />
            </linearGradient>
          </defs>
        </svg>
        <span className="spinner__plane">✈️</span>
      </div>
      {text && <p className="spinner__text">{text}</p>}
    </div>
  );
}
