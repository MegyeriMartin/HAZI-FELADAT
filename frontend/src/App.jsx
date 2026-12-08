import './App.css'
import TermekLista from './components/TermekLista'
import LoginForm from './components/LoginForm'
import RegForm from './components/RegForm'
import UserForm from './components/UserForm'
import Home from './components/Home'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import MultiForm from './components/MultiForm'
import AdminPage from './components/AdminPage'
import TestForm from './components/TestForm'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import { CartProvider } from './contexts/CartContext'
import UserProfile from './components/UserProfile'
import { AuthProvider } from './contexts/AuthContext'
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute'

function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <Router>
          <AuthProvider>
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route element={<GuestRoute />}>
                <Route path="/reg" element={<RegForm />} />
                <Route path="/register" element={<Navigate to="/reg" replace />} />
                <Route path="/login" element={<LoginForm />} />
              </Route>
              <Route element={<ProtectedRoute />}>
                <Route path="/profil" element={<UserProfile />} />
                <Route path="/profile" element={<Navigate to="/profil" replace />} />
              </Route>
              <Route path="/user" element={<UserForm />} />
              <Route path="/multi-form" element={<MultiForm />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/test" element={<TestForm />} />
            </Routes>
            <Footer />
          </AuthProvider>
        </Router>
      </CartProvider>
    </ThemeProvider>
  )
}

export default App
