import { Star } from 'lucide-react';
import { recommendedDestinations } from '../../data/mockData';
import './RecommendedDestinations.css';

const tagColors = {
  Culture: '#E8F4FD',
  History: '#FFF0E6',
  Nature: '#E6F9ED',
  Zen: '#F0EEFF',
  Romantic: '#FFE0E0',
  Views: '#E8F4FD',
  Adventure: '#FFF0E6',
  Beaches: '#E6F9ED',
  Hiking: '#E6F9ED',
  Scenic: '#F0EEFF',
  Food: '#FFF0E6',
};

export default function RecommendedDestinations() {
  return (
    <section className="recommended">
      <div className="section-header">
        <h2 className="section-title">Explore Destinations</h2>
        <a href="#" className="section-link">See All →</a>
      </div>
      <div className="recommended__grid">
        {recommendedDestinations.map((dest, i) => (
          <div key={dest.id} className="dest-card animate-fade-in-up" style={{ animationDelay: `${i * 0.08 + 0.3}s` }}>
            <div className="dest-card__image-wrapper">
              <img
                src={dest.image}
                alt={`${dest.city}, ${dest.country}`}
                className="dest-card__image"
                loading="lazy"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.style.background = 'linear-gradient(135deg, #FFE0D0, #E8F4FD)';
                  e.target.parentElement.style.display = 'flex';
                  e.target.parentElement.style.alignItems = 'center';
                  e.target.parentElement.style.justifyContent = 'center';
                  const span = document.createElement('span');
                  span.textContent = '🌍';
                  span.style.fontSize = '40px';
                  e.target.parentElement.appendChild(span);
                }}
              />
              <div className="dest-card__rating">
                <Star size={12} fill="#FFA502" stroke="#FFA502" />
                <span>{dest.rating}</span>
              </div>
            </div>
            <div className="dest-card__content">
              <h3 className="dest-card__city">{dest.city}, {dest.country}</h3>
              <p className="dest-card__landmark">{dest.landmark}</p>
              <div className="dest-card__tags">
                {dest.tags.map((tag) => (
                  <span key={tag} className="dest-card__tag" style={{ background: tagColors[tag] || '#F0F0F0' }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
