import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { getBonusCompanyApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';
// @ts-ignore
import { Card } from '@/components/ui/card';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';

interface CompanyBonusData {
  SERVICE_ID: string;
  BONUS_YEAR: string;
  EMPID: string;
  NAME: string;
  DEP_NAME: string;
  POS_NM: string;
  HIRE_DT: string;
  BASIC_SAL: number | string;
  SAL_LEVEL: number | string;
  JOB_SAL_DIV: number | string;
  JOB_SAL: number | string;
  TOT_BASIC_SAL: number | string;
  NET_BONUS: number | string;
  ACCOUNT: string;
}

// Helper function to format number with commas
const numberWithCommas = (value: any): string => {
  if (!value && value !== 0) return '';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return value;
  return num.toLocaleString('vi-VN');
};

export default function CompanyAnniversaryBonus() {
  const navigate = useNavigate();
  // @ts-ignore
  const { user } = useAuth();
  const { setHeaderConfig } = usePageHeader();
  const [loading, setLoading] = useState(true);
  const [allBonusData, setAllBonusData] = useState<CompanyBonusData[]>([]);
  const [error, setError] = useState('');
  const availableYears = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const previousYear = currentYear - 1;
    return [previousYear, currentYear]; // Previous year first (2024, 2025)
  }, []);

  const [selectedYear, setSelectedYear] = useState<number>(() => {
    const now = new Date();
    return now.getFullYear() - 1; // Default to previous year
  });

  // Filter bonus data by selected year
  const bonusData = useMemo(() => {
    if (allBonusData.length === 0) return null;
    const filtered = allBonusData.find(item => parseInt(item.BONUS_YEAR) === selectedYear);
    return filtered || null;
  }, [allBonusData, selectedYear]);

  useEffect(() => {
    const fetchBonus = async () => {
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

        const response = await getBonusCompanyApi(empId);

        if (response && response.success && response.data) {
          try {
            const bonusArray = JSON.parse(response.data);
            if (Array.isArray(bonusArray) && bonusArray.length > 0) {
              setAllBonusData(bonusArray);
              // Set default selectedYear to the latest year in the data
              const years = bonusArray.map(item => parseInt(item.BONUS_YEAR)).filter(year => !isNaN(year));
              if (years.length > 0) {
                const latestYear = Math.max(...years);
                setSelectedYear(latestYear);
              }
            } else {
              setError('Không có dữ liệu để hiển thị');
            }
          } catch (parseError) {
            console.error('Error parsing bonus data:', parseError);
            setError('Lỗi khi xử lý dữ liệu từ server');
          }
        } else {
          setError(response?.message || 'Không thể tải dữ liệu thưởng thành lập công ty');
        }
      } catch (error) {
        console.error('Error fetching bonus:', error);
        setError('Đã xảy ra lỗi trong khi tải dữ liệu');
      } finally {
        setLoading(false);
      }
    };

    fetchBonus();
  }, [user]);

  // Set page header - must be before early returns to maintain hook order
  useEffect(() => {
    setHeaderConfig({
      title: 'Thưởng thành lập công ty',
      children: (
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Năm</label>
            <div className="flex rounded-lg border-2 overflow-hidden inline-flex" style={{ borderColor: '#0f005f' }}>
              <button
                onClick={() => setSelectedYear(availableYears[0])}
                className={`px-4 py-2 font-medium transition-colors ${selectedYear === availableYears[0]
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
              >
                {availableYears[0]}
              </button>
              <button
                onClick={() => setSelectedYear(availableYears[1])}
                className={`px-4 py-2 font-medium transition-colors border-l-2 ${selectedYear === availableYears[1]
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                style={{ borderColor: '#0f005f' }}
              >
                {availableYears[1]}
              </button>
            </div>
          </div>
        </div>
      )
    });

    return () => {
      setHeaderConfig(null);
    };
  }, [setHeaderConfig, availableYears, selectedYear]);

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

  return (
    <div className="h-full w-full">
      <div className="container mx-auto px-4 h-full">
        <div className="max-w-2xl mx-auto h-full flex flex-col">
          {/* Scrollable Content */}
          <div className="flex-1 pb-6">
            {!bonusData ? (
              <Card className="p-4 sm:p-6 bg-white dark:bg-black">
                <div className="text-center py-8">
                  <p className="text-gray-600 dark:text-gray-400 text-lg">Chưa có dữ liệu</p>
                </div>
              </Card>
            ) : (
              <Card className="p-4 sm:p-6 bg-white dark:bg-black">
                <div className="space-y-3">
                  {/* Row: Label - Value */}
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Số thẻ:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100">{bonusData.EMPID || ''}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Họ và tên:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100" style={{ fontFamily: 'Vnihelve, sans-serif' }}>{bonusData.NAME || ''}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Bộ phận:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100">{bonusData.DEP_NAME || ''}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Chức vụ:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100">{bonusData.POS_NM || ''}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Ngày vào:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100">{bonusData.HIRE_DT || ''}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Lương cơ bản:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100">{numberWithCommas(bonusData.BASIC_SAL)}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Bậc Lương:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100">{numberWithCommas(bonusData.SAL_LEVEL) || ''}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Lương công việc:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100">
                      {bonusData.JOB_SAL_DIV ? `${numberWithCommas(bonusData.JOB_SAL_DIV)} / ` : ''}
                      {numberWithCommas(bonusData.JOB_SAL || 0)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Lương cơ bản + <br/>Lương công việc:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100">{numberWithCommas(bonusData.TOT_BASIC_SAL)}</span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Tiền thưởng 1 ngày:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100">{numberWithCommas(bonusData.NET_BONUS)}</span>
                  </div>

                  {/* Thực nhận - Highlighted */}
                  <div className="flex justify-between items-center py-3 bg-green-100 dark:bg-green-900/30 rounded-lg px-4 mt-4">
                    <span className="font-bold text-gray-800 dark:text-gray-100 text-lg">Thực nhận:</span>
                    <span className="text-right text-gray-900 dark:text-gray-100 font-bold text-lg">{numberWithCommas(bonusData.NET_BONUS)}</span>
                  </div>
                </div>

                {/* Account number */}
                {bonusData.ACCOUNT && (
                  <div className="text-center mt-4">
                    <span className="font-bold text-base text-gray-700 dark:text-gray-300">
                      Số tài khoản: {bonusData.ACCOUNT}
                    </span>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
