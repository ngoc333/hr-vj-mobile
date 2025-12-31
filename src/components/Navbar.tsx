import { useNavigate, useLocation } from 'react-router-dom';
import { User, LogOut, ArrowLeft, KeyRound, Eye, EyeOff, CheckCircle2, Menu, Home, Heart } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { updatePasswordNavbarApi } from '@/services/api';
// @ts-ignore
import { useNavbarBack } from '@/contexts/NavbarBackContext';
import OnlineUser from './OnlineUser';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import logoDark from '@/assets/logo_dark.png';
const passwordValidation = Yup.string()
  .required('Vui lòng nhập mật khẩu')
  .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
  .matches(/[A-Z]/, 'Mật khẩu phải có ít nhất 1 chữ hoa')
  .matches(/[a-z]/, 'Mật khẩu phải có ít nhất 1 chữ thường')
  .matches(/[0-9]/, 'Mật khẩu phải có ít nhất 1 số')
  .matches(/[^A-Za-z0-9]/, 'Mật khẩu phải có ít nhất 1 ký tự đặc biệt');

const changePasswordSchema = Yup.object({
  oldPassword: Yup.string()
    .required('Vui lòng nhập mật khẩu cũ'),
  newPassword: passwordValidation,
  confirmPassword: Yup.string()
    .required('Vui lòng nhập lại mật khẩu mới')
    .oneOf([Yup.ref('newPassword')], 'Mật khẩu nhập lại không khớp'),
});

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutMenu, setShowLogoutMenu] = useState(false);
  const [showChangePasswordDialog, setShowChangePasswordDialog] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changePasswordError, setChangePasswordError] = useState('');
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [showBackPopover, setShowBackPopover] = useState(false);
  const isDashboard = location.pathname === '/dashboard';
  const prevPathnameRef = useRef(location.pathname);
  // @ts-ignore
  const { avatar, logout, user } = useAuth();
  // @ts-ignore
  const { backConfig } = useNavbarBack();
  const backPopoverRef = useRef<HTMLDivElement>(null);

  // Detect navigation from dashboard to other pages
  useEffect(() => {
    const prevPathname = prevPathnameRef.current;
    const currentPathname = location.pathname;
    
    // Only trigger animation when navigating from dashboard to other pages
    if (prevPathname === '/dashboard' && currentPathname !== '/dashboard') {
      setShouldAnimate(true);
      // Reset animation after it completes
      const timer = setTimeout(() => {
        setShouldAnimate(false);
      }, 600); // Animation duration
      
      // Update ref for next comparison
      prevPathnameRef.current = currentPathname;
      
      return () => clearTimeout(timer);
    } else {
      // Update ref even if no animation
      prevPathnameRef.current = currentPathname;
    }
  }, [location.pathname]);

  const getUserInfo = () => {
    try {
      if (user) {
        if (typeof user === 'string') {
          const parsed = JSON.parse(user);
          return Array.isArray(parsed) ? parsed[0] : parsed;
        }
        return Array.isArray(user) ? user[0] : user;
      }
      return null;
    } catch {
      return null;
    }
  };

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('handleLogout called');
    console.log('logout function:', logout);
    setShowLogoutMenu(false);
    if (logout && typeof logout === 'function') {
      // Pass false to prevent automatic redirect, we'll use navigate instead
      logout(false);
      // Use navigate to avoid page reload
      navigate('/login', { replace: true });
    } else {
      console.error('logout is not a function or is undefined');
      // Fallback: navigate to login if logout function is not available
      navigate('/login', { replace: true });
    }
  };

  const userInfo = getUserInfo();

  const handleBack = () => {
    if (backConfig?.showPopover) {
      setShowBackPopover(!showBackPopover);
    } else if (backConfig?.onBackToMain) {
      // If no popover but onBackToMain exists, call it directly
      backConfig.onBackToMain();
    } else {
      navigate('/dashboard');
    }
  };

  const handleBackToMain = () => {
    setShowBackPopover(false);
    if (backConfig?.onBackToMain) {
      backConfig.onBackToMain();
    } else {
      navigate('/dashboard');
    }
  };

  const handleBackToHealth = () => {
    setShowBackPopover(false);
    if (backConfig?.onBackToHealth) {
      backConfig.onBackToHealth();
    }
  };

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (backPopoverRef.current && !backPopoverRef.current.contains(event.target as Node)) {
        setShowBackPopover(false);
      }
    };

    if (showBackPopover) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showBackPopover]);

  const formik = useFormik({
    initialValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validationSchema: changePasswordSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        setChangePasswordError('');
        
        // Get userId from user context or localStorage
        let userId = '';
        let userArray = null;
        
        // Check if user exists - it might be a string (JSON) or an array
        if (user != null) {
          if (typeof user === 'string') {
            // If user is a JSON string, parse it
            try {
              userArray = JSON.parse(user);
            } catch (e) {
              console.error('Error parsing user string:', e);
            }
          } else if (Array.isArray(user)) {
            // If user is already an array
            userArray = user;
          }
        }
        
        // If we have a valid array, get userId
        if (userArray && Array.isArray(userArray) && userArray.length > 0) {
          userId = userArray[0].USERID || userArray[0].USERNAME || '';
        } else {
          // Fallback to localStorage
          const userStr = localStorage.getItem('user');
          if (userStr) {
            try {
              const parsedUserArray = JSON.parse(userStr);
              if (Array.isArray(parsedUserArray) && parsedUserArray.length > 0) {
                userId = parsedUserArray[0].USERID || parsedUserArray[0].USERNAME || '';
              }
            } catch (e) {
              console.error('Error parsing user from localStorage:', e);
            }
          }
        }

        if (!userId) {
          setChangePasswordError('Không thể lấy thông tin người dùng. Vui lòng đăng nhập lại.');
          setSubmitting(false);
          return;
        }

        const result = await updatePasswordNavbarApi(userId, values.oldPassword, values.newPassword);
        
        if (result && result.success && result.msg_code === 1) {
          // Success
          resetForm();
          setShowChangePasswordDialog(false);
          setShowSuccessToast(true);
          setTimeout(() => {
            setShowSuccessToast(false);
          }, 3000);
        } else {
          // Error
          setChangePasswordError(result?.msg || 'Có lỗi xảy ra khi đổi mật khẩu');
        }
      } catch (error) {
        console.error('Error changing password:', error);
        setChangePasswordError('Có lỗi xảy ra khi đổi mật khẩu. Vui lòng thử lại sau.');
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <nav className="fixed top-0 left-0 right-0 shadow-md z-50" style={{ backgroundColor: '#0f005f' }}>
      <div className="container mx-auto px-4 py-2 flex items-center justify-between">
        {/* Logo or Back Button */}
        {isDashboard ? (
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center hover:opacity-80 transition-opacity"
          >
            <img 
              src={logoDark} 
              alt="Logo" 
              className="h-10 object-contain" 
            />
          </button>
        ) : (
          <div className="relative" ref={backPopoverRef}>
            <button
              onClick={handleBack}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg backdrop-blur-md bg-white/10 dark:bg-black/20 border border-white/20 dark:border-white/10 shadow-lg hover:bg-white/20 dark:hover:bg-black/30 transition-all duration-300"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
              <span 
                className={`font-semibold text-base text-white inline-block ${
                  shouldAnimate ? '' : ''
                }`}
                style={
                  shouldAnimate
                    ? {
                        transformOrigin: 'center center',
                        transformStyle: 'preserve-3d',
                        perspective: '1000px',
                      }
                    : {}
                }
              >
                Quay lại
              </span>
            </button>
            
            {/* Back Popover Menu */}
            {showBackPopover && backConfig?.showPopover && (
              <>
                {/* Overlay */}
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowBackPopover(false)}
                />
                {/* Popover */}
                <div 
                  className="absolute left-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 transition-colors duration-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="py-2">
                    <button
                      onClick={handleBackToMain}
                      className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                    >
                      <Home className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      <span className="text-gray-800 dark:text-gray-200 font-medium">
                        {backConfig.mainLabel || 'Quay về Menu chính'}
                      </span>
                    </button>
                    <button
                      onClick={handleBackToHealth}
                      className="w-full px-4 py-3 flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                    >
                      <Heart className="w-5 h-5 text-red-600 dark:text-red-400" />
                      <span className="text-gray-800 dark:text-gray-200 font-medium">
                        {backConfig.healthLabel || 'Quay về Menu Sức khỏe'}
                      </span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Online Users and Avatar */}
        <div className="flex items-center space-x-4">
          <OnlineUser />
          
          {/* Avatar with dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowLogoutMenu(!showLogoutMenu)}
              className="p-0 hover:bg-white/20 rounded-full transition-colors flex items-center justify-center relative"
            >
              {avatar ? (
                <img 
                  src={avatar} 
                  alt="Avatar" 
                  className="w-10 h-10 rounded-full object-cover border-2 border-white"
                />
              ) : (
                <User className="w-9 h-9 text-white" />
              )}
              {/* Hamburger icon at bottom right */}
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-blue-500 dark:bg-blue-600 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                <Menu className="w-2.5 h-2.5 text-white" />
              </div>
            </button>
            
            {/* Logout dropdown menu */}
            {showLogoutMenu && (
              <>
                {/* Overlay to close menu when clicking outside */}
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowLogoutMenu(false)}
                />
                {/* Dropdown menu */}
                <div 
                  className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 transition-colors duration-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* User Info Section */}
                  {userInfo && (
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-3 mb-3">
                        {/* Avatar */}
                        {avatar ? (
                          <img
                            src={avatar}
                            alt="Avatar"
                            className="w-12 h-12 rounded-full object-cover border-2 border-blue-500"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center border-2 border-blue-500">
                            <User className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                          </div>
                        )}
                        {/* User Name */}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate" style={{ fontFamily: 'Vnihelve, sans-serif' }}>
                            {userInfo.EMP_NAME || userInfo.EMP_NAME_ENG || 'N/A'}
                          </div>
                        </div>
                      </div>
                      {/* User Details */}
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500 dark:text-gray-400 font-medium">Số thẻ:</span>
                          <span className="text-gray-900 dark:text-gray-100 font-semibold">{userInfo.USERID || 'N/A'}</span>
                        </div>
                        {userInfo.JOB_POSITION && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500 dark:text-gray-400 font-medium">Chức vụ:</span>
                            <span className="text-gray-900 dark:text-gray-100 text-right flex-1 ml-2 truncate">{userInfo.JOB_POSITION}</span>
                          </div>
                        )}
                        {userInfo.DEPT_NM && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500 dark:text-gray-400 font-medium">Bộ phận:</span>
                            <span className="text-gray-900 dark:text-gray-100 text-right flex-1 ml-2 truncate">{userInfo.DEPT_NM}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Menu Actions */}
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setShowChangePasswordDialog(true);
                        setShowLogoutMenu(false);
                      }}
                      className="w-full flex items-center space-x-2 px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors rounded-lg"
                    >
                      <KeyRound className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Đổi mật khẩu</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-2 px-4 py-3 text-left hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors rounded-lg"
                    >
                      <LogOut className="w-4 h-4 text-red-600 dark:text-red-400" />
                      <span className="text-sm text-red-600 dark:text-red-400 font-medium">Đăng xuất</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Change Password Dialog */}
      <Dialog open={showChangePasswordDialog} onOpenChange={setShowChangePasswordDialog}>
        <DialogContent className="max-w-sm sm:max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-2xl sm:px-6  rounded-2xl">
          <DialogHeader>
            <DialogTitle>Đổi mật khẩu</DialogTitle>
            <DialogDescription>
              Vui lòng nhập mật khẩu cũ và mật khẩu mới của bạn
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={formik.handleSubmit} className="space-y-4 mt-4">
            {/* Old Password */}
            <div>
              <label htmlFor="oldPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
                Mật khẩu cũ <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="oldPassword"
                  name="oldPassword"
                  type={showOldPassword ? 'text' : 'password'}
                  value={formik.values.oldPassword}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`w-full px-4 py-2 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10 ${
                    formik.touched.oldPassword && formik.errors.oldPassword
                      ? 'border-red-500 dark:border-red-500'
                      : ''
                  }`}
                  placeholder="Nhập mật khẩu cũ"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  {showOldPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {formik.touched.oldPassword && formik.errors.oldPassword && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">{formik.errors.oldPassword}</p>
              )}
            </div>

            {/* New Password */}
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
                Mật khẩu mới <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="newPassword"
                  name="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  value={formik.values.newPassword}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`w-full px-4 py-2 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10 ${
                    formik.touched.newPassword && formik.errors.newPassword
                      ? 'border-red-500 dark:border-red-500'
                      : ''
                  }`}
                  placeholder="Nhập mật khẩu mới"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {formik.touched.newPassword && formik.errors.newPassword && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">{formik.errors.newPassword}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
                Xác nhận mật khẩu mới <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formik.values.confirmPassword}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`w-full px-4 py-2 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10 ${
                    formik.touched.confirmPassword && formik.errors.confirmPassword
                      ? 'border-red-500 dark:border-red-500'
                      : ''
                  }`}
                  placeholder="Nhập lại mật khẩu mới"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">{formik.errors.confirmPassword}</p>
              )}
            </div>

            {/* Error Message */}
            {changePasswordError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                {changePasswordError}
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowChangePasswordDialog(false);
                  formik.resetForm();
                  setChangePasswordError('');
                }}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={formik.isSubmitting}
                style={{ backgroundColor: '#0f005f', color: 'white' }}
              >
                {formik.isSubmitting ? 'Đang xử lý...' : 'Đổi mật khẩu'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed top-20 right-4 z-50 animate-in slide-in-from-top-5">
          <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-100 px-6 py-4 rounded-lg shadow-lg flex items-center space-x-3 min-w-[300px] transition-colors duration-200">
            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
            <span className="font-medium">Đổi mật khẩu thành công!</span>
          </div>
        </div>
      )}
    </nav>
  );
}

