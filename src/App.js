import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientDashboard from './pages/PatientDashboard';
import Screening from './pages/Screening';

// Protection des routes
const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div style={styles.loading}>Chargement...</div>;
  
  if (!user) return <Navigate to="/" />;
  
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'doctor' ? '/doctor' : '/patient'} />;
  }
  
  return children;
};

const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) return <div style={styles.loading}>Chargement...</div>;

  return (
    <Routes>
      <Route 
        path="/" 
        element={user ? <Navigate to={user.role === 'doctor' ? '/doctor' : '/patient'} /> : <Login />} 
      />
      <Route 
        path="/doctor" 
        element={
          <PrivateRoute role="doctor">
            <DoctorDashboard />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/patient" 
        element={
          <PrivateRoute role="patient">
            <PatientDashboard />
          </PrivateRoute>
        } 
      />
      <Route path="/register" element={<Register />} />
      <Route path="/screening" element={<Screening />} />
    </Routes>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
};

const styles = {
  loading: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    color: '#718096',
  },
};

export default App;