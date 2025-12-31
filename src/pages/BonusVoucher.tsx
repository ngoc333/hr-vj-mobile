import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { getBonusApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';
// @ts-ignore
import { Card } from '@/components/ui/card';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';
// @ts-ignore

interface BonusData {
  SERVICE_ID: string;
  PAY_YEAR: string;
  EMP_NO: string;
  VNM_NAME: string;
  JOB_POSITION_NM: string;
  DEP: string;
  JOINED_DATE: string;
  BSC_PAY: number | string;
  JOB_SAL: number | string;
  TOT_SAL: number | string;
  WORK_MONTHS: number | string;
  BONUS_RATE_REAL: number | string;
  FULL_WORK_BONUS: number | string;
  ETC_DED1: number | string;
  INCOME_TAX: number | string;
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

// Helper function to format decimal number
const formatNumber = (value: any): string => {
  if (!value && value !== 0) return '';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return value;
  return num.toFixed(2);
};

export default function BonusVoucher() {
  const navigate = useNavigate();
  // @ts-ignore
  const { user } = useAuth();
  const { setHeaderConfig } = usePageHeader();
  const [loading, setLoading] = useState(true);
  const [allBonusData, setAllBonusData] = useState<BonusData[]>([]);
  const [error, setError] = useState('');
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    const now = new Date();
    return now.getFullYear() - 1; // Default to previous year
  });

  const availableYears = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const previousYear = currentYear - 1;
    return [previousYear, currentYear]; // Previous year first (2024, 2025)
  }, []);

  // Filter bonus data by selected year
  const bonusData = useMemo(() => {
    if (allBonusData.length === 0) return null;
    const filtered = allBonusData.find(item => parseInt(item.PAY_YEAR) === selectedYear);
    return filtered || null;
  }, [allBonusData, selectedYear]);

  useEffect(() => {
    const fetchBonus = async () => {
      try {
        setLoading(true);
        setError('');

        // Get user data to extract EMPID and SERVICE_ID
        let empId = '';
        let serviceId = 'VJ';

        if (user) {
          try {
            const userArray = typeof user === 'string' ? JSON.parse(user) : user;
            if (Array.isArray(userArray) && userArray.length > 0) {
              const userData = userArray[0];
              empId = userData.USERID || userData.EMP_NO || '';
              serviceId = userData.SERVICE_ID || 'VJ';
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

        const response = await getBonusApi(serviceId, empId);

        if (response && response.success && response.bonus) {
          try {
            const bonusArray = JSON.parse(response.bonus);
            if (Array.isArray(bonusArray) && bonusArray.length > 0) {
              setAllBonusData(bonusArray);
              // Set default selectedYear to the latest year in the data
              const years = bonusArray.map(item => parseInt(item.PAY_YEAR)).filter(year => !isNaN(year));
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
          setError(response?.message || 'Không thể tải dữ liệu phiếu thưởng');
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
      title: 'Phiếu thưởng Tết',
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
              <>
                {/* Card with border */}
                <Card className="p-4 sm:p-6 bg-white dark:bg-black">
                  <div className="space-y-3">
                    {/* Row: Label - Value */}
                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Số thẻ:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{bonusData.EMP_NO || ''}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Họ và tên:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100" style={{ fontFamily: 'Vnihelve, sans-serif' }}>{bonusData.VNM_NAME || ''}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Chức vụ:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{bonusData.JOB_POSITION_NM || ''}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Bộ phận:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{bonusData.DEP || ''}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Ngày vào:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{bonusData.JOINED_DATE || ''}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Lương cơ bản:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{numberWithCommas(bonusData.BSC_PAY)}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Lương công việc:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{numberWithCommas(bonusData.JOB_SAL || 0)}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Tổng lương:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{numberWithCommas(bonusData.TOT_SAL)}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Thời gian làm việc:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{formatNumber(bonusData.WORK_MONTHS)} tháng</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Tỷ lệ thưởng(%):</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{formatNumber(bonusData.BONUS_RATE_REAL)}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Tiền thưởng:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{numberWithCommas(bonusData.FULL_WORK_BONUS)}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Khấu trừ khác:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{numberWithCommas(bonusData.ETC_DED1 || 0)}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600">
                      <span className="font-bold text-gray-700 dark:text-gray-300">Thuế thu nhập:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100">{numberWithCommas(bonusData.INCOME_TAX || 0)}</span>
                    </div>

                    {/* Thực nhận - Highlighted */}
                    <div className="flex justify-between items-center py-3 bg-green-100 dark:bg-green-900/30 rounded-lg px-4 mt-4">
                      <span className="font-bold text-gray-800 dark:text-gray-100 text-lg">Thực nhận:</span>
                      <span className="text-right text-gray-900 dark:text-gray-100 font-bold text-lg">{numberWithCommas(bonusData.NET_BONUS)}</span>
                    </div>
                  </div>
                </Card>

                {/* Account number */}
                {bonusData.ACCOUNT && (
                  <div className="text-center mt-4">
                    <span className="font-bold text-base text-gray-700 dark:text-gray-300">
                      Số tài khoản: {bonusData.ACCOUNT}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
