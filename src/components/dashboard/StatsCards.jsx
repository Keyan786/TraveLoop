import { Plane, MapPin, Wallet } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import './StatsCards.css';

export default function StatsCards({ stats }) {
  const data = stats || { upcomingTrips: 0, totalTrips: 0, totalBudget: 0, totalSpent: 0, budgetRemaining: 0 };

  const cards = [
    {
      icon: Plane,
      label: 'Upcoming Trips',
      value: data.upcomingTrips,
      detail: `${data.totalTrips} total trips`,
      bgClass: 'stats-card--blue',
    },
    {
      icon: MapPin,
      label: 'Trips Completed',
      value: data.completedTrips || 0,
      detail: `of ${data.totalTrips} planned`,
      bgClass: 'stats-card--green',
    },
    {
      icon: Wallet,
      label: 'Budget Left',
      value: formatCurrency(data.budgetRemaining),
      detail: `of ${formatCurrency(data.totalBudget)} total`,
      bgClass: 'stats-card--peach',
    },
  ];

  return (
    <div className="stats-cards">
      {cards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className={`stats-card ${stat.bgClass} animate-fade-in-up`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="stats-card__icon">
              <Icon size={24} />
            </div>
            <div className="stats-card__content">
              <span className="stats-card__value">{stat.value}</span>
              <span className="stats-card__label">{stat.label}</span>
              <span className="stats-card__detail">{stat.detail}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
