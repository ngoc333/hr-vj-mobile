import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { getUserOvertimeApi } from '@/services/api';
// @ts-ignore
import { formatNumberWithDefault, formatIntegerNumber, formatMonth } from '@/utils/format';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';
// @ts-ignore
import { Card } from '@/components/ui/card';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';

interface AnualLeaveItem {
  TL_MONTH: string;
  ANUAL_LEAVE: number | string;
  OVERTIME: number | string;
}

interface RemainData {
  TL_MONTH: string;
  END_REMAIN: number | string;
  TOT_ANN_LEAVE: number | string;
  SENIORITY: number | string;
  DISABLE_LEAVE: number | string;
  JOB_LEAVE: number | string;
  REMAIN: number | string;
}

// Format functions are now imported from @/utils/format

export default function AnnualLeave() {
  const navigate = useNavigate();
  // @ts-ignore
  const { user } = useAuth();
  const { setHeaderConfig } = usePageHeader();
  const [loading, setLoading] = useState(true);
  const [allAnualData, setAllAnualData] = useState<AnualLeaveItem[]>([]);
  const [allRemainData, setAllRemainData] = useState<RemainData[]>([]);
  const [error, setError] = useState('');

  // Always show previous year and current year
  const availableYears = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const previousYear = currentYear - 1;
    return [previousYear, currentYear]; // Previous year first (2024, 2025)
  }, []);

  const [selectedYear, setSelectedYear] = useState<number>(availableYears[1]); // Default to current year

  // Filter data by selected year
  const anualData = useMemo(() => {
    if (!allAnualData.length) return [];
    const selectedYearStr = selectedYear.toString();
    const filtered = allAnualData.filter(item => {
      if (item.TL_MONTH === 'TOTAL') return true; // Always include TOTAL row
      if (!item.TL_MONTH || item.TL_MONTH.length < 4) return false;
      const itemYear = item.TL_MONTH.substring(0, 4);
      return itemYear === selectedYearStr;
    });
    return filtered;
  }, [allAnualData, selectedYear]);

  const remainData = useMemo(() => {
    if (!allRemainData.length) return null;
    const selectedYearStr = selectedYear.toString();
    const filtered = allRemainData.find(item => {
      if (!item.TL_MONTH || item.TL_MONTH.length < 4) return false;
      const itemYear = item.TL_MONTH.substring(0, 4);
      return itemYear === selectedYearStr;
    });
    return filtered || null;
  }, [allRemainData, selectedYear]);

  useEffect(() => {
    const fetchData = async () => {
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
              empId = userData.USERID || userData.EMP_NO || userData.EMPID || '';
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

        const response = await getUserOvertimeApi({ serviceId, empId });

        if (response && response.success && response.data) {
          // Parse JSON strings
          if (response.data.anual) {
            try {
              const anualArray = JSON.parse(response.data.anual);
              setAllAnualData(Array.isArray(anualArray) ? anualArray : []);
            } catch (parseError) {
              console.error('Error parsing anual data:', parseError);
              setAllAnualData([]);
            }
          }

          if (response.data.remain) {
            try {
              const remainArray = JSON.parse(response.data.remain);
              setAllRemainData(Array.isArray(remainArray) ? remainArray : []);
            } catch (parseError) {
              console.error('Error parsing remain data:', parseError);
              setAllRemainData([]);
            }
          }
        } else {
          setError(response?.message || 'Không thể tải dữ liệu phép năm');
        }
      } catch (error) {
        console.error('Error fetching annual leave:', error);
        setError('Đã xảy ra lỗi trong khi tải dữ liệu');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // Set page header - must be before early returns to maintain hook order
  useEffect(() => {
    setHeaderConfig({
      title: 'Phép năm / tăng ca',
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
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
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
    );
  }

  // Get year and month from remainData or use selectedYear
  const year = remainData?.TL_MONTH?.substr(0, 4) || selectedYear.toString();
  const month = remainData?.TL_MONTH?.substr(4, 2) || '';
  const preYear = remainData?.TL_MONTH ? (parseInt(year) - 1).toString() : (selectedYear - 1).toString();

  // Format cell with red color if value is not zero
  const formatCell = (value: any) => {
    const formatted = formatIntegerNumber(value);
    const isNotZero = value !== 0 && value !== '0';
    return (
      <td className={`border border-[#0f005f] dark:text-gray-200 dark:border-gray-600 text-center ${isNotZero ? 'text-red-600 dark:text-red-400 font-bold' : ''}`} style={{ width: '30%' }}>
        {formatted} (ngày)
      </td>
    );
  };

  return (
    <div className="h-full w-full">
      <div className="container mx-auto px-4 h-full">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          {/* Scrollable Content */}
          <div className="flex-1 space-y-4 pb-6">
            {/* Remain Info Card */}
            {remainData && (
              <Card className="p-4 sm:p-6 bg-white dark:bg-black">
                <div className="text-center mb-4">
                  <div className="inline-block px-4 py-2 text-blue-600 dark:text-blue-400 font-bold text-lg">
                    Phép năm tính đến tháng {month} - {year}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <tbody>
                      <tr className="font-bold dark:text-gray-200">
                        <td className="text-left py-2 px-4 border border-[#0f005f] dark:text-gray-200 dark:border-gray-600" style={{ width: '70%' }}>Phép tồn năm {preYear}</td>
                        {formatCell(remainData.END_REMAIN)}
                      </tr>
                      <tr className="font-bold dark:text-gray-200">
                        <td className="text-left py-2 px-4 border border-[#0f005f] dark:text-gray-200 dark:border-gray-600" style={{ width: '70%' }}>Tổng số phép năm</td>
                        {formatCell(remainData.TOT_ANN_LEAVE)}
                      </tr>
                      <tr className="font-bold dark:text-gray-200">
                        <td className="text-left py-2 px-4 border border-[#0f005f] dark:text-gray-200 dark:border-gray-600" style={{ width: '70%' }}>Phép thâm niên</td>
                        {formatCell(remainData.SENIORITY)}
                      </tr>
                      <tr className="font-bold dark:text-gray-200">
                        <td className="text-left py-2 px-4 border border-[#0f005f] dark:text-gray-200 dark:border-gray-600" style={{ width: '70%' }}>Lao động khuyết tật</td>
                        {formatCell(remainData.DISABLE_LEAVE)}
                      </tr>
                      <tr className="font-bold dark:text-gray-200">
                        <td className="text-left py-2 px-4 border border-[#0f005f] dark:text-gray-200 dark:border-gray-600" style={{ width: '70%' }}>Phép làm công việc nặng nhọc độc hại</td>
                        {formatCell(remainData.JOB_LEAVE)}
                      </tr>
                      <tr className="font-bold dark:text-gray-200">
                        <td className="text-left py-2 px-4 border border-[#0f005f] dark:text-gray-200 dark:border-gray-600" style={{ width: '70%' }}>Phép còn lại</td>
                        {formatCell(remainData.REMAIN)}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* Monthly Table */}
            <Card className="p-4 sm:p-6 bg-white dark:bg-black">
              {anualData.length === 0 || (anualData.length === 1 && anualData[0].TL_MONTH === 'TOTAL') ? (
                <div className="text-center py-8 text-gray-600 dark:text-gray-400">
                  Không có dữ liệu cho năm {selectedYear}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-100 dark:bg-gray-800 dark:border-gray-600">
                        <th className="border border-[#0f005f] px-4 py-2 dark:text-gray-200 dark:border-gray-600 text-left">Tháng</th>
                        <th className="border border-[#0f005f] px-4 py-2 dark:text-gray-200 dark:border-gray-600 text-center">
                          Phép năm <br />sử dụng
                        </th>
                        <th className="border border-[#0f005f] px-4 py-2 dark:text-gray-200 dark:border-gray-600 text-center">
                          Số giờ <br />tăng ca
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {anualData.map((item, index) => {
                        const isTotal = item.TL_MONTH === 'TOTAL';
                        const hasAnualLeave = item.ANUAL_LEAVE !== 0 && item.ANUAL_LEAVE !== '0';
                        const hasOvertime = item.OVERTIME !== 0 && item.OVERTIME !== '0';
                        
                        return (
                          <tr
                            key={index}
                            className={`dark:border-gray-600 ${isTotal ? 'bg-blue-500 dark:bg-blue-600 text-white font-bold' : 'dark:text-gray-200'}`}
                            style={isTotal ? {} : { lineHeight: '8px' }}
                          >
                            <td className="border border-[#0f005f] px-4 py-2 dark:border-gray-600 text-left">
                              {formatMonth(item.TL_MONTH)}
                            </td>
                            <td
                              className={`border border-[#0f005f] px-4 py-2 dark:border-gray-600 text-center ${
                                !isTotal && hasAnualLeave ? 'text-red-600 dark:text-red-400 font-bold' : ''
                              }`}
                            >
                              {formatIntegerNumber(item.ANUAL_LEAVE)}
                            </td>
                            <td
                              className={`border border-[#0f005f] px-4 py-2 dark:border-gray-600 text-center ${
                                !isTotal && hasOvertime ? 'text-red-600 dark:text-red-400 font-bold' : ''
                              }`}
                            >
                              {formatNumberWithDefault(item.OVERTIME)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
