import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { ToastContainer } from 'react-toastify'
import Login from './auth/Login'
import Register from './auth/Register'
import VerifyEmail from './auth/VerifyEmail'
import ForgotPassword from './auth/ForgotPassword'
import ResetPassword from './auth/ResetPassword'
import BusinessApp from './businessapp/BusinessApp'

// ADMIN
import AdminLayout from './admin/AdminLayout'
import RefundMtn from './admin/RefundMtn'
import RefundFedaPay from './admin/RefundFedaPay'
import RefundAll from './admin/RefundAll'
import UserAccount from './admin/UserAccount'
import UserAccounts from './admin/UserAccounts'
import UserCGU from './admin/UserCgu'
import GetAllPayments from './admin/AllPayments'
import VisitTracker from './admin/VisitTracker'
import AnalyticsTracker from './admin/AnalyticsTracker'
import HomePage from './pages/HomePage'
import PaymentProcessing from './pages/PaymentProcessing'
import PaymentError from './pages/PaymentProcessing'
// SESSION EXPIRÉE
import SessionExpiree from './auth/SessionExpiree'
import AvdSimulator from './businessapp/AVDSimulator' // ou SimulatorPage.jsx
import ContactForm from './businessapp/ContactForm'
import FreeContactForm from './businessapp/FreeContactForm'

// CALLBACK MTN
import MtnCallback from './businessapp/components/MtnCallback'

export default function App() {
  return (
    <BrowserRouter>
      <AnalyticsTracker />
      <ToastContainer />
      <Routes>
        {/* HOME */}
        <Route path='/' element={<HomePage />} />
        {/* CONTACT FORM */}
        <Route path='/contact' element={<ContactForm />} />
        <Route path='/free-contact' element={<FreeContactForm />} />
        {/* AUTH */}
        {/* SIMULATEUR */}
        <Route path='/avd-simulator' element={<AvdSimulator />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path='/verify-email' element={<VerifyEmail />} />
        <Route path='/forgot-password' element={<ForgotPassword />} />
        <Route path='/reset-password' element={<ResetPassword />} />

        {/* BUSINESS APP */}
        <Route path='/businessapp' element={<BusinessApp />} />
        {/* BUSINESS APP */}
        <Route path='/payment-processing' element={<PaymentProcessing />} />
        <Route path='/payment-error' element={<PaymentError />} />
        {/* CALLBACK MTN */}
        <Route path='/mtn/callback' element={<MtnCallback />} />
        {/* SESSION */}
        <Route path='/session-expiree' element={<SessionExpiree />} />
        {/* ADMIN */}
        <Route path='/admin' element={<AdminLayout />} />
        <Route path='/admin/refund-mtn' element={<RefundMtn />} />
        <Route path='/admin/refund-fedapay' element={<RefundFedaPay />} />
        <Route path='/admin/refund-all' element={<RefundAll />} />
        <Route path='/admin/user-account' element={<UserAccount />} />
        <Route path='/admin/user-accounts' element={<UserAccounts />} />
        <Route path='/admin/user-cgu' element={<UserCGU />} />
        <Route path='/admin/payments' element={<GetAllPayments />} />
        <Route path='/admin/visit-tracker' element={<VisitTracker />} />
      </Routes>
    </BrowserRouter>
  )
}
