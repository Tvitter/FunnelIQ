/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { useAuthStore } from './store';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { Dashboard } from './pages/Dashboard';
import { CampaignDetails } from './pages/CampaignDetails';
import { RealTimeMonitor } from './pages/RealTimeMonitor';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';
import { Loader2 } from 'lucide-react';

export default function App() {
  const { user, role, loading, setUser, setRole, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        
        // Fetch or create user profile
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          setRole(userDoc.data().role);
        } else {
          // Default role for new users (except the bootstrapped admin)
          const defaultRole = firebaseUser.email === 'tvishamathur2003@gmail.com' ? 'admin' : 'viewer';
          await setDoc(userDocRef, {
            email: firebaseUser.email,
            role: defaultRole,
            createdAt: serverTimestamp(),
          });
          setRole(defaultRole);
        }
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setRole, setLoading]);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<ProtectedRoute user={user}><Dashboard /></ProtectedRoute>} />
          <Route path="/campaign/:id" element={<ProtectedRoute user={user}><CampaignDetails /></ProtectedRoute>} />
          <Route path="/monitor" element={<ProtectedRoute user={user}><RealTimeMonitor /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute user={user}><Reports /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute user={user}><Settings /></ProtectedRoute>} />
        </Route>
      </Routes>
    </Router>
  );
}

function ProtectedRoute({ user, children }: { user: any; children: React.ReactNode }) {
  if (!user) return <Navigate to="/" />;
  return <>{children}</>;
}
