import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Button, buttonVariants } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar as CalendarIcon, ArrowLeft, ChevronDownIcon } from 'lucide-react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { cn } from '@/lib/utils';
// @ts-ignore
import { checkChangePasswordApi } from '@/services/api';

const validationSchema = Yup.object({
  cardNumber: Yup.string()
    .required('Vui lòng nhập số thẻ')
    .min(6, 'Số thẻ phải có ít nhất 6 ký tự'),
  dateOfBirth: Yup.date()
    .required('Vui lòng chọn ngày tháng năm sinh')
    .max(new Date(), 'Ngày sinh không thể lớn hơn ngày hiện tại'),
  idCard: Yup.string()
    .required('Vui lòng nhập số CMND/Căn cước')
    .min(9, 'Số CMND/Căn cước phải có ít nhất 9 ký tự')
    .max(12, 'Số CMND/Căn cước không được quá 12 ký tự'),
});

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [dateOfBirthDate, setDateOfBirthDate] = useState<Date | undefined>(undefined);
  const [calendarOpen, setCalendarOpen] = useState(false);

  // Helper function to convert Date to YYYYMMDD string
  const formatDateToYYYYMMDD = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  };

  const formik = useFormik({
    initialValues: {
      cardNumber: '',
      dateOfBirth: undefined as Date | undefined,
      idCard: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setIsSubmitting(true);
        setSubmitError('');

        // Validate dateOfBirth
        if (!values.dateOfBirth) {
          setSubmitError('Vui lòng chọn ngày tháng năm sinh');
          setIsSubmitting(false);
          return;
        }

        // Format birthday to YYYYMMDD format
        const birthDay = formatDateToYYYYMMDD(values.dateOfBirth);

        // Call API to check user
        console.log('Calling checkChangePasswordApi with:', {
          empId: values.cardNumber,
          birthDay: birthDay,
          nid: values.idCard,
        });

        const result = await checkChangePasswordApi(
          values.cardNumber,
          birthDay,
          values.idCard
        );

        console.log('checkChangePasswordApi result:', result);

        if (result && result.success) {
          // Parse user data from API response
          let userData = null;
          if (result.data) {
            try {
              const parsedData = typeof result.data === 'string' ? JSON.parse(result.data) : result.data;
              if (Array.isArray(parsedData) && parsedData.length > 0) {
                userData = parsedData[0];
              }
            } catch (parseError) {
              console.error('Error parsing user data:', parseError);
            }
          }

          // Check successful, navigate to change password page
          // Pass username (cardNumber), oldPassword (cardNumber), and user data from API
          navigate('/changepass', {
            state: {
              username: values.cardNumber,
              oldPassword: values.cardNumber, // Initial password is card number
              fromForgotPassword: true, // Flag to indicate coming from forgot password
              birthday: userData?.BIRTHDAY || birthDay, // Use BIRTHDAY from API or the one we sent
              idCard: userData?.IDCARD || values.idCard, // Use IDCARD from API or the one we sent
            },
            replace: true
          });
        } else {
          // Show error message
          const errorMsg = result?.message || 'Thông tin không chính xác. Vui lòng kiểm tra lại.';
          setSubmitError(errorMsg);
        }
      } catch (error: any) {
        console.error('Forgot password error:', error);
        const errorMsg = error.response?.data?.message || error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.';
        setSubmitError(errorMsg);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl dark:shadow-gray-900/50 p-8 transition-colors duration-200">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-600 dark:bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <CalendarIcon className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Quên mật khẩu</h1>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          Vui lòng nhập thông tin để xác thực và đặt lại mật khẩu
        </p>
      </div>

      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
            Số thẻ <span className="text-red-500">*</span>
          </label>
          <input
            id="cardNumber"
            name="cardNumber"
            type="tel"
            maxLength={11}
            value={formik.values.cardNumber}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full px-4 py-2 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              formik.touched.cardNumber && formik.errors.cardNumber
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
          <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
            Ngày tháng năm sinh <span className="text-red-500">*</span>
          </label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                id="dateOfBirth"
                name="dateOfBirth"
                onBlur={formik.handleBlur}
                className={cn(
                  "w-full px-4 py-2 border rounded-2xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-left justify-between font-normal flex items-center",
                  !dateOfBirthDate && "text-gray-400 dark:text-gray-500",
                  formik.touched.dateOfBirth && formik.errors.dateOfBirth
                    ? 'border-red-500 dark:border-red-500'
                    : ''
                )}
              >
                <span>
                  {dateOfBirthDate ? format(dateOfBirthDate, "dd/MM/yyyy") : "Chọn ngày tháng năm sinh"}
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
                selected={dateOfBirthDate}
                captionLayout="dropdown-buttons"
                onSelect={(date) => {
                  setDateOfBirthDate(date);
                  if (date) {
                    formik.setFieldValue('dateOfBirth', date);
                  }
                  setCalendarOpen(false);
                }}
                disabled={(date) => {
                  const today = new Date();
                  today.setHours(23, 59, 59, 999);
                  return date > today;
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
                  dropdown: "h-6 px-1.5 text-xs font-medium rounded bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors",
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
          {formik.touched.dateOfBirth && formik.errors.dateOfBirth && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">
              {typeof formik.errors.dateOfBirth === 'string' ? formik.errors.dateOfBirth : 'Vui lòng chọn ngày tháng năm sinh'}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="idCard" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-left">
            Số CMND/Căn cước <span className="text-red-500">*</span>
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
            placeholder="Nhập số CMND/Căn cước của bạn"
          />
          {formik.touched.idCard && formik.errors.idCard && (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400 text-left">{formik.errors.idCard}</p>
          )}
        </div>

        {submitError && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-2xl text-sm">
            {submitError}
          </div>
        )}

        <Button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white py-2 rounded-2xl transition-colors duration-200"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Đang xử lý...' : 'Xác nhận'}
        </Button>

        <Link
          to="/login"
          className="flex items-center justify-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 mt-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Quay lại đăng nhập
        </Link>
      </form>
    </div>
  );
}
