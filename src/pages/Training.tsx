import React, { useState, useEffect } from 'react';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { getSkillTrainingApi } from '@/services/api';
import { Calendar } from 'lucide-react';
// @ts-ignore
import { Card } from '@/components/ui/card';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';

type TrainingTab = 'training' | 'multiskill' | 'schedule';

interface TrainingHistoryItem {
  WAVE_ID: number;
  TRAINING_CD: string;
  TRAINING_NM: string;
  START_DATE: string;
  END_DATE: string;
  HOUR: number | null;
  SCORE: number | null;
  SCORE02: number | null;
  SCORE03: number | null;
  GRADE: string | null;
  RESULT: string;
  PRE_TEST: number | null;
  POST_TEST: number | null;
  IMPROVEMENT: string | null;
}

interface MultiSkillItem {
  AREA_NM: string;
  PROCESS_NM: string;
  SKILL_NAME: string;
  SCORE: string;
  CERT_QUARTER: string;
  TRAINING_DT: string | null;
  TRAINING_DT_TO: string | null;
  ROTATION_DT: string | null;
  ROTATION_DT_TO: string | null;
}

export default function Training() {
  const { setHeaderConfig } = usePageHeader();
  const [selectedTab, setSelectedTab] = useState<TrainingTab>('training');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trainingHistory, setTrainingHistory] = useState<TrainingHistoryItem[]>([]);
  const [multiSkills, setMultiSkills] = useState<MultiSkillItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  // @ts-ignore
  const { user } = useAuth();

  const getUserInfo = () => {
    try {
      if (user) {
        if (typeof user === 'string') {
          const parsed = JSON.parse(user);
          return Array.isArray(parsed) ? parsed[0] : parsed;
        }
        return Array.isArray(user) ? user[0] : user;
      }
      return null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (selectedTab === 'training' || selectedTab === 'multiskill') {
      fetchTrainingData();
    }
    // Reset search term when switching tabs
    setSearchTerm('');
  }, [selectedTab]);

  const fetchTrainingData = async () => {
    setLoading(true);
    setError(null);

    const userInfo = getUserInfo();
    const empId = userInfo?.USERID || userInfo?.EMPID || '';

    if (!empId) {
      setError('Không thể lấy thông tin nhân viên');
      setLoading(false);
      return;
    }

    try {
      const response = await getSkillTrainingApi(empId);

      if (response && response.success && response.data) {
        try {
          // Parse training history
          const historyString = response.data.trainingHistory || '[]';
          const historyArray = JSON.parse(historyString);
          setTrainingHistory(Array.isArray(historyArray) ? historyArray : []);
          
          // Parse multi skills
          const multiSkillsString = response.data.multiSkills || '[]';
          const multiSkillsArray = JSON.parse(multiSkillsString);
          setMultiSkills(Array.isArray(multiSkillsArray) ? multiSkillsArray : []);
        } catch (parseError) {
          console.error('Error parsing data:', parseError);
          setError('Lỗi khi xử lý dữ liệu từ server');
          setTrainingHistory([]);
          setMultiSkills([]);
        }
      } else {
        setError(response?.message || 'Không thể tải dữ liệu huấn luyện');
        setTrainingHistory([]);
        setMultiSkills([]);
      }
    } catch (err) {
      console.error('Error fetching training data:', err);
      setError('Đã xảy ra lỗi khi tải dữ liệu');
      setTrainingHistory([]);
      setMultiSkills([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string | null): string => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('vi-VN');
    } catch {
      return dateStr;
    }
  };

  const PieChartIcon = ({ score }: { score: string | number | null }) => {
    if (score === null || score === undefined || score === '-') {
      return <span className="text-gray-400">-</span>;
    }

    const numScore = typeof score === 'string' ? parseFloat(score) : score;
    if (isNaN(numScore)) {
      return <span className="text-gray-400">-</span>;
    }

    const size = 32;
    const radius = 14;
    const center = size / 2;
    
    // Calculate filled percentage (0-100)
    const percentage = Math.min(Math.max(numScore, 0), 100);
    
    // Calculate angle in radians (start from top, clockwise)
    const angle = (percentage / 100) * 2 * Math.PI - Math.PI / 2;
    
    // Determine if we need large arc flag (for > 50%)
    const largeArcFlag = percentage > 50 ? 1 : 0;
    
    // Calculate end point of arc
    const endX = center + radius * Math.cos(angle);
    const endY = center + radius * Math.sin(angle);

    return (
      <div className="flex items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Background circle (unfilled portion) */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="3"
            className="dark:stroke-gray-600"
          />
          {/* Filled portion using path */}
          {percentage > 0 && (
            <path
              d={`M ${center} ${center - radius} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY} L ${center} ${center} Z`}
              fill="#4b5563"
              className="dark:fill-gray-500"
            />
          )}
        </svg>
      </div>
    );
  };

  const filteredTrainingHistory = trainingHistory.filter((item) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (item.TRAINING_NM && item.TRAINING_NM.toLowerCase().includes(term)) ||
      (item.TRAINING_CD && item.TRAINING_CD.toLowerCase().includes(term)) ||
      (item.RESULT && item.RESULT.toLowerCase().includes(term))
    );
  });

  const filteredMultiSkills = multiSkills.filter((item) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (item.SKILL_NAME && item.SKILL_NAME.toLowerCase().includes(term)) ||
      (item.PROCESS_NM && item.PROCESS_NM.toLowerCase().includes(term)) ||
      (item.AREA_NM && item.AREA_NM.toLowerCase().includes(term))
    );
  });

  // Set page header
  useEffect(() => {
    setHeaderConfig({
      title: 'Huấn luyện & Đa kỹ năng',
      children: (
        <div className="space-y-4">
          {/* Tab Selector and Search Box */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span className="font-semibold text-gray-700 dark:text-gray-300">Chọn loại</span>
              </div>
              <div className="flex rounded-lg border-2 overflow-hidden" style={{ borderColor: '#0f005f' }}>
                <button
                  onClick={() => setSelectedTab('training')}
                  className={`px-4 py-2 font-medium transition-colors ${selectedTab === 'training'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                >
                  Huấn Luyện
                </button>
                <button
                  onClick={() => setSelectedTab('multiskill')}
                  className={`px-4 py-2 font-medium transition-colors border-l-2 ${selectedTab === 'multiskill'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  style={{ borderColor: '#0f005f' }}
                >
                  Đa Kỹ Năng
                </button>
                <button
                  onClick={() => setSelectedTab('schedule')}
                  className={`px-4 py-2 font-medium transition-colors border-l-2 ${selectedTab === 'schedule'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  style={{ borderColor: '#0f005f' }}
                >
                  Lịch Học
                </button>
              </div>
            </div>
            
            {/* Search Box */}
            {selectedTab === 'training' && (
              <input
                type="text"
                placeholder="Tìm kiếm theo tên khóa học, mã khóa hoặc kết quả..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
              />
            )}
            {selectedTab === 'multiskill' && (
              <input
                type="text"
                placeholder="Tìm kiếm theo tên kỹ năng, công đoạn hoặc khu vực..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
              />
            )}
            {selectedTab === 'schedule' && (
              <input
                type="text"
                placeholder="Tìm kiếm theo khóa học, giảng viên, địa điểm hoặc phòng ban..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
              />
            )}
          </div>
        </div>
      )
    });

    return () => {
      setHeaderConfig(null);
    };
  }, [setHeaderConfig, selectedTab, searchTerm]);

  const renderContent = () => {
    switch (selectedTab) {
      case 'training':
        return (
          <Card className="p-2 sm:p-4 md:p-6 bg-white dark:bg-black">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-gray-600 dark:text-gray-400">Đang tải...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
                {error}
              </div>
            ) : (
              <div>
                <div className="overflow-x-auto -mx-2 sm:mx-0">
                  <table className="w-full border text-xs sm:text-sm dark:border-gray-600" style={{ tableLayout: 'auto', minWidth: '100%' }}>
                  <thead>
                    <tr className="bg-gray-100 dark:bg-gray-800">
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '10%' }}>STT</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '22.5%' }}>Bắt đầu</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '22.5%' }}>Kết thúc</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '15%' }}>Giờ</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '30%' }}>Kết quả</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTrainingHistory.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="border px-2 sm:px-3 py-4 text-center text-gray-600 dark:text-gray-400 dark:border-gray-600">
                          {trainingHistory.length === 0 ? 'Không có dữ liệu' : 'Không tìm thấy kết quả'}
                        </td>
                      </tr>
                    ) : (
                      filteredTrainingHistory.map((item, index) => (
                        <React.Fragment key={item.WAVE_ID}>
                          <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <td rowSpan={2} className="border px-2 sm:px-3 py-2 text-center text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 align-middle" style={{ verticalAlign: 'middle' }}>
                              {index + 1}
                            </td>
                            <td className="border px-2 sm:px-3 py-2 text-center text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600">
                              {formatDate(item.START_DATE)}
                            </td>
                            <td className="border px-2 sm:px-3 py-2 text-center text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600">
                              {formatDate(item.END_DATE)}
                            </td>
                            <td className="border px-2 sm:px-3 py-2 text-center text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600">
                              {item.HOUR ? item.HOUR.toFixed(1) : '-'}
                            </td>
                            <td className="border px-2 sm:px-3 py-2 text-center text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600">
                              {item.RESULT || '-'}
                            </td>
                          </tr>
                          <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <td colSpan={4} className="border px-2 sm:px-3 py-2 text-left text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 break-words bg-gray-50 dark:bg-gray-900/50">
                              <span className="font-semibold">Khóa: </span>
                              {item.TRAINING_NM || item.TRAINING_CD || ''}
                            </td>
                          </tr>
                        </React.Fragment>
                      ))
                    )}
                  </tbody>
                  </table>
                </div>
              </div>
            )}
          </Card>
        );
      case 'multiskill':
        return (
          <Card className="p-2 sm:p-4 md:p-6 bg-white dark:bg-black">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <p className="text-gray-600 dark:text-gray-400">Đang tải...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
                {error}
              </div>
            ) : (
              <div>
                <div className="overflow-x-auto -mx-2 sm:mx-0">
                  <table className="w-full border text-xs sm:text-sm dark:border-gray-600" style={{ tableLayout: 'auto', minWidth: '100%' }}>
                    <thead>
                      <tr className="bg-gray-100 dark:bg-gray-800">
                        <th rowSpan={2} className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '10%' }}>STT</th>
                        <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" colSpan={4}>Kỹ Năng</th>
                      </tr>
                      <tr className="bg-gray-100 dark:bg-gray-800">
                        <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '30%' }}>Công đoạn</th>
                        <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '15%' }}>Điểm</th>
                        <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '22.5%' }}>HL Từ</th>
                        <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '22.5%' }}>HL Đến</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMultiSkills.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="border px-2 sm:px-3 py-4 text-center text-gray-600 dark:text-gray-400 dark:border-gray-600">
                            {multiSkills.length === 0 ? 'Không có dữ liệu' : 'Không tìm thấy kết quả'}
                          </td>
                        </tr>
                      ) : (
                        filteredMultiSkills.map((item, index) => (
                          <React.Fragment key={`${item.SKILL_NAME}-${index}`}>
                            <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                              <td rowSpan={2} className="border px-2 sm:px-3 py-2 text-center text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 align-middle" style={{ verticalAlign: 'middle' }}>
                                {index + 1}
                              </td>
                              <td colSpan={4} className="border px-2 sm:px-3 py-2 text-left text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 break-words font-semibold bg-gray-50 dark:bg-gray-900/50" style={{ fontFamily: 'Vnihelve, sans-serif' }}>
                                {item.SKILL_NAME ? item.SKILL_NAME: '-'}
                              </td>
                            </tr>
                            <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                              <td className="border px-2 sm:px-3 py-2 text-center text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600">
                                {item.PROCESS_NM || '-'}
                              </td>
                              <td className="border px-2 sm:px-3 py-2 text-center text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600">
                                <PieChartIcon score={item.SCORE} />
                              </td>
                              <td className="border px-2 sm:px-3 py-2 text-center text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600">
                                {formatDate(item.TRAINING_DT)}
                              </td>
                              <td className="border px-2 sm:px-3 py-2 text-center text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600">
                                {formatDate(item.TRAINING_DT_TO)}
                              </td>
                            </tr>
                          </React.Fragment>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </Card>
        );
      case 'schedule':
        return (
          <Card className="p-2 sm:p-4 md:p-6 bg-white dark:bg-black">
            <div>
              <div className="overflow-x-auto -mx-2 sm:mx-0">
                <table className="w-full border text-xs sm:text-sm dark:border-gray-600" style={{ tableLayout: 'auto', minWidth: '100%' }}>
                  <thead>
                    <tr className="bg-gray-100 dark:bg-gray-800">
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '5%' }}>STT</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '20%' }}>Khóa</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '12%' }}>Ngày</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '10%' }}>Giờ</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '15%' }}>Giảng Viên</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '15%' }}>Địa điểm</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '13%' }}>Phòng Ban</th>
                      <th className="border px-2 sm:px-3 py-2 text-xs sm:text-sm dark:text-gray-200 dark:border-gray-600 text-center" style={{ width: '10%' }}>Trạng Thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td colSpan={8} className="border px-2 sm:px-3 py-4 text-center text-gray-600 dark:text-gray-400 dark:border-gray-600">
                        Không có dữ liệu
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-full w-full">
      <div className="container mx-auto px-4 h-full">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          {/* Content Section */}
          <div className="flex-1 pb-6">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
}

