import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { getUserInfoApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';
// @ts-ignore
import { Card } from '@/components/ui/card';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';
// @ts-ignore

interface UserProfileData {
  EMP_NAME: string;
  EMPID: string;
  JOB_POSITION: string;
  DEPT_NM: string;
  SEX: string;
  TERM_CD_NM: string;
  BIRTHDAY: string;
  ADDRESS: string;
  CID: string;
  NID: string;
}

// Helper function to format date from YYYYMMDD to DD/MM/YYYY
const formatDate = (dateStr: any): string => {
  if (!dateStr) return '';
  // If format is YYYYMMDD (8 digits)
  if (dateStr.length === 8 && /^\d+$/.test(dateStr)) {
    const year = dateStr.substr(0, 4);
    const month = dateStr.substr(4, 2);
    const day = dateStr.substr(6, 2);
    return `${day}/${month}/${year}`;
  }
  // If format is YYYY-MM-DD
  if (dateStr.includes('-')) {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
  }
  return dateStr;
};

// Helper function to format gender
const formatGender = (sex: any): string => {
  if (!sex) return '';
  return sex === 'M' ? 'Nam' : sex === 'F' ? 'Nữ' : sex;
};

export default function Profile() {
  const navigate = useNavigate();
  // @ts-ignore
  const { user } = useAuth();
  const { setHeaderConfig } = usePageHeader();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<UserProfileData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        setLoading(true);
        setError('');

        // Get user data to extract EMPID
        let empId = '';

        if (user) {
          try {
            const userArray = typeof user === 'string' ? JSON.parse(user) : user;
            if (Array.isArray(userArray) && userArray.length > 0) {
              const userData = userArray[0];
              empId = userData.USERID || userData.EMP_NO || userData.EMPID || '';
            }
          } catch (parseError) {
            console.error('Error parsing user data:', parseError);
          }
        }

        if (!empId) {
          setError('Không thể lấy thông tin nhân viên');
          setLoading(false);
          return;
        }

        const response = await getUserInfoApi(empId);

        if (response && response.success && response.data) {
          // Parse userData JSON string
          if (response.data.userData) {
            try {
              const userDataArray = JSON.parse(response.data.userData);
              if (Array.isArray(userDataArray) && userDataArray.length > 0) {
                setUserData(userDataArray[0]);
              } else {
                setError('Không có dữ liệu để hiển thị');
              }
            } catch (parseError) {
              console.error('Error parsing user data:', parseError);
              setError('Lỗi khi xử lý dữ liệu từ server');
            }
          }
        } else {
          setError(response?.message || 'Không thể tải thông tin cá nhân');
        }
      } catch (error) {
        console.error('Error fetching user info:', error);
        setError('Đã xảy ra lỗi trong khi tải dữ liệu');
      } finally {
        setLoading(false);
      }
    };

    fetchUserInfo();
  }, [user]);

  // Set page header
  useEffect(() => {
    setHeaderConfig({
      title: 'Thông tin cá nhân'
    });

    return () => {
      setHeaderConfig(null);
    };
  }, [setHeaderConfig]);

  if (loading) {
    return (
      <div className="h-full w-full">
        <div className="container mx-auto px-4 h-full">
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-600 dark:text-gray-400">Đang tải...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full w-full">
        <div className="container mx-auto px-4 h-full">
          <div className="max-w-2xl mx-auto h-full flex flex-col justify-center">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
              {error}
            </div>
            <div className="mt-4 text-center">
              <Button onClick={() => navigate('/dashboard')} className="bg-blue-600 hover:bg-blue-700 text-white">
                <Home className="w-4 h-4 mr-2" />
                Trang chủ
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="h-full w-full">
        <div className="container mx-auto px-4 h-full">
          <div className="max-w-2xl mx-auto h-full flex flex-col justify-center">
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400">Không có dữ liệu để hiển thị</p>
              <div className="mt-4">
                <Button onClick={() => navigate('/dashboard')} className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Home className="w-4 h-4 mr-2" />
                  Trang chủ
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <div className="container mx-auto px-4 h-full">
        <div className="max-w-2xl mx-auto h-full flex flex-col">
          {/* Scrollable Content */}
          <div className="flex-1 pb-6">
            {/* Card with border */}
            <Card className="p-4 sm:p-6 bg-white dark:bg-black">
          <div className="space-y-3">
            {/* Row: Label - Value */}
            <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
              <span className="font-bold text-gray-700 dark:text-gray-300">Họ và tên:</span>
              <span className="text-right text-gray-900 dark:text-gray-100" style={{ fontFamily: 'Vnihelve, sans-serif' }}>{userData.EMP_NAME || ''}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
              <span className="font-bold text-gray-700 dark:text-gray-300">Số thẻ:</span>
              <span className="text-right text-gray-900 dark:text-gray-100">{userData.EMPID || ''}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
              <span className="font-bold text-gray-700 dark:text-gray-300">Chức vụ:</span>
              <span className="text-right text-gray-900 dark:text-gray-100">{userData.JOB_POSITION || ''}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
              <span className="font-bold text-gray-700 dark:text-gray-300">Bộ phận:</span>
              <span className="text-right text-gray-900 dark:text-gray-100">{userData.DEPT_NM || ''}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
              <span className="font-bold text-gray-700 dark:text-gray-300">Giới tính:</span>
              <span className="text-right text-gray-900 dark:text-gray-100">{formatGender(userData.SEX)}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
              <span className="font-bold text-gray-700 dark:text-gray-300">Loại hợp đồng:</span>
              <span className="text-right text-gray-900 dark:text-gray-100 " style={{ fontFamily: 'Vnihelve, sans-serif' }}>{userData.TERM_CD_NM || ''}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
              <span className="font-bold text-gray-700 dark:text-gray-300">Ngày, tháng, năm sinh:</span>
              <span className="text-right text-gray-900 dark:text-gray-100">{formatDate(userData.BIRTHDAY)}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
              <span className="font-bold text-gray-700 dark:text-gray-300">Địa chỉ thường trú:</span>
              <span className="text-right text-gray-900 dark:text-gray-100" style={{ fontFamily: 'Vnihelve, sans-serif' }}>{userData.ADDRESS || ''}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
              <span className="font-bold text-gray-700 dark:text-gray-300">Số CCCD:</span>
              <span className="text-right text-gray-900 dark:text-gray-100">{userData.CID || ''}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
              <span className="font-bold text-gray-700 dark:text-gray-300">Số CMND:</span>
              <span className="text-right text-gray-900 dark:text-gray-100">{userData.NID || ''}</span>
            </div>
            </div>
          </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
