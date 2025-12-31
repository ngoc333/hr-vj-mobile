import { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';
// @ts-ignore
import { changePasswordApi } from '@/services/api';

const passwordValidation = Yup.string()
  .required('Vui lòng nhập mật khẩu mới')
  .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
  .matches(/[A-Z]/, 'Mật khẩu phải có ít nhất 1 chữ hoa')
  .matches(/[a-z]/, 'Mật khẩu phải có ít nhất 1 chữ thường')
  .matches(/[0-9]/, 'Mật khẩu phải có ít nhất 1 số')
  .matches(/[^A-Za-z0-9]/, 'Mật khẩu phải có ít nhất 1 ký tự đặc biệt');

const validationSchema = Yup.object({
  newPassword: passwordValidation,
  confirmPassword: Yup.string()
    .required('Vui lòng nhập lại mật khẩu')
    .oneOf([Yup.ref('newPassword')], 'Mật khẩu nhập lại không khớp'),
  birthday: Yup.string()
    .required('Vui lòng nhập ngày sinh')
    .matches(/^\d{8}$/, 'Ngày sinh phải có định dạng YYYYMMDD (8 chữ số)'),
  idCard: Yup.string()
    .required('Vui lòng nhập số CMND/CCCD')
    .min(9, 'Số CMND/CCCD phải có ít nhất 9 ký tự')
    .max(12, 'Số CMND/CCCD không được quá 12 ký tự'),
  phoneNumber: Yup.string()
    .required('Vui lòng nhập số điện thoại')
    .matches(/^[0-9]{10,11}$/, 'Số điện thoại không hợp lệ'),
});

interface SetPasswordDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  oldPassword?: string; // Mật khẩu cũ để check không trùng
  username?: string; // Username (cardNumber) từ login form
}

