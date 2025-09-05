import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { AuthProvider } from './contexts/AuthContext'
import Login from './components/Login'
import Demo from './pages/Demo'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import Connectors from './pages/Connectors'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

  if (!googleClientId && window.location.pathname !== '/demo') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Configuration Required</h2>
          <p className="text-gray-700 mb-4">
            Please set up your Google OAuth Client ID in the environment variables.
          </p>
          <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600 mb-6">
            <li>Copy <code className="bg-gray-100 px-1 py-0.5 rounded">.env.example</code> to <code className="bg-gray-100 px-1 py-0.5 rounded">.env</code></li>
            <li>Add your Google Client ID from the Google Cloud Console</li>
            <li>Restart the development server</li>
          </ol>
          <a
            href="/demo"
            className="block w-full text-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Continue to Demo Mode
          </a>
        </div>
      </div>
    )
  }

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/demo" element={<Demo />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/connectors"
              element={
                <ProtectedRoute>
                  <Connectors />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </GoogleOAuthProvider>
  )
}

export default App