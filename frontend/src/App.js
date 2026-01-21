import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Reports from './pages/Reports';
import Support from './pages/Support';
import Profile from './pages/Profile';
import BrowseFreelancers from './pages/BrowseFreelancers';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Placeholder pages
const ClientDashboard = () => <h2>Client Dashboard (Protected)</h2>;
const FreelancerDashboard = () => <h2>Freelancer Dashboard (Protected)</h2>;
const TaskBoard = React.lazy(() => import('./pages/TasksBoard'));

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <NotificationProvider>
          <Router>
            <div className="min-h-screen bg-slate-50 flex flex-col">
              <Navbar />
              
              <main className="flex-1">
                <Routes>
                  <Route path='/' element={<Home />} />
                  <Route path='/login' element={<Login />} />
                  <Route path='/register' element={<Register />} />
                  <Route path='/reports' element={<PrivateRoute><Reports /></PrivateRoute>} />
                  <Route path='/support' element={<Support />} />
                  <Route path='/profile' element={<PrivateRoute><Profile /></PrivateRoute>} />
                  <Route path='/profile/:userId' element={<PrivateRoute><Profile /></PrivateRoute>} />
                  <Route path='/freelancers' element={<PrivateRoute><BrowseFreelancers /></PrivateRoute>} />

                  <Route path='/dashboard/client' element={<PrivateRoute roleRequired={1}><ClientDashboard /></PrivateRoute>} />
                  <Route path='/dashboard/freelancer' element={<PrivateRoute roleRequired={0}><FreelancerDashboard /></PrivateRoute>} />

                  <Route path='/tasks' element={<PrivateRoute><React.Suspense fallback={<div>Loading...</div>}><TaskBoard /></React.Suspense></PrivateRoute>} />
                </Routes>
              </main>
              
              <Footer />
            </div>
          </Router>
        </NotificationProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
