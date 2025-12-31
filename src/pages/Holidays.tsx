import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { getHolidayApi } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';
// @ts-ignore
import { Card } from '@/components/ui/card';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';

interface HolidayItem {
  TL_DATE: string;
  DATE_NAME_VN: string;
  HOLIDAY_NM: string;
  YEAR?: string;
}

export default function Holidays() {
  const navigate = useNavigate();
  // @ts-ignore
  const { user } = useAuth();
  const { setHeaderConfig } = usePageHeader();
  const [loading, setLoading] = useState(true);
  const [allHolidayData, setAllHolidayData] = useState<HolidayItem[]>([]);
  const [error, setError] = useState('');
  
  // Always show current year and next year
  const availableYears = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const nextYear = currentYear + 1;
    return [currentYear, nextYear]; // Current year first (2025, 2026)
  }, []);
  
  const [selectedYear, setSelectedYear] = useState<number>(availableYears[1]); // Default to next year (2026)

  // Filter holiday data by selected year
  const holidayData = useMemo(() => {
    if (!allHolidayData.length) return [];
    return allHolidayData.filter(item => {
      const itemYear = item.YEAR ? parseInt(item.YEAR) : null;
      return itemYear === selectedYear;
    });
  }, [allHolidayData, selectedYear]);

  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        setLoading(true);
        setError('');

        // Get user data to extract SERVICE_ID
        let serviceId = 'VJ';

        if (user) {
          try {
            const userArray = typeof user === 'string' ? JSON.parse(user) : user;
            if (Array.isArray(userArray) && userArray.length > 0) {
              const userData = userArray[0];
              serviceId = userData.SERVICE_ID || 'VJ';
            }
          } catch (parseError) {
            console.error('Error parsing user data:', parseError);
          }
        }

        const response = await getHolidayApi(serviceId);

        if (response && response.success && response.data) {
          try {
            const holidayArray = JSON.parse(response.data);
            if (Array.isArray(holidayArray) && holidayArray.length > 0) {
              setAllHolidayData(holidayArray);
            } else {
              setAllHolidayData([]);
            }
          } catch (parseError) {
            console.error('Error parsing holiday data:', parseError);
            setError('Lỗi khi xử lý dữ liệu từ server');
            setAllHolidayData([]);
          }
        } else {
          setError(response?.message || 'Không thể tải dữ liệu ngày lễ');
          setAllHolidayData([]);
        }
      } catch (error) {
        console.error('Error fetching holidays:', error);
        setError('Đã xảy ra lỗi trong khi tải dữ liệu');
        setAllHolidayData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHolidays();
  }, [user]);

  // Set page header - must be before early returns to maintain hook order
  useEffect(() => {
    setHeaderConfig({
      title: 'Ngày lễ trong năm',
      children: availableYears.length > 0 ? (
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Năm</label>
            <div className="flex rounded-lg border-2 overflow-hidden inline-flex" style={{ borderColor: '#0f005f' }}>
              {availableYears.map((year, index) => (
                <button
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`px-4 py-2 font-medium transition-colors ${
                    index > 0 ? 'border-l-2' : ''
                  } ${selectedYear === year
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  style={index > 0 ? { borderColor: '#0f005f' } : {}}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : undefined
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
          <div className="max-w-4xl mx-auto h-full flex flex-col justify-center">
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
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          {/* Scrollable Content */}
          <div className="flex-1 pb-6">
            {/* Holiday Table */}
            <Card className="p-4 sm:p-6 bg-white dark:bg-black">
              {holidayData.length === 0 ? (
                <div className="text-center py-8 text-gray-600 dark:text-gray-400">
                  Chưa có dữ liệu
                </div>
              ) : ( 
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse dark:border-gray-600" style={{ lineHeight: 'initial', fontWeight: 'normal' }}>
                      <tbody>
                        {holidayData.map((item, index) => (
                          <tr key={index} className="dark:border-gray-600">
                            <td className="py-2 px-2 text-left border font-semibold dark:text-gray-200 dark:border-gray-600" style={{ width: '20%' }}>
                              <div>{item.TL_DATE || ''}</div>
                              <div className="text-sm">{item.DATE_NAME_VN || ''}</div>
                            </td>
                            <td className="py-2 px-2 text-left border dark:text-gray-200 dark:border-gray-600" style={{ width: '80%',  fontFamily: 'Vnihelve, sans-serif' }}>
                              {item.HOLIDAY_NM || ''}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Footer note */}
                  <div className="mt-4 text-center italic text-sm text-gray-600 dark:text-gray-400">
                    Người lao động được nghỉ làm việc, hưởng nguyên lương trong những ngày lễ, tết nêu trên.
                  </div>
                </>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
