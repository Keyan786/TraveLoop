import './Logo.css';

export default function Logo({ size = 'md', showText = true }) {
  return (
    <div className={`logo logo--${size}`}>
      <div className="logo__icon">
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="20" r="18" stroke="url(#logoGrad)" strokeWidth="3" fill="none" />
          <ellipse cx="20" cy="20" rx="10" ry="18" stroke="url(#logoGrad)" strokeWidth="2" fill="none" />
          <line x1="2" y1="20" x2="38" y2="20" stroke="url(#logoGrad)" strokeWidth="2" />
          <path d="M28 8 L32 6 L30 10 L34 9 L31 12" fill="#FF6B6B" stroke="#FF6B6B" strokeWidth="1" strokeLinejoin="round"/>
          <defs>
            <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="100%" stopColor="#FFA502" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      {showText && (
        <span className="logo__text">
          Travel<span className="logo__text--accent">oop</span>
        </span>
      )}
    </div>
  );
}
