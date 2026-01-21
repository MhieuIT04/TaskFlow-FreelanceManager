import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

// roleRequired: 0 = Freelancer, 1 = Client, or undefined for any authenticated user
export default function PrivateRoute({ children, roleRequired }) {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (roleRequired !== undefined && user.role !== roleRequired) return <Navigate to="/" />;
  return children;
}