export function SetPasswordDialog({ open, onClose, onSuccess, oldPassword, username }: SetPasswordDialogProps) {
  const [submitError, setSubmitError] = useState('');

  const formik = useFormik({
    initialValues: {
      newPassword: '@Phuoclove23392',
      confirmPassword: '@Phuoclove23392',
      birthday: '19920323', // Format: YYYYMMDD
      idCard: '083092007211',
      phoneNumber: '0968969825',
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        setSubmitError('');

        // Check if new password is different from old password
        if (oldPassword && values.newPassword === oldPassword) {
          setSubmitError('Mật khẩu mới không được trùng với mật khẩu cũ');
          setSubmitting(false);
          return;
        }

        // Validate username
        if (!username) {
          setSubmitError('Không tìm thấy thông tin tài khoản');
          setSubmitting(false);
          return;
        }

        // Format birthday to YYYYMMDD format (remove dashes if present)
        const birthday = String(values.birthday).replace(/-/g, '');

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
          username, // Username from login form
          values.newPassword, // Password (model will encrypt via PasswordEncrypt property)
          birthday, // Birthday in YYYYMMDD format
          values.idCard, // IdCard
          values.phoneNumber, // Phone
          "0", // Role
          "HR_MOBILE" // SystemId
        );

        console.log('changePasswordApi result:', result);

        if (result && result.success) {
          setSubmitting(false);
          onSuccess();
          onClose();
        } else {
          // Handle specific error codes from backend
          let errorMsg = result?.message || 'Có lỗi xảy ra khi cập nhật mật khẩu';
          console.log('API returned error:', result);
          setSubmitError(errorMsg);
          setSubmitting(false);
        }
      } catch (error: any) {
        console.error('Update password error:', error);
        console.error('Error response:', error.response);
        console.error('Error response data:', error.response?.data);
        const errorResponse = error.response?.data;
        const errorMsg = errorResponse?.message || error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.';
        setSubmitError(errorMsg);
        setSubmitting(false);
      }
    },
  });

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-800 text-center">
            Đặt mật khẩu mới
          </DialogTitle>
        </DialogHeader>

        {/* Phần hướng dẫn */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <p className="text-sm font-semibold text-blue-900 mb-2">Vui lòng nhập mật khẩu mới</p>
          <p className="text-xs font-semibold text-blue-800 mb-2">Lưu ý:</p>
          <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
            <li>Tạo mật khẩu mới <strong>"KHÔNG TRÙNG"</strong> với <strong>"MẬT KHẨU CŨ"</strong> đăng nhập lần đầu tiên</li>
            <li>Mật khẩu mới phải thỏa yêu cầu sau đây:</li>
            <li className="ml-4">- Độ dài 8 kí tự (bao gồm chữ hoa, chữ thường, số và kí tự đặc biệt.)</li>
            <li>Những thông tin quan trọng <strong>CCCD/CMND</strong> và <strong>Số điện thoại</strong> cần được <strong>"CẬP NHẬT CHÍNH XÁC"</strong> với thông tin đã đăng kí với bộ phận nhân sự</li>
            <li>Không để trống những thông tin có dấu (*)</li>
          </ul>
          <p className="text-xs text-blue-600 mt-2 italic">
            **Rất mong người dùng thao tác theo các bước để tránh trường hợp cập nhật lại nhiều lần gây mất thời gian. Cảm ơn
          </p>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2 text-left">
              Mật khẩu mới <span className="text-red-500">*</span>
            </label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              value={formik.values.newPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full px-4 py-2 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                formik.touched.newPassword && formik.errors.newPassword
                  ? 'border-red-500'
                  : 'border-gray-300'
              }`}
              placeholder="Nhập mật khẩu mới"
            />
            {formik.touched.newPassword && formik.errors.newPassword && (
              <p className="mt-1 text-sm text-red-600 text-left">{formik.errors.newPassword}</p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2 text-left">
              Nhập lại mật khẩu mới <span className="text-red-500">*</span>
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full px-4 py-2 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                formik.touched.confirmPassword && formik.errors.confirmPassword
                  ? 'border-red-500'
                  : 'border-gray-300'
              }`}
              placeholder="Nhập lại mật khẩu mới"
            />
            {formik.touched.confirmPassword && formik.errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-600 text-left">{formik.errors.confirmPassword}</p>
            )}
          </div>

          <div>
            <label htmlFor="birthday" className="block text-sm font-medium text-gray-700 mb-2 text-left">
              Ngày sinh (YYYYMMDD) <span className="text-red-500">*</span>
            </label>
            <input
              id="birthday"
              name="birthday"
              type="text"
              maxLength={8}
              value={formik.values.birthday}
              onChange={(e) => {
                // Only allow numbers
                const value = e.target.value.replace(/[^0-9]/g, '');
                formik.setFieldValue('birthday', value);
              }}
              onBlur={formik.handleBlur}
              className={`w-full px-4 py-2 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                formik.touched.birthday && formik.errors.birthday
                  ? 'border-red-500'
                  : 'border-gray-300'
              }`}
              placeholder="YYYYMMDD (Ví dụ: 19920323)"
            />
            {formik.touched.birthday && formik.errors.birthday && (
              <p className="mt-1 text-sm text-red-600 text-left">{formik.errors.birthday}</p>
            )}
          </div>

          <div>
            <label htmlFor="idCard" className="block text-sm font-medium text-gray-700 mb-2 text-left">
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
              className={`w-full px-4 py-2 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                formik.touched.idCard && formik.errors.idCard
                  ? 'border-red-500'
                  : 'border-gray-300'
              }`}
              placeholder="Nhập số CMND/CCCD"
            />
            {formik.touched.idCard && formik.errors.idCard && (
              <p className="mt-1 text-sm text-red-600 text-left">{formik.errors.idCard}</p>
            )}
          </div>

          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2 text-left">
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
              className={`w-full px-4 py-2 border rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                formik.touched.phoneNumber && formik.errors.phoneNumber
                  ? 'border-red-500'
                  : 'border-gray-300'
              }`}
              placeholder="Nhập số điện thoại"
            />
            {formik.touched.phoneNumber && formik.errors.phoneNumber && (
              <p className="mt-1 text-sm text-red-600 text-left">{formik.errors.phoneNumber}</p>
            )}
          </div>

          {submitError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={formik.isSubmitting}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              disabled={formik.isSubmitting}
            >
              {formik.isSubmitting ? 'Đang xử lý...' : 'Xác nhận'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

