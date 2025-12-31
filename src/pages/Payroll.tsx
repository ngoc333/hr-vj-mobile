import { useState, useEffect, useCallback } from 'react';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { getPaymonthListApi, getUserSalaryApi, getPayslipPeriodApi } from '@/services/api';
import { Loader2, FileDown } from 'lucide-react';
// @ts-ignore
import Vj1SalaryPage from '@/components/Vj1SalaryPage';
// @ts-ignore
import Vj3SalaryPage from '@/components/Vj3SalaryPage';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';
// @ts-ignore
import { exportToPdf } from '@/utils/exportPdf';
// @ts-ignore
import { Vj1SalaryPdf, Vj3SalaryPdf } from '@/components/SalaryPdfDocument';
// @ts-ignore
import { Button } from '@/components/ui/button';

const Payroll = () => {
  // @ts-ignore
  const { user } = useAuth();
  const { setHeaderConfig } = usePageHeader();
  const [salaryData, setSalaryData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Thêm state cho select tháng lương
  const [monthList, setMonthList] = useState<any[]>([]);
  const [monthLoading, setMonthLoading] = useState(false);
  const [monthError, setMonthError] = useState('');
  const [searchCondition, setSearchCondition] = useState({ MONTH: '', PERIOD_DIV: '' });
  const [selectedMonth, setSelectedMonth] = useState('');
  const [periodDiv, setPeriodDiv] = useState('');
  
  // State cho danh sách kỳ lương
  const [periodList, setPeriodList] = useState<any[]>([]);
  const [periodLoading, setPeriodLoading] = useState(false);
  const [periodError, setPeriodError] = useState('');

  const [salaryLoading, setSalaryLoading] = useState(false);
  const [salaryError, setSalaryError] = useState('');
  const [exporting, setExporting] = useState(false);
  const _user = user ? (typeof user === 'string' ? JSON.parse(user) : user) : null;
  const userData = Array.isArray(_user) && _user.length > 0 ? _user[0] : null;

  // Handle Export PDF
  const handleExportPdf = useCallback(async () => {
    if (!salaryData || !Array.isArray(salaryData)) {
      alert('Không có dữ liệu để xuất PDF');
      return;
    }

    const salaryDataArray = salaryData as any[];
    if (salaryDataArray.length === 0) {
      alert('Không có dữ liệu để xuất PDF');
      return;
    }
    const month = (salaryDataArray[0]?.PAY_TEXT || 'thang').replace(/\//g, '-');
    const period = salaryDataArray[0]?.PERIOD_DIV === "001" ? "ky1" : "ky2";
    const filename = `phieu-luong-${month}-${period}.pdf`;
    
    const PdfComponent = userData?.SERVICE_ID === "VJ" ? Vj1SalaryPdf : Vj3SalaryPdf;
    
    await exportToPdf({
      filename,
      document: <PdfComponent data={salaryDataArray} />,
      onStart: () => setExporting(true),
      onComplete: () => setExporting(false),
      onError: (error) => {
        console.error('Export failed:', error);
        setExporting(false);
        alert('Có lỗi xảy ra khi xuất PDF. Vui lòng thử lại.');
      },
    });
  }, [salaryData, userData?.SERVICE_ID]);

  useEffect(() => {
    const fetchMonths = async () => {
      setLoading(true);
      setMonthLoading(true);
      setMonthError('');
      try {
        const res = await getPaymonthListApi({ EMPID: userData?.USERID });
        let monthArr = [];
        if (res.success && res.data) {
          try {
            monthArr = JSON.parse(res.data);
            if (Array.isArray(monthArr)) {
              setMonthList(monthArr);
              // Chọn mặc định tháng gần nhất
              if (monthArr.length > 0) {
                const defaultMonth = monthArr[0].VALUE;
                setSearchCondition(prev => ({
                  ...prev,
                  MONTH: defaultMonth
                }));
                setSelectedMonth(defaultMonth);
              }
            } else {
              setMonthList([]);
              setMonthError('Dữ liệu tháng lương không hợp lệ');
            }
          } catch (e) {
            setMonthList([]);
            setMonthError('Lỗi phân tích dữ liệu tháng lương');
          }
        } else {
          setMonthList([]);
          setMonthError(res.message || 'Không lấy được dữ liệu tháng lương');
        }
      } catch (err) {
        setMonthList([]);
        setMonthError('Lỗi mạng hoặc máy chủ');
      } finally {
        setLoading(false);
        setMonthLoading(false);
      }
    };
    if (userData?.USERID) fetchMonths();
  }, [userData?.USERID]);

  useEffect(() => {
    const fetchPeriods = async () => {
      setPeriodLoading(true);
      setPeriodError('');
      try {
        const res = await getPayslipPeriodApi();
        let periodArr = [];
        if (res.success && res.data) {
          try {
            periodArr = JSON.parse(res.data);
            if (Array.isArray(periodArr)) {
              setPeriodList(periodArr);
              // Chọn mặc định CODE lớn nhất
              if (periodArr.length > 0) {
                // Sắp xếp theo CODE giảm dần và lấy phần tử đầu tiên
                const sortedPeriods = [...periodArr].sort((a, b) => {
                  const codeA = parseInt(a.CODE) || 0;
                  const codeB = parseInt(b.CODE) || 0;
                  return codeB - codeA;
                });
                const defaultPeriod = sortedPeriods[0].CODE;
                setSearchCondition(prev => ({
                  ...prev,
                  PERIOD_DIV: defaultPeriod
                }));
                setPeriodDiv(defaultPeriod);
              }
            } else {
              setPeriodList([]);
              setPeriodError('Dữ liệu kỳ lương không hợp lệ');
            }
          } catch (e) {
            setPeriodList([]);
            setPeriodError('Lỗi phân tích dữ liệu kỳ lương');
          }
        } else {
          setPeriodList([]);
          setPeriodError(res.message || 'Không lấy được dữ liệu kỳ lương');
        }
      } catch (err) {
        setPeriodList([]);
        setPeriodError('Lỗi mạng hoặc máy chủ');
      } finally {
        setPeriodLoading(false);
      }
    };
    fetchPeriods();
  }, []);

  // Set page header
  useEffect(() => {
    setHeaderConfig({
      title: 'Phiếu lương',
      rightAction: salaryData && Array.isArray(salaryData) && (salaryData as any[]).length > 0 ? (
        <Button
          onClick={handleExportPdf}
          disabled={exporting}
          style={{ 
            backgroundColor: '#0f005f', 
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            borderRadius: '8px',
            fontWeight: '600',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            cursor: exporting ? 'not-allowed' : 'pointer',
            opacity: exporting ? 0.7 : 1,
          }}
        >
          {exporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Đang xuất...
            </>
          ) : (
            <>
              <FileDown className="w-4 h-4" />
              Xuất PDF
            </>
          )}
        </Button>
      ) : undefined,
      children: (
        <div className="space-y-4">
          <div className="flex flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tháng lương</label>
              <select
                value={searchCondition.MONTH}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchCondition(prev => ({
                    ...prev,
                    MONTH: val
                  }));
                  setSelectedMonth(val);
                }}
                className="w-full h-12 px-4 text-base bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">Chọn tháng</option>
                {monthList && monthList.map((month: any) => (
                  <option key={month.VALUE} value={month.VALUE}>
                    {month.LABEL}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Kỳ lương</label>
              <select
                value={searchCondition.PERIOD_DIV}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchCondition(prev => ({
                    ...prev,
                    PERIOD_DIV: val
                  }));
                  setPeriodDiv(val);
                }}
                className="w-full h-12 px-4 text-base bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={periodLoading}
              >
                <option value="">Chọn kỳ lương</option>
                {periodList && periodList.map((period: any) => (
                  <option key={period.CODE} value={period.CODE}>
                    {period.NAME}
                  </option>
                ))}
              </select>
              {periodLoading && (
                <div className="flex justify-center items-center py-2">
                  <Loader2 className="animate-spin w-4 h-4 text-primary" />
                </div>
              )}
              {periodError && (
                <p className="text-red-500 dark:text-red-400 text-xs mt-1">{periodError}</p>
              )}
            </div>
          </div>
 
          {monthLoading && (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="animate-spin w-6 h-6 text-primary" />
            </div>
          )}
          {monthError && (
            <p className="text-red-500 dark:text-red-400 text-center mt-2">{monthError}</p>
          )}
          {monthList.length === 0 && !monthLoading && !monthError && (
            <p className="text-center text-gray-500 dark:text-gray-400">Không có dữ liệu tháng lương.</p>
          )}
        </div>
      )
    });

    // Cleanup: clear header when component unmounts
    return () => {
      setHeaderConfig(null);
    };
  }, [setHeaderConfig, searchCondition, monthList, periodList, monthLoading, monthError, periodLoading, periodError, selectedMonth, setSelectedMonth, setPeriodDiv, salaryData, exporting, handleExportPdf]);

  useEffect(() => {
    // Check if all required data is available
    if (!userData?.USERID || !selectedMonth || !periodDiv) {
      setSalaryData(null);
      setSalaryError('');
      return;
    }

    let isMounted = true;
    const controller = new AbortController();

    const fetchSalary = async () => {
      try {
        setSalaryLoading(true);
        setSalaryError('');
        setSalaryData(null);

        const jsonData = {
          serivcE_ID: userData.SERVICE_ID,
          emP_ID: userData.USERID,
          month: selectedMonth,
          perioD_DIV: periodDiv
        };

        const res = await getUserSalaryApi(jsonData);

        // Check if component is still mounted
        if (!isMounted) return;

        if (res.success) {
          try {
            const parsedData = JSON.parse(res.data);
            setSalaryData(parsedData);
          } catch (e) {
            console.error('Error parsing salary data:', e);
            setSalaryError("Không tìm thấy dữ liệu.");
          }
        } else {
          setSalaryError(res.message || "Không lấy được dữ liệu lương.");
        }
      } catch (error) {
        if (!isMounted) return;
        console.error('Error fetching salary:', error);
        setSalaryError("Có lỗi xảy ra khi lấy dữ liệu lương.");
      } finally {
        if (isMounted) {
          setSalaryLoading(false);
        }
      }
    };

    fetchSalary();

    // Cleanup function
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [userData?.USERID, selectedMonth, periodDiv]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-600 dark:text-gray-400">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <div className="container mx-auto px-4 h-full">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          {/* Salary Data Display */}
          <div className="w-full text-center flex-1">
          {salaryLoading ? (
            <div className="flex justify-center items-center py-12">
              <p className="text-gray-600 dark:text-gray-400">Đang tải...</p>
            </div>
          ) : salaryError ? (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
              {salaryError}
            </div>
          ) : salaryData ? (
            Array.isArray(salaryData) && (salaryData as any[]).length > 0 ? (
              userData?.SERVICE_ID === "VJ" ? (
                <Vj1SalaryPage 
                  data={salaryData} 
                  selectedMonth={selectedMonth}
                  periodDiv={periodDiv}
                  monthList={monthList}
                  periodList={periodList}
                />
              ) : (
                <Vj3SalaryPage 
                  data={salaryData}
                  selectedMonth={selectedMonth}
                  periodDiv={periodDiv}
                  monthList={monthList}
                  periodList={periodList}
                />
              )
            ) : (
              <p className="text-gray-600 dark:text-gray-400">Không có dữ liệu lương cho tháng này.</p>
            )
          ) : (
            <p className="text-gray-600 dark:text-gray-400">Vui lòng chọn tháng để xem thông tin lương.</p>
          )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payroll; 