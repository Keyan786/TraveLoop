import { useState, useEffect } from 'react';
import Sidebar from '../components/dashboard/Sidebar';
import WelcomeHeader from '../components/dashboard/WelcomeHeader';
import StatsCards from '../components/dashboard/StatsCards';
import RecentTrips from '../components/dashboard/RecentTrips';
import RecommendedDestinations from '../components/dashboard/RecommendedDestinations';
import BudgetOverview from '../components/dashboard/BudgetOverview';
import PlanNewTripButton from '../components/dashboard/PlanNewTripButton';
import './DashboardPage.css';

const API_URL = 'http://localhost:5000/api';

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [trips, setTrips] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingTrips, setLoadingTrips] = useState(true);

  useEffect(() => {
    fetchTrips();
    fetchStats();
  }, []);

  const fetchTrips = async () => {
    try {
      const token = localStorage.getItem('traveloop_token');
      const res = await fetch(`${API_URL}/trips`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTrips(data.trips);
      }
    } catch (err) {
      console.error('Failed to fetch trips:', err);
    } finally {
      setLoadingTrips(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('traveloop_token');
      const res = await fetch(`${API_URL}/stats/overview`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  return (
    <div className="dashboard">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} />
      <main className="dashboard__main">
        <WelcomeHeader onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <StatsCards stats={stats} />
        <RecentTrips trips={trips} loading={loadingTrips} />
        <div className="dashboard__bottom-row">
          <div className="dashboard__destinations">
            <RecommendedDestinations />
          </div>
          <div className="dashboard__budget">
            <BudgetOverview stats={stats} />
          </div>
        </div>
      </main>
      <PlanNewTripButton />
    </div>
  );
}
