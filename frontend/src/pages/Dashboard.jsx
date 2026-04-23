import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/');
    }
  }, [user, loading, navigate]);

  if (loading || !user) return <div className="container"><h1>Loading...</h1></div>;

  return (
    <div className="container">
      <h1>Dashboard</h1>
      <p className="subtitle">Your secure session is active across all ports.</p>

      <div className="dashboard-info">
        <div className="info-item">
          <span>Email</span>
          <span>{user.email}</span>
        </div>
        <div className="info-item">
          <span>Status</span>
          <span className="status-badge">Active Session</span>
        </div>
        <div className="info-item">
          <span>Current Port</span>
          <span>{window.location.port}</span>
        </div>
      </div>

      <button onClick={logout} className="logout-btn">
        Logout from All Ports
      </button>

      <p style={{ marginTop: '24px', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Try logging out from port 3000/3001 and watch this tab.
      </p>
    </div>
  );
};

export default Dashboard;
