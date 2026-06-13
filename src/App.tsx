import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LoginPages from './pages/Login/login'
import RegisterPage from './pages/Login/Register/Register'

import './App.css'
import ForgotPasswordPage from './pages/Login/ForgotPassword/forgotPassword'
import Layout from './pages/main Pages/Layout/Layout'
import Home from './pages/main Pages/Home/home'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/admin-page" element={<Layout />} />
        <Route path="/portal-page" element={<Home />} />
        <Route path="/login" element={<LoginPages />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
