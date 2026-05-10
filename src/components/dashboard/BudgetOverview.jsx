import { formatCurrency } from '../../utils/formatters';
import './BudgetOverview.css';

const defaultBreakdown = [
  { category: 'Flights', color: '#FF6B6B', percent: 40 },
  { category: 'Hotels', color: '#4FC3F7', percent: 30 },
  { category: 'Food', color: '#66BB6A', percent: 20 },
  { category: 'Activities', color: '#FFA726', percent: 10 },
];

export default function BudgetOverview({ stats }) {
  const total = stats?.totalBudget || 0;
  const spent = stats?.totalSpent || 0;
  const percent = total > 0 ? Math.round((spent / total) * 100) : 0;

  // Calculate amounts based on breakdown percentages
  const breakdown = defaultBreakdown.map((item) => ({
    ...item,
    amount: Math.round((item.percent / 100) * spent),
  }));

  if (total === 0) {
    return (
      <section className="budget-overview animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
        <h2 className="section-title">Budget Overview</h2>
        <div className="budget-overview__empty">
          <span>💰</span>
          <p>Create a trip with a budget to see your overview here!</p>
        </div>
      </section>
    );
  }

  return (
    <section className="budget-overview animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
      <h2 className="section-title">Budget Overview</h2>
      <div className="budget-overview__content">
        <div className="budget-overview__chart">
          <svg viewBox="0 0 120 120" className="budget-donut">
            <circle cx="60" cy="60" r="50" fill="none" stroke="#F0E6DD" strokeWidth="12" />
            {breakdown.reduce((acc, item) => {
              const prevOffset = acc.offset;
              const dashLength = (item.percent / 100) * 314;
              acc.elements.push(
                <circle
                  key={item.category}
                  cx="60" cy="60" r="50" fill="none"
                  stroke={item.color}
                  strokeWidth="12"
                  strokeDasharray={`${dashLength} ${314 - dashLength}`}
                  strokeDashoffset={-prevOffset}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                />
              );
              acc.offset = prevOffset + dashLength;
              return acc;
            }, { elements: [], offset: 0 }).elements}
          </svg>
          <div className="budget-donut__center">
            <span className="budget-donut__percent">{percent}%</span>
            <span className="budget-donut__label">spent</span>
          </div>
        </div>
        <div className="budget-overview__details">
          <div className="budget-overview__summary">
            <p>You've spent <strong>{formatCurrency(spent)}</strong> of <strong>{formatCurrency(total)}</strong></p>
          </div>
          <div className="budget-overview__legend">
            {breakdown.map((item) => (
              <div key={item.category} className="budget-legend__item">
                <span className="budget-legend__dot" style={{ background: item.color }} />
                <span className="budget-legend__label">{item.category}</span>
                <span className="budget-legend__amount">{formatCurrency(item.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
