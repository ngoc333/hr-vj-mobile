import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { format } from 'date-fns';
import { Button, buttonVariants } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, ChevronDownIcon } from 'lucide-react';
// @ts-ignore
import { changePasswordApi } from '@/services/api';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

const passwordValidation = Yup.string()
  .required('Vui lòng nhập mật khẩu mới')
  .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
  .matches(/[A-Z]/, 'Mật khẩu phải có ít nhất 1 chữ hoa')
  .matches(/[a-z]/, 'Mật khẩu phải có ít nhất 1 chữ thường')
  .matches(/[0-9]/, 'Mật khẩu phải có ít nhất 1 số')
  .matches(/[^A-Za-z0-9]/, 'Mật khẩu phải có ít nhất 1 ký tự đặc biệt');

// Create validation schema dynamically based on whether coming from ForgotPassword
const createValidationSchema = (fromForgotPassword: boolean) => {
  return Yup.object({
    newPassword: passwordValidation,
    confirmPassword: Yup.string()
      .required('Vui lòng nhập lại mật khẩu')
      .oneOf([Yup.ref('newPassword')], 'Mật khẩu nhập lại không khớp'),
    birthday: fromForgotPassword
      ? Yup.date().nullable()
      : Yup.date()
          .required('Vui lòng chọn ngày sinh')
          .typeError('Vui lòng chọn ngày sinh hợp lệ'),
    idCard: fromForgotPassword
      ? Yup.string().nullable()
      : Yup.string()
          .required('Vui lòng nhập số CMND/CCCD')
          .min(9, 'Số CMND/CCCD phải có ít nhất 9 ký tự')
          .max(12, 'Số CMND/CCCD không được quá 12 ký tự'),
    phoneNumber: Yup.string()
      .required('Vui lòng nhập số điện thoại')
      .matches(/^[0-9]{10,11}$/, 'Số điện thoại không hợp lệ'),
  });
};

