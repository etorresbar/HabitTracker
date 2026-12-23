import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Login from './Login2'
import Dashboard from './Dashboard'
import ProtectedRoute from './ProtectedRoute'
import Profile from './Profile'
import Categories from './Categories'

import { BrowserRouter, Routes, Route } from 'react-router-dom'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route 
          path="/profile" 
          element={
          <ProtectedRoute> 
            <Profile /> 
          </ProtectedRoute> } 
        />
        <Route 
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard/>
            </ProtectedRoute>
          }
        />
        <Route 
          path="/categories"
          element={
            <ProtectedRoute>
              <Categories/>
            </ProtectedRoute>
          }
        />
        </Routes>
    </BrowserRouter>
  </StrictMode>,
)
