import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from './layouts/AuthLayout';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Timekeeping from './pages/Timekeeping';
import Payroll from './pages/Payroll';
import AnnualLeave from './pages/AnnualLeave';
import Profile from './pages/Profile';
import Holidays from './pages/Holidays';
import BonusVoucher from './pages/BonusVoucher';
import CompanyAnniversaryBonus from './pages/CompanyAnniversaryBonus';
import Feedback from './pages/Feedback';
import Documents from './pages/Documents';
import Training from './pages/Training';
import Health from './pages/Health';
import ChangePassword from './pages/ChangePassword';
import ThemeToggle from './components/ui/theme-toggle';
import ScrollToTop from './components/ScrollToTop';
import { Toaster } from 'sonner';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Auth Layout - Pages before login */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/changepass" element={<ChangePassword />} />
        </Route>

        {/* Main Layout - Pages after login */}
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/timekeeping" element={<Timekeeping />} />
          <Route path="/payroll" element={<Payroll />} />
          <Route path="/annual-leave" element={<AnnualLeave />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/holidays" element={<Holidays />} />
          <Route path="/bonus-voucher" element={<BonusVoucher />} />
          <Route path="/company-anniversary-bonus" element={<CompanyAnniversaryBonus />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/training" element={<Training />} />
          <Route path="/health" element={<Health />} />
        </Route>

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
      <ThemeToggle />
      <Toaster position="bottom-right" richColors />
    </BrowserRouter>
  );
}

export default App;