export default function ChangePassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [submitError, setSubmitError] = useState('');
  const [submitErrorDetail, setSubmitErrorDetail] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [autoLoginData, setAutoLoginData] = useState<{ username: string; password: string } | null>(null);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [birthdayDate, setBirthdayDate] = useState<Date | undefined>(undefined);
  const [calendarOpen, setCalendarOpen] = useState(false);
  // @ts-ignore
  const { login } = useAuth();

  // Get username and oldPassword from location state, fallback to sessionStorage
  const username = location.state?.username || sessionStorage.getItem('changePasswordUsername') || '';
  const oldPassword = location.state?.oldPassword || sessionStorage.getItem('changePasswordOldPassword') || '';
  const fromForgotPassword = location.state?.fromForgotPassword || false;
  const birthdayFromForgot = location.state?.birthday || '';
  const idCardFromForgot = location.state?.idCard || '';

  // Save to sessionStorage to persist across page reloads
  useEffect(() => {
    if (location.state?.username) {
      sessionStorage.setItem('changePasswordUsername', location.state.username);
    }
    if (location.state?.oldPassword) {
      sessionStorage.setItem('changePasswordOldPassword', location.state.oldPassword);
    }
    if (location.state?.fromForgotPassword) {
      // Coming from ForgotPassword - save flag and data
      sessionStorage.setItem('fromForgotPassword', 'true');
      if (location.state?.birthday) {
        sessionStorage.setItem('changePasswordBirthday', location.state.birthday);
      }
      if (location.state?.idCard) {
        sessionStorage.setItem('changePasswordIdCard', location.state.idCard);
      }
    } else {
      // Coming from Login - clear ForgotPassword flags to show all fields
      sessionStorage.removeItem('fromForgotPassword');
      sessionStorage.removeItem('changePasswordBirthday');
      sessionStorage.removeItem('changePasswordIdCard');
    }
  }, [location.state]);

  // Helper function to convert YYYYMMDD string to Date
  const parseBirthdayString = (birthdayStr: string): Date | undefined => {
    if (!birthdayStr || birthdayStr.length !== 8) return undefined;
    const year = parseInt(birthdayStr.substring(0, 4));
    const month = parseInt(birthdayStr.substring(4, 6)) - 1; // Month is 0-indexed
    const day = parseInt(birthdayStr.substring(6, 8));
    return new Date(year, month, day);
  };

  // Helper function to convert Date to YYYYMMDD string
  const formatDateToYYYYMMDD = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  };

  // Initialize birthday date from string (from ForgotPassword or sessionStorage)
  useEffect(() => {
    const storedBirthday = sessionStorage.getItem('changePasswordBirthday') || birthdayFromForgot;
    const storedIdCard = sessionStorage.getItem('changePasswordIdCard') || idCardFromForgot;
    
    if (storedBirthday) {
      const parsedDate = parseBirthdayString(storedBirthday);
      if (parsedDate) {
        setBirthdayDate(parsedDate);
        formik.setFieldValue('birthday', parsedDate);
      }
    }
    
    if (storedIdCard) {
      formik.setFieldValue('idCard', storedIdCard);
    }
  }, [birthdayFromForgot, idCardFromForgot]);

  // Get initial values from ForgotPassword if available
  const getInitialBirthday = (): Date => {
    const storedBirthday = sessionStorage.getItem('changePasswordBirthday') || birthdayFromForgot;
    if (storedBirthday) {
      const parsedDate = parseBirthdayString(storedBirthday);
      if (parsedDate) return parsedDate;
    }
    return new Date();
  };

  const getInitialIdCard = (): string => {
    return sessionStorage.getItem('changePasswordIdCard') || idCardFromForgot || '';
  };

  // Check if coming from ForgotPassword (from state or sessionStorage)
  const isFromForgotPassword = fromForgotPassword || sessionStorage.getItem('fromForgotPassword') === 'true';

  const formik = useFormik({
    initialValues: {
      newPassword: '',
      confirmPassword: '',
      birthday: getInitialBirthday(),
      idCard: getInitialIdCard(),
      phoneNumber: '',
    },
    validationSchema: createValidationSchema(isFromForgotPassword),
    onSubmit: async (values, { setSubmitting }) => {
      console.log('Formik onSubmit called with values:', values);
      try {
        setSubmitError('');
        setSubmitErrorDetail(null);

        // Check if new password is different from old password
        if (oldPassword && values.newPassword === oldPassword) {
          setSubmitError('Mật khẩu mới không được trùng với mật khẩu cũ');
          setSubmitErrorDetail(null);
          setSubmitting(false);
          return;
        }

        // Validate username
        if (!username) {
          setSubmitError('Không tìm thấy thông tin tài khoản');
          setSubmitErrorDetail(null);
          setSubmitting(false);
          return;
        }

        // Format birthday to YYYYMMDD format
        const birthday = formatDateToYYYYMMDD(values.birthday as Date);

        // Call API to change password
        console.log('Calling changePasswordApi with:', {
          username: username,
          password: '***',
          birthday,
          idCard: values.idCard,
          phone: values.phoneNumber,
          role: "0",
          systemId: "HR_MOBILE"
        });

        const result = await changePasswordApi(
          username,
          values.newPassword,
          birthday,
          values.idCard,
          values.phoneNumber,
          "0",
          "HR_MOBILE"
        );

        console.log('changePasswordApi result:', result);

        if (result && result.success) {
          // Clear sessionStorage
          sessionStorage.removeItem('changePasswordUsername');
          sessionStorage.removeItem('changePasswordOldPassword');
          sessionStorage.removeItem('fromForgotPassword');
          sessionStorage.removeItem('changePasswordBirthday');
          sessionStorage.removeItem('changePasswordIdCard');
          
          // Update saved password if savedCardNumber exists and matches username
          // This ensures the saved password is always updated when user changes password
          const savedCardNumber = localStorage.getItem('savedCardNumber');
          if (savedCardNumber === username) {
            localStorage.setItem('savedPassword', values.newPassword);
          }
          
          setSubmitting(false);
          
          // Show toast and start countdown
          setShowToast(true);
          setCountdown(3);
          setAutoLoginData({ username, password: values.newPassword });
        } else {
          // Use code as main error message, message as description
          const errorCode = result?.code || '';
          const errorMessage = result?.message || 'Có lỗi xảy ra khi cập nhật mật khẩu';
          const errorMsg = errorCode || errorMessage;
          console.log('API returned error:', result);
          setSubmitError(errorMsg);
          setSubmitErrorDetail(errorMessage && errorCode ? errorMessage : null);
          setSubmitting(false);
        }
      } catch (error: any) {
        console.error('Update password error:', error);
        console.error('Error response:', error.response);
        console.error('Error response data:', error.response?.data);
        const errorResponse = error.response?.data;
        const errorCode = errorResponse?.code || '';
        const errorMessage = errorResponse?.message || error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.';
        const errorMsg = errorCode || errorMessage;
        setSubmitError(errorMsg);
        setSubmitErrorDetail(errorMessage && errorCode ? errorMessage : null);
        setSubmitting(false);
      }
    },
  });

  // Auto login function
  const handleAutoLogin = useCallback(async (loginUsername: string, loginPassword: string) => {
    try {
      setShowToast(false);
      const loginResult = await login(loginUsername, loginPassword);
      
      if (loginResult && loginResult.success) {
        // Update saved password if savedCardNumber exists (user had rememberMe checked)
        // This ensures password is updated even if it wasn't updated before auto login
        const savedCardNumber = localStorage.getItem('savedCardNumber');
        if (savedCardNumber === loginUsername) {
          localStorage.setItem('savedPassword', loginPassword);
        }
        
        // Login successful, redirect to dashboard
        navigate('/dashboard', { replace: true });
      } else {
        // Login failed, redirect to login page with error
        navigate('/login', { 
          replace: true,
          state: { 
            loginError: loginResult?.message || 'Đăng nhập tự động thất bại. Vui lòng đăng nhập lại.' 
          }
        });
      }
    } catch (error: any) {
      console.error('Auto login error:', error);
      navigate('/login', { 
        replace: true,
        state: { 
          loginError: 'Đăng nhập tự động thất bại. Vui lòng đăng nhập lại.' 
        }
      });
    }
  }, [login, navigate]);

  // Handle countdown and auto login
  useEffect(() => {
    if (showToast && autoLoginData) {
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            handleAutoLogin(autoLoginData.username, autoLoginData.password);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [showToast, autoLoginData, handleAutoLogin]);

  // Redirect to login if no username provided (only on mount, not on every username change)
  useEffect(() => {
    const storedUsername = sessionStorage.getItem('changePasswordUsername');
    if (!username && !storedUsername) {
      navigate('/login', { replace: true });
    }
  }, []); // Empty dependency array - only run on mount

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/20 dark:bg-black/40">
          <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg shadow-lg p-4 max-w-md w-full mx-4 flex items-center gap-3 animate-in fade-in zoom-in">
            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-green-900 dark:text-green-100">
                Đổi mật khẩu thành công!
              </p>
              <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                Bạn sẽ tự động đăng nhập sau {countdown} giây...
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md dark:shadow-gray-900/50 p-8 w-full max-w-md transition-colors duration-200">
        {/* Header with back button */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => {
              // Clear all sessionStorage related to ForgotPassword when going back
              sessionStorage.removeItem('fromForgotPassword');
              sessionStorage.removeItem('changePasswordBirthday');
              sessionStorage.removeItem('changePasswordIdCard');
              navigate('/login');
            }}
            className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span>Quay lại đăng nhập</span>
          </button>
        </div>

        {/* Phần hướng dẫn */}
        <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
          <p className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">Vui lòng nhập mật khẩu mới</p>
          <p className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-2">Lưu ý:</p>
          <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1 list-disc list-inside">
            <li>Tạo mật khẩu mới <strong>"KHÔNG TRÙNG"</strong> với <strong>"MẬT KHẨU CŨ"</strong> đăng nhập lần đầu tiên</li>
            <li>Mật khẩu mới phải thỏa yêu cầu sau đây:</li>
            <li className="ml-4">- Độ dài 8 kí tự (bao gồm chữ hoa, chữ thường, số và kí tự đặc biệt.)</li>
            <li>Những thông tin quan trọng <strong>CCCD/CMND</strong> và <strong>Số điện thoại</strong> cần được <strong>"CẬP NHẬT CHÍNH XÁC"</strong> với thông tin đã đăng kí với bộ phận nhân sự</li>
            <li>Không để trống những thông tin có dấu (*)</li>
          </ul>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 italic">
            **Rất mong người dùng thao tác theo các bước để tránh trường hợp cập nhật lại nhiều lần gây mất thời gian. Cảm ơn
          </p>
        </div>

        <form 
          onSubmit={(e) => {
            e.preventDefault();
            formik.handleSubmit(e);
          }}
          className="space-y-4"
          noValidate
        >
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
              Mật khẩu mới <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="newPassword"
                name="newPassword"
                type={showNewPassword ? "text" : "password"}
                value={formik.values.newPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-4 py-2 pr-10 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  formik.touched.newPassword && formik.errors.newPassword
                    ? 'border-red-500 dark:border-red-500'
                    : ''
                }`}
                placeholder="Nhập mật khẩu mới"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none"
              >
                {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {formik.touched.newPassword && formik.errors.newPassword && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">{formik.errors.newPassword}</p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
              Nhập lại mật khẩu mới <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={formik.values.confirmPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-4 py-2 pr-10 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  formik.touched.confirmPassword && formik.errors.confirmPassword
                    ? 'border-red-500 dark:border-red-500'
                    : ''
                }`}
                placeholder="Nhập lại mật khẩu mới"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {formik.touched.confirmPassword && formik.errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">{formik.errors.confirmPassword}</p>
            )}
          </div>

          {/* Hide birthday field if coming from ForgotPassword */}
          {!(fromForgotPassword || sessionStorage.getItem('fromForgotPassword') === 'true') && (
          <div>
            <label htmlFor="birthday" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
              Ngày sinh <span className="text-red-500">*</span>
            </label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  id="birthday"
                  name="birthday"
                  onBlur={formik.handleBlur}
                  className={cn(
                    "w-full px-4 py-2 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-left justify-between font-normal flex items-center",
                    !birthdayDate && "text-gray-400 dark:text-gray-500",
                    formik.touched.birthday && formik.errors.birthday
                      ? 'border-red-500 dark:border-red-500'
                      : ''
                  )}
                >
                  <span>
                    {birthdayDate ? format(birthdayDate, "dd/MM/yyyy") : "Chọn ngày sinh"}
                  </span>
                  <ChevronDownIcon className="h-4 w-4 opacity-50" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-4 shadow-xl border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800" align="start">
                <style>{`
                  .rdp-caption_dropdowns label {
                    display: none !important;
                  }
                  .rdp-caption_dropdowns span:has(+ select) {
                    display: none !important;
                  }
                `}</style>
                <Calendar
                  mode="single"
                  selected={birthdayDate}
                  captionLayout="dropdown-buttons"
                  onSelect={(date) => {
                    setBirthdayDate(date);
                    if (date) {
                      formik.setFieldValue('birthday', date);
                    }
                    setCalendarOpen(false);
                  }}
                  disabled={(date) => {
                    const today = new Date();
                    today.setHours(23, 59, 59, 999);
                    const minDate = new Date('1900-01-01');
                    return date > today || date < minDate;
                  }}
                  initialFocus
                  fromYear={1900}
                  toYear={new Date().getFullYear()}
                  classNames={{
                    months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                    month: "space-y-2",
                    caption: "flex justify-center items-center mb-2 px-0.5",
                    caption_label: "hidden",
                    caption_dropdowns: "flex items-center gap-1.5 [&_label]:hidden [&_span:has(+_select)]:hidden",
                    dropdown: "h-6 px-1.5 text-xs font-medium border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors",
                    dropdown_month: "h-6 px-1.5 text-xs font-medium rounded bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors min-w-[65px]",
                    dropdown_year: "h-6 px-1.5 text-xs font-medium rounded bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors min-w-[60px]",
                    dropdown_icon: "text-gray-400 dark:text-gray-500 text-xs",
                    nav: "hidden",
                    nav_button: "hidden",
                    nav_button_previous: "hidden",
                    nav_button_next: "hidden",
                    table: "w-full border-collapse",
                    head_row: "flex mb-1",
                    head_cell:
                      "text-gray-500 dark:text-gray-400 rounded-md w-8 font-medium text-[10px] uppercase tracking-wider",
                    row: "flex w-full mt-0.5",
                    cell: "h-8 w-8 text-center text-xs p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                    day: cn(
                      buttonVariants({ variant: "ghost" }),
                      "h-8 w-8 p-0 font-normal text-xs aria-selected:opacity-100 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
                    ),
                    day_range_end: "day-range-end",
                    day_selected:
                      "bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white rounded-md font-medium",
                    day_today: "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-semibold",
                    day_outside:
                      "day-outside text-gray-300 dark:text-gray-600 opacity-40 aria-selected:bg-gray-100 dark:aria-selected:bg-gray-700 aria-selected:text-gray-300 dark:aria-selected:text-gray-400 aria-selected:opacity-30",
                    day_disabled: "text-gray-200 dark:text-gray-700 opacity-30 cursor-not-allowed hover:bg-transparent",
                    day_range_middle:
                      "aria-selected:bg-gray-100 dark:aria-selected:bg-gray-700 aria-selected:text-gray-900 dark:aria-selected:text-gray-100",
                    day_hidden: "invisible",
                  }}
                />
              </PopoverContent>
            </Popover>
            {formik.touched.birthday && formik.errors.birthday && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">
                {typeof formik.errors.birthday === 'string' ? formik.errors.birthday : 'Vui lòng chọn ngày sinh'}
              </p>
            )}
          </div>
          )}

          {/* Hide idCard field if coming from ForgotPassword */}
          {!(fromForgotPassword || sessionStorage.getItem('fromForgotPassword') === 'true') && (
          <div>
            <label htmlFor="idCard" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
              CMND/CCCD <span className="text-red-500">*</span>
            </label>
            <input
              id="idCard"
              name="idCard"
              type="tel"
              maxLength={12}
              value={formik.values.idCard}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full px-4 py-2 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                formik.touched.idCard && formik.errors.idCard
                  ? 'border-red-500 dark:border-red-500'
                  : ''
              }`}
              placeholder="Nhập số CMND/CCCD"
            />
            {formik.touched.idCard && formik.errors.idCard && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">{formik.errors.idCard}</p>
            )}
          </div>
          )}

          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
              Số điện thoại <span className="text-red-500">*</span>
            </label>
            <input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              maxLength={11}
              value={formik.values.phoneNumber}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full px-4 py-2 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                formik.touched.phoneNumber && formik.errors.phoneNumber
                  ? 'border-red-500 dark:border-red-500'
                  : ''
              }`}
              placeholder="Nhập số điện thoại"
            />
            {formik.touched.phoneNumber && formik.errors.phoneNumber && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">{formik.errors.phoneNumber}</p>
            )}
          </div>

          {submitError && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-2xl text-sm">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold">{submitError}</p>
                  {submitErrorDetail && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1">{submitErrorDetail}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                // Clear all sessionStorage related to ForgotPassword when canceling
                sessionStorage.removeItem('fromForgotPassword');
                sessionStorage.removeItem('changePasswordBirthday');
                sessionStorage.removeItem('changePasswordIdCard');
                navigate('/login');
              }}
              className="flex-1"
              disabled={formik.isSubmitting}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white transition-colors duration-200"
              disabled={formik.isSubmitting}
            >
              {formik.isSubmitting ? 'Đang xử lý...' : 'Xác nhận'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
