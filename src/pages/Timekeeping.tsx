import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Calendar } from 'lucide-react';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { getWorkingTimeApi } from '@/services/api';
import { Button } from '@/components/ui/button';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';
// @ts-ignore
import { Card } from '@/components/ui/card';

interface WorkingTimeRecord {
  DATE: string;
  BGN_TIME: string;
  END_TIME: string;
  BASETIME: number;
  BASE_HC: number | null;
  BASE_C2: number | null;
  BASE_C3: number | null;
  OVERTIME: number | null;
  DED_HOUR: number | null;
  VACATION_NM: string;
  SET_BCOLOR: string;
  SET_FCOLOR: string;
  WORK_STATUS: string;
  BGN_STATUS: string | null;
  END_STATUS: string | null;
  SET_COLORBASETIME: string;
  SET_COLORBASE_HC: string;
  SET_COLORBASE_C2: string;
  SET_COLORBASE_C3: string;
  REMARK?: string;
}

export default function Timekeeping() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setHeaderConfig } = usePageHeader();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [workingTimeData, setWorkingTimeData] = useState<WorkingTimeRecord[]>([]);
  const [totalRow, setTotalRow] = useState<WorkingTimeRecord | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

  const getUserInfo = useCallback(() => {
    try {
      if (user) {
        if (typeof user === 'string') {
          const parsed = JSON.parse(user);
          return Array.isArray(parsed) ? parsed[0] : parsed;
        }
        return Array.isArray(user) ? user[0] : user;
      }
      return null;
    } catch { return null; }
  }, [user]);

  const userInfo = getUserInfo();
  const userId = userInfo?.USERID || userInfo?.EMPID || '';

  const availableMonths = useMemo(() => {
    const now = new Date();
    return [
      new Date(now.getFullYear(), now.getMonth(), 1),
      new Date(now.getFullYear(), now.getMonth() - 1, 1)
    ];
  }, []);

  const formatDateForApi = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}${month}${day}`;
  };

  const currentYear = selectedMonth.getFullYear();
  const currentMonth = selectedMonth.getMonth() + 1;

  const parseDateInfo = useCallback((dateStr: string) => {
    if (!dateStr || dateStr === 'TOTAL') return { day: 0, isWeekend: false, isSunday: false };
    const parts = dateStr.split('/');
    const day = parseInt(parts[0]) || 0;
    if (day === 0) return { day: 0, isWeekend: false, isSunday: false };
    const date = new Date(currentYear, currentMonth - 1, day);
    return {
      day,
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
      isSunday: date.getDay() === 0
    };
  }, [currentYear, currentMonth]);

  const fetchWorkingTime = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!userId) {
      setError('Không thể lấy thông tin nhân viên');
      setLoading(false);
      return;
    }

    try {
      const dateStr = formatDateForApi(selectedMonth);
      const response = await getWorkingTimeApi('VJ', userId, dateStr);

      if (response.success && response.data) {
        let records: WorkingTimeRecord[] = [];
        if (typeof response.data === 'string') {
          try { records = JSON.parse(response.data); } catch { records = []; }
        }
        else if (typeof response.data === 'object' && response.data.data) {
          if (typeof response.data.data === 'string') {
            try { records = JSON.parse(response.data.data); } catch { records = []; }
          }
          else if (Array.isArray(response.data.data)) { records = response.data.data; }
        } else if (Array.isArray(response.data)) { records = response.data; }

        const totalRecord = records.find(r => r.DATE === 'TOTAL');
        const dailyRecords = records.filter(r => r.DATE !== 'TOTAL');
        setWorkingTimeData(dailyRecords);
        setTotalRow(totalRecord || null);
      } else {
        setError(response.message || 'Không thể tải dữ liệu chấm công');
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Đã xảy ra lỗi khi tải dữ liệu');
    }
    finally { setLoading(false); }
  }, [selectedMonth, userId]);

  // Set page header
  useEffect(() => {
    setHeaderConfig({
      title: 'Bảng chấm công',
      children: (
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Calendar className="w-4 h-4" />
              Chọn tháng
            </label>
            <div className="flex rounded-lg border-2 overflow-hidden inline-flex" style={{ borderColor: '#0f005f' }}>
              <button
                onClick={() => setSelectedMonth(availableMonths[1])}
                className={`px-4 py-2 font-medium transition-colors ${selectedMonth.getTime() === availableMonths[1].getTime()
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
              >
                Tháng trước
              </button>
              <button
                onClick={() => setSelectedMonth(availableMonths[0])}
                className={`px-4 py-2 font-medium transition-colors border-l-2 ${selectedMonth.getTime() === availableMonths[0].getTime()
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                style={{ borderColor: '#0f005f' }}
              >
                Tháng này
              </button>
            </div>
          </div>
        </div>
      )
    });

    // Cleanup: clear header when component unmounts
    return () => {
      setHeaderConfig(null);
    };
  }, [setHeaderConfig, selectedMonth, availableMonths]);

  useEffect(() => {
    fetchWorkingTime();
  }, [fetchWorkingTime]);

  // Error state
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

  return (
    <div className="h-full w-full">
      <div className="container mx-auto px-4 h-full">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          {!loading ? (
            <Card className="p-2 sm:p-4 md:p-6 bg-white dark:bg-black flex-1 flex flex-col min-h-0">
              <div className="overflow-x-auto flex-1 -mx-2 sm:mx-0">
                <table className="w-full border text-xs sm:text-sm dark:border-gray-600" style={{ tableLayout: 'auto', minWidth: '100%' }}>
                  <thead>
                    <tr className="bg-gray-100 dark:bg-gray-800">
                      <th className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600" rowSpan={2} style={{ width: '12%' }}>Ngày</th>
                      <th className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600" rowSpan={1} colSpan={3}>Ca</th>
                      <th className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600" rowSpan={2} style={{ width: '10%' }}>Tăng ca</th>
                      <th className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600" rowSpan={2} style={{ width: '10%' }}>Ra ngoài</th>
                      <th className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600" rowSpan={2} style={{ width: '25%', minWidth: '80px' }}>Lí do vắng</th>
                    </tr>
                    <tr className="bg-gray-100 dark:bg-gray-800">
                      <th className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600" style={{ width: '11%' }}>HC/ 1</th>
                      <th className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600" style={{ width: '11%' }}>2</th>
                      <th className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600" style={{ width: '11%' }}>3</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workingTimeData.map((row, index) => {
                      const dateInfo = parseDateInfo(row.DATE);
                      const status = row.WORK_STATUS?.toUpperCase();
                      const isSunday = status === 'SU' || dateInfo.isSunday;
                      const isSaturday = status === 'SA';
                      const isHoliday = status === 'HO';

                      let rowClass = '';
                      if (isHoliday) rowClass = 'bg-red-50 dark:bg-red-900/20';
                      else if (isSunday) rowClass = 'bg-blue-50 dark:bg-blue-900/20';
                      else if (isSaturday) rowClass = 'bg-gray-50 dark:bg-gray-800/50';

                      return (
                        <tr key={index} className={rowClass}>
                          <td className={`border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center font-semibold text-md sm:text-md dark:text-gray-200 dark:border-gray-600 ${isSunday ? 'text-blue-600 dark:text-blue-400' : isHoliday ? 'text-red-600 dark:text-red-400' : ''}`}>
                            {row.DATE}
                          </td>
                          <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:text-gray-200 dark:border-gray-600">
                            {row.BASE_HC ? <span className="text-emerald-600 dark:text-emerald-400">{row.BASE_HC}</span> : ''}
                          </td>
                          <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:text-gray-200 dark:border-gray-600">
                            {row.BASE_C2 ? <span className="text-emerald-600 dark:text-emerald-400">{row.BASE_C2}</span> : ''}
                          </td>
                          <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:text-gray-200 dark:border-gray-600">
                            {row.BASE_C3 ? <span className="text-emerald-600 dark:text-emerald-400">{row.BASE_C3}</span> : ''}
                          </td>
                          <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:text-gray-200 dark:border-gray-600">
                            {row.OVERTIME ? <span className="text-orange-600 dark:text-orange-400">{row.OVERTIME}</span> : ''}
                          </td>
                          <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:text-gray-200 dark:border-gray-600">
                            {row.DED_HOUR ? <span className="text-red-600 dark:text-red-400">{row.DED_HOUR}</span> : ''}
                          </td>
                          <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md break-words whitespace-normal dark:text-gray-200 dark:border-gray-600" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
                            {row.VACATION_NM?.trim() ? (
                              <span className="text-purple-600 dark:text-purple-400 text-md sm:text-md font-large lg:text-lg" style={{ fontFamily: 'Vnihelve, sans-serif' }}>{row.VACATION_NM}</span>
                            ) : ''}
                          </td>
                        </tr>
                      );
                    })}
                    {/* Total Row */}
                    {totalRow && (
                      <tr className="bg-blue-500 dark:bg-blue-600 text-white font-bold">
                        <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:border-gray-600">TỔNG</td>
                        <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:border-gray-600">{totalRow.BASE_HC || totalRow.BASETIME || ''}</td>
                        <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:border-gray-600">{totalRow.BASE_C2 || ''}</td>
                        <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:border-gray-600">{totalRow.BASE_C3 || ''}</td>
                        <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:border-gray-600">{totalRow.OVERTIME ? `${totalRow.OVERTIME}` : ''}</td>
                        <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:border-gray-600">{totalRow.DED_HOUR ? `${totalRow.DED_HOUR}` : ''}</td>
                        <td className="border px-1 sm:px-2 md:px-3 py-1 sm:py-2 text-center text-md sm:text-md dark:border-gray-600"></td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : (
            <Card className="p-4 sm:p-6 bg-white dark:bg-black mb-4">
              <div className="flex items-center justify-center py-12">
                <p className="text-gray-600 dark:text-gray-400">Đang tải...</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
