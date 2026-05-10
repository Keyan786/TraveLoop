import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import './PlanNewTripButton.css';

export default function PlanNewTripButton() {
  const navigate = useNavigate();

  return (
    <button
      className="plan-btn animate-bounce-in"
      style={{ animationDelay: '0.6s' }}
      id="plan-new-trip"
      onClick={() => navigate('/trips/new')}
    >
      <span className="plan-btn__text">Plan a Trip</span>
      <Plus size={20} />
    </button>
  );
}
