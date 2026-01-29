import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth.jsx'
import { ThreeBackground } from './components/ThreeBackground'
import { Navbar } from './components/Navbar'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { Dashboard } from './pages/Dashboard'
import { CustomersPage } from './pages/CustomersPage'
import { AddCustomerPage } from './pages/AddCustomerPage'
import { CustomerDetailPage } from './pages/CustomerDetailPage'
import { PredictionSimulator } from './pages/PredictionSimulator'

function AppContent() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-dark">
      <ThreeBackground />
      
      {user && <Navbar />}
      
      <div className={user ? "pt-16" : ""}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" />} />
          <Route path="/signup" element={!user ? <SignupPage /> : <Navigate to="/dashboard" />} />
          
          {/* Protected routes */}
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/customers" element={user ? <CustomersPage /> : <Navigate to="/login" />} />
          <Route path="/customers/add" element={user ? <AddCustomerPage /> : <Navigate to="/login" />} />
          <Route path="/customers/:id" element={user ? <CustomerDetailPage /> : <Navigate to="/login" />} />
          <Route path="/simulator" element={user ? <PredictionSimulator /> : <Navigate to="/login" />} />
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
