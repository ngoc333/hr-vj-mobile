import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Youtube, Eye, EyeOff } from 'lucide-react';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { SetPasswordDialog } from '@/components/SetPasswordDialog';
// @ts-ignore
import { checkUserExistApi } from '@/services/api';
// @ts-ignore
import { convertVniToUnicode, encryptPassword, decryptPassword } from '@/utils/format';
import logoLight from '@/assets/logo_light.png';
import logoDark from '@/assets/logo_dark.png';

const validationSchema = Yup.object({
  cardNumber: Yup.string()
    .required('Vui lòng nhập số thẻ')
    .min(6, 'Số thẻ phải có ít nhất 6 ký tự'),
  password: Yup.string()
    .required('Vui lòng nhập mật khẩu')
    .min(1, 'Vui lòng nhập mật khẩu'),
  rememberMe: Yup.boolean(),
});

export default function Login() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const navigate = useNavigate();
  // @ts-ignore
  const { login } = useAuth();

  // Detect theme changes
  useEffect(() => {
    const checkTheme = () => {
      const root = document.documentElement;
      const isDark = root.classList.contains('dark');
      setIsDarkMode(isDark);
    };

    // Check initial theme
    checkTheme();

    // Watch for theme changes
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (shouldRedirect) {
      navigate('/dashboard', { replace: true });
    }
  }, [shouldRedirect, navigate]);

  const formik = useFormik({
    initialValues: {
      cardNumber: '',
      password: '',
      rememberMe: true,
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setLoginError('');
        formik.setSubmitting(true);

        const result = await login(values.cardNumber, values.password, values.rememberMe);
        console.log(result);
        if (result && result.success) {
          // Check if account is inactive
          if (result.isInactive) {
            // Handle inactive account if needed
            console.log("Account is inactive");
          }

          // Check if msg_code = 1 (need to change password)
          if (result.msg_code === 1) {
            // Save credentials before navigating to change password page
            if (values.rememberMe) {
              // Encrypt password before saving
              const encryptedPassword = encryptPassword(values.password);
              localStorage.setItem('savedCardNumber', values.cardNumber);
              localStorage.setItem('savedPassword', encryptedPassword);
              localStorage.setItem('rememberMe', 'true');
            } else {
              // Clear saved credentials if rememberMe is false
              localStorage.removeItem('savedCardNumber');
              localStorage.removeItem('savedPassword');
              localStorage.setItem('rememberMe', 'false');
            }
            
            // Navigate to change password page
            navigate('/changepass', {
              state: {
                username: values.cardNumber,
                oldPassword: values.password,
              },
              replace: true
            });
            formik.setSubmitting(false);
            return;
          }

          // Always save credentials when login successful
          if (values.rememberMe) {
            // Encrypt password before saving
            const encryptedPassword = encryptPassword(values.password);
            console.log('Original password:', values.password);
            console.log('Encrypted password:', encryptedPassword);
            localStorage.setItem('savedCardNumber', values.cardNumber);
            localStorage.setItem('savedPassword', encryptedPassword);
            localStorage.setItem('rememberMe', 'true');
          } else {
            // Clear saved credentials if rememberMe is false
            localStorage.removeItem('savedCardNumber');
            localStorage.removeItem('savedPassword');
            localStorage.setItem('rememberMe', 'false');
          }

          // Get user name for welcome message
          let userName = '';
          try {
            // Try to get from result first, then localStorage
            if (result.user) {
              try {
                const userArray = typeof result.user === 'string' ? JSON.parse(result.user) : result.user;
                if (Array.isArray(userArray) && userArray.length > 0) {
                  const rawName = userArray[0].EMP_NAME_ENG || userArray[0].EMP_NAME || '';
                  userName = convertVniToUnicode(rawName);
                }
              } catch (parseError) {
                console.error('Error parsing user from result:', parseError);
              }
            }
            
            // Fallback to localStorage if not found in result
            if (!userName) {
              const userData = localStorage.getItem('user');
              if (userData) {
                const userArray = JSON.parse(userData);
                if (Array.isArray(userArray) && userArray.length > 0) {
                  const rawName = userArray[0].EMP_NAME_ENG || userArray[0].EMP_NAME || '';
                  userName = convertVniToUnicode(rawName);
                }
              }
            }
          } catch (error) {
            console.error('Error getting user name:', error);
          }

          // Show welcome toast
          toast.success('Đăng nhập thành công!', {
            description: userName ? `Chào mừng ${userName}` : 'Chào mừng bạn trở lại',
            duration: 3000,
          });

          // Login successful, redirect to dashboard
          setShouldRedirect(true);
        } else {
          // Login failed, show error message
          // Priority: msg > message > default message
          const errorMsg = result?.msg || result?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.';
          setLoginError(errorMsg);
        }
      } catch (error) {
        console.error('Login error:', error);
        setLoginError('Đã có lỗi xảy ra. Vui lòng thử lại sau.');
      } finally {
        formik.setSubmitting(false);
      }
    },
  });

  // Load saved credentials on mount (after formik is initialized)
  useEffect(() => {
    const loadSavedCredentials = async () => {
      const savedCardNumber = localStorage.getItem('savedCardNumber');
      const savedPassword = localStorage.getItem('savedPassword');
      const savedRememberMe = localStorage.getItem('rememberMe') === 'true';

      if (savedCardNumber && savedPassword && savedRememberMe) {
        // Decrypt password when loading
        const decryptedPassword = decryptPassword(savedPassword);
        formik.setValues({
          cardNumber: savedCardNumber,
          password: decryptedPassword,
          rememberMe: true,
        });
      }
    };

    loadSavedCredentials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {/* Container chính chứa logo và form */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl dark:shadow-gray-900/50 p-8">
        <div className="text-center ">
          <div className="flex items-center justify-center mx-auto ">
            <img 
              src={isDarkMode ? logoDark : logoLight} 
              alt="Logo" 
              className="w-full object-contain transition-opacity duration-300" 
            />
          </div>
        </div>
        <section className="w-full max-w-md mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-2xl p-4 border border-blue-100 dark:border-blue-800">
              <h3 className="text-sm font-bold text-blue-800 dark:text-blue-300 mb-2">Lưu ý quan trọng</h3>
              <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                Mật khẩu lần đầu đăng nhập chính là <span className="font-semibold">"SỐ THẺ"</span> của bạn
              </p>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <button className="bg-red-50 dark:bg-red-900/30 rounded-2xl p-4 border border-red-100 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors flex flex-col items-center justify-center">
                  <Youtube className="w-8 h-8 text-red-600 dark:text-red-400 mb-2" />
                  <span className="text-xs text-red-700 dark:text-red-300 font-medium text-center">Bấm để xem hướng dẫn</span>
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl w-full p-0">
                <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                  <iframe
                    width="100%"
                    height="100%"
                    src="https://www.youtube.com/embed/7wVbo9McrK4"
                    title="Ứng dụng theo dõi thông tin cá nhân"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="absolute top-0 left-0 w-full h-full rounded-lg"
                  />
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </section>
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
              Số thẻ
            </label>
            <input
              id="cardNumber"
              name="cardNumber"
              type="tel"
              maxLength={11}
              value={formik.values.cardNumber}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full px-4 py-2 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${formik.touched.cardNumber && formik.errors.cardNumber
                  ? 'border-red-500 dark:border-red-500'
                  : ''
                }`}
              placeholder="Nhập số thẻ của bạn"
            />
            {formik.touched.cardNumber && formik.errors.cardNumber && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">{formik.errors.cardNumber}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-4 py-2 pr-10 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${formik.touched.password && formik.errors.password
                    ? 'border-red-500 dark:border-red-500'
                    : ''
                  }`}
                placeholder="Nhập mật khẩu"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {formik.touched.password && formik.errors.password && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">{formik.errors.password}</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formik.values.rememberMe}
                onChange={formik.handleChange}
                className="mr-2 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600 cursor-pointer"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">Ghi nhớ đăng nhập</span>
            </label>
            <Link
              to="/forgot-password"
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
            >
              Quên mật khẩu?
            </Link>
          </div>

          {loginError && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-2xl text-sm">
              {loginError}
            </div>
          )}

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white py-2 rounded-2xl transition-colors duration-200"
            disabled={formik.isSubmitting}
          >
            {formik.isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Button>
        </form>
      </div>
    </>
  );
}

