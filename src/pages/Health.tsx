import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield,
  User,
  HardHat,
  Pill,
  Activity,
  ChevronRight,
  Loader2,
  Eye,
  TrendingUp,
  Heart,
  Stethoscope,
  Thermometer,
  Syringe,
  Clipboard,
  FileText,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info,
  Plus,
  Minus,
  Star,
  Settings,
  Home,
  Phone,
  Mail,
  MapPin,
  Camera,
  Image,
  Video,
  Music,
  Download,
  Upload,
  Search,
  Filter,
  Edit,
  Trash2,
  Save,
  Copy,
  Share,
  Lock,
  Unlock,
  Wifi,
  Battery,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Repeat,
  Shuffle,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Move,
  Layers,
  Grid,
  List,
  BarChart,
  PieChart,
  LineChart,
  Database,
  Server,
  Cloud,
  Folder,
  File,
  Archive,
  Package,
  Truck,
  Car,
  Bike,
  Plane,
  Train,
  Bus,
  Ship,
  Rocket,
  Globe,
  Compass,
  Navigation,
  Target,
  Flag,
  Award,
  Trophy,
  Medal,
  Gift,
  ShoppingCart,
  CreditCard,
  DollarSign,
  Percent,
  Calculator,
  Briefcase,
  Building,
  Factory,
  Store,
  Warehouse,
  School,
  GraduationCap,
  BookOpen,
  Bookmark,
  Library,
  Newspaper,
  MessageCircle,
  MessageSquare,
  Send,
  Inbox,
  Users,
  UserPlus,
  UserMinus,
  UserCheck,
  UserX,
  Crown,
  Key,
  Zap,
  Flame,
  Sun,
  Moon,
  CloudRain,
  CloudSnow,
  Wind,
  Umbrella,
  Rainbow,
  Sunrise,
  Sunset
} from 'lucide-react';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { useNavbarBack } from '@/contexts/NavbarBackContext';
// @ts-ignore
import { usePageHeader } from '@/contexts/PageHeaderContext';
// @ts-ignore
import { 
  getHealthMenu,
  getHealthSummnary, 
  getHealthHearing, 
  getHealthMedDose, 
  getHealthTreatment, 
  getHealthBloodPressure 
// @ts-ignore
} from '@/services/api';
import { Card } from '@/components/ui/card';

interface HealthCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  borderColor: string;
  iconBgColor: string;
  onClick: () => void;
}

const HealthCard = ({ title, subtitle, icon, borderColor, iconBgColor, onClick }: HealthCardProps) => (
  <div 
    className={`bg-white dark:bg-gray-800 rounded-2xl p-4 mb-4 cursor-pointer hover:shadow-lg transition-all duration-200 border-l-4 ${borderColor}`}
    onClick={onClick}
  >
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <div className={`w-12 h-12 ${iconBgColor} rounded-full flex items-center justify-center`}>
          {icon}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-gray-800 dark:text-gray-200 text-base mb-1">{title}</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm italic">{subtitle}</p>
        </div>
      </div>
      <ChevronRight className="w-6 h-6 text-gray-400" />
    </div>
  </div>
);

export default function Health() {
  // @ts-ignore
  const { user } = useAuth();
  const navigate = useNavigate();
  const { setHeaderConfig } = usePageHeader();
  // @ts-ignore
  const { setBackConfig } = useNavbarBack();
  const [currentView, setCurrentView] = useState<string>('main');
  const [loading, setLoading] = useState(false);
  const [healthData, setHealthData] = useState<any>(null);
  const [error, setError] = useState('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [currentCardId, setCurrentCardId] = useState<string>('');
  const [healthCards, setHealthCards] = useState<any[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [medicineDetails, setMedicineDetails] = useState<{[key: string]: any}>({});
  const [loadingDetails, setLoadingDetails] = useState<Set<number>>(new Set());

  // Configure navbar back button behavior
  useEffect(() => {
    if (currentView === 'main') {
      // Show simple back button when in main health view - goes to dashboard
      setBackConfig({
        showPopover: false, // No popover needed, just direct navigation
        onBackToMain: () => {
          // Clear header config first
          setHeaderConfig(null);
          // Navigate to dashboard
          navigate('/dashboard');
        },
        mainLabel: 'Quay về Menu chính',
        healthLabel: 'Quay về Menu Sức khỏe'
      });
    } else {
      // Show popover when in list or detail view
      setBackConfig({
        showPopover: true,
        onBackToMain: () => {
          // Clear header config first
          setHeaderConfig(null);
          // Clear all health-related state before navigating
          setCurrentView('main');
          setHealthData(null);
          setError('');
          setCurrentCardId('');
          setSelectedRecord(null);
          setExpandedRows(new Set());
          // Navigate to dashboard
          setTimeout(() => {
            navigate('/dashboard');
          }, 100);
        },
        onBackToHealth: () => {
          // Reset to health main view
          setCurrentView('main');
          setHealthData(null);
          setError('');
          setCurrentCardId('');
          setSelectedRecord(null);
          setExpandedRows(new Set());
        },
        mainLabel: 'Quay về Menu chính',
        healthLabel: 'Quay về Menu Sức khỏe'
      });
    }

    // Cleanup on unmount
    return () => {
      setBackConfig(null);
    };
  }, [currentView, navigate, setBackConfig, setHeaderConfig]);

  // Fetch health data function - must be defined before handleYearChange
  const fetchHealthData = useCallback(async (cardId: string, year?: string) => {
    const userData = getUserData();
    if (!userData) {
      setError('Không thể lấy thông tin người dùng');
      return;
    }

    setLoading(true);
    setError('');
    setHealthData([]);

    const selectedYearInt = parseInt(year || selectedYear);
    
    try {
      // Thử các format khác nhau cho WORK_YYMM
      let currentYearMonth;
      if (cardId === 'insurance-checkup') {
        // Có thể API yêu cầu format YYMM thay vì YYYYMM
        const yearStr = selectedYearInt.toString();
        currentYearMonth = `${yearStr}01`; // 2401, 2501
      } else {
        currentYearMonth = `${selectedYearInt}01`;
      }
      
      const currentDate = `${selectedYearInt}-01-01`;
      let response;
      
      switch (cardId) {
        case 'annual-checkup':
          response = await getHealthSummnary(userData.USERID, selectedYearInt);
          break;
        case 'insurance-checkup':
          response = await getHealthTreatment(
            'Q_HEAD', 
            userData.SERVICE_ID || 'VJ', 
            userData.COMPANY || 'VJ', 
            userData.USERID, 
            '1', 
            currentYearMonth
          );
          
          // Kiểm tra response structure đặc biệt cho insurance-checkup
          if (response && response.success) {
            if (response.data && typeof response.data === 'string') {
              try {
                const parsedData = JSON.parse(response.data);
                response.data = parsedData;
              } catch (parseError) {
                console.error("Error parsing response.data string:", parseError);
              }
            }
          }
          break;
        case 'occupational-health':
          response = await getHealthHearing(
            userData.SERVICE_ID || 'VJ', 
            userData.COMPANY || 'VJ', 
            userData.USERID, 
            currentYearMonth
          );
          break;
        case 'daily-medicine':
          response = await getHealthMedDose(
            'Q_HEAD', 
            userData.SERVICE_ID || 'VJ', 
            userData.COMPANY || 'VJ', 
            userData.USERID, 
            currentYearMonth, 
            currentDate, 
            '004', 
            '1'
          );

          break;
        case 'medicine-treatment':
          response = await getHealthTreatment(
            'Q_HEAD', 
            userData.SERVICE_ID || 'VJ', 
            userData.COMPANY || 'VJ', 
            userData.USERID, 
            '1', 
            currentYearMonth
          );
          
          // Kiểm tra response structure đặc biệt cho medicine-treatment
          if (response && response.success) {
            if (response.data && typeof response.data === 'string') {
              try {
                const parsedData = JSON.parse(response.data);
                response.data = parsedData;
              } catch (parseError) {
                console.error("Error parsing response.data string:", parseError);
              }
            }
          }
          break;
        case 'blood-pressure':
          response = await getHealthBloodPressure(
            userData.SERVICE_ID || 'VJ', 
            userData.COMPANY || 'VJ', 
            userData.USERID, 
            selectedYearInt
          );
          break;
        default:
          // Sử dụng apiFunction từ card để xác định API call
          const card = healthCards.find(c => c.id === cardId);
          if (card?.apiFunction) {
            switch (card.apiFunction) {
              case 'getHealthMedDose':
                response = await getHealthMedDose(
                  'Q_HEAD', 
                  userData.SERVICE_ID || 'VJ', 
                  userData.COMPANY || 'VJ', 
                  userData.USERID, 
                  currentYearMonth, 
                  currentDate, 
                  '004', 
                  '1'
                );
                break;
              case 'getHealthTreatment':
                response = await getHealthTreatment(
                  'Q_HEAD', 
                  userData.SERVICE_ID || 'VJ', 
                  userData.COMPANY || 'VJ', 
                  userData.USERID, 
                  '1', 
                  currentYearMonth
                );
                
                // Kiểm tra response structure đặc biệt cho getHealthTreatment
                if (response && response.success) {
                  if (response.data && typeof response.data === 'string') {
                    try {
                      const parsedData = JSON.parse(response.data);
                      response.data = parsedData;
                    } catch (parseError) {
                      console.error("Error parsing response.data string:", parseError);
                    }
                  }
                }
                break;
              default:
                throw new Error(`Unsupported API function: ${card.apiFunction}`);
            }
          } else {
            throw new Error('Invalid health card ID');
          }
      }

      if (response && response.success && response.data) {
       
        let dataToSet = response.data;
        
        // Xử lý trường hợp response.data là string JSON
        if (typeof response.data === 'string') {
          try {
            const parsed = JSON.parse(response.data);
            dataToSet = parsed;
          } catch (parseError) {
            console.error('Error parsing JSON string:', parseError);
            dataToSet = [];
          }
        }
        
        // Xử lý array/object
        if (Array.isArray(dataToSet)) {
          dataToSet = dataToSet.length > 0 ? dataToSet : [];
        } else if (dataToSet && typeof dataToSet === 'object') {
          dataToSet = Object.keys(dataToSet).length > 0 ? [dataToSet] : [];
        } else {
          dataToSet = [];
        }
        setHealthData(dataToSet);
        
        if (Array.isArray(dataToSet) && dataToSet.length === 0) {
          setError(`Không có dữ liệu cho năm ${selectedYearInt}`);
        }
      } else {
        setHealthData([]);
        if (response && response.msg) {
          setError(response.msg);
        } else if (response && response.message) {
          setError(response.message);
        } else if (response && !response.success) {
          setError(response.message || `Lỗi API cho năm ${selectedYearInt}`);
        } else {
          setError(`Không có dữ liệu cho năm ${selectedYearInt}`);
        }
      }
    } catch (err) {
      console.error('Error fetching health data:', err);
      setHealthData([]);
      
      const error = err as any;
      if (error?.response?.status === 500) {
        setError(`Lỗi server khi tải dữ liệu năm ${selectedYearInt}`);
      } else if (error?.response?.status === 401) {
        setError('Phiên đăng nhập đã hết hạn');
      } else if (error?.response?.status === 404) {
        setError(`Không tìm thấy dữ liệu cho năm ${selectedYearInt}`);
      } else {
        setError('Đã xảy ra lỗi khi tải dữ liệu');
      }
    } finally {
      setLoading(false);
    }
  }, [selectedYear, healthCards]);

  // Handle year change function - must be defined before header useEffect
  const handleYearChange = useCallback((newYear: string) => {
    setSelectedYear(newYear);
    setError('');
    setExpandedRows(new Set()); // Reset expanded rows when changing year
    
    if (currentCardId === 'daily-medicine' && selectedRecord) {
      setSelectedRecord(null);
      fetchHealthData('daily-medicine', newYear);
    } else if (currentCardId) {
      fetchHealthData(currentCardId, newYear);
    }
  }, [currentCardId, selectedRecord, fetchHealthData]);

  // Configure page header
  useEffect(() => {
    if (currentView === 'main') {
      setHeaderConfig({
        title: 'Sức khỏe',
        children: null
      });
    } else if (currentView === 'list') {
      // Set header for list views with year selector
      const card = healthCards.find(c => c.id === currentCardId);
      const displayTitle = card?.title || 'Sức khỏe';
      
      // Generate available years (current year and previous year only)
      const currentYear = new Date().getFullYear();
      const availableYears = [currentYear.toString(), (currentYear - 1).toString()];
      
      setHeaderConfig({
        title: displayTitle,
        children: (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span className="font-semibold text-gray-700 dark:text-gray-300">Chọn năm:</span>
              </div>
              <div className="flex rounded-lg border-2 overflow-hidden" style={{ borderColor: '#0f005f' }}>
                <button
                  onClick={() => handleYearChange(availableYears[1])}
                  className={`px-4 py-2 font-medium transition-colors ${selectedYear === availableYears[1]
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                >
                  {availableYears[1]}
                </button>
                <button
                  onClick={() => handleYearChange(availableYears[0])}
                  className={`px-4 py-2 font-medium transition-colors border-l-2 ${selectedYear === availableYears[0]
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  style={{ borderColor: '#0f005f' }}
                >
                  {availableYears[0]}
                </button>
              </div>
            </div>
          </div>
        )
      });
    } else if (currentView === 'detail') {
      // Set header for detail views
      setHeaderConfig({
        title: 'Chi tiết sức khỏe',
        children: null
      });
    }

    return () => {
      setHeaderConfig(null);
    };
  }, [currentView, setHeaderConfig, healthCards, currentCardId, selectedYear]);

  // Handle browser back button - simple approach
  useEffect(() => {
    const handlePopState = () => {
      if (currentView !== 'main') {
        // If we're in a sub-view and browser back is pressed, go to main view
        setCurrentView('main');
        setHealthData(null);
        setError('');
        setCurrentCardId('');
        setSelectedRecord(null);
        setExpandedRows(new Set());
      }
    };

    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [currentView]);

  // Dynamic icon mapping - tự động parse icon từ API
  const getIconComponent = (iconString: string) => {
    if (!iconString) return <Activity className="w-6 h-6 text-gray-600" />;
    
    
    // Icon mapping object - chỉ sử dụng những icons đã import
    const iconMap: { [key: string]: any } = {
      Shield, User, HardHat, Pill, Activity, Eye, TrendingUp, Heart, Stethoscope,
      Thermometer, Syringe, Clipboard, FileText, Calendar, Clock, AlertCircle,
      CheckCircle, XCircle, Info, Plus, Minus, Star, Settings, Home, Phone,
      Mail, MapPin, Camera, Image, Video, Music, Download, Upload, Search,
      Filter, Edit, Trash2, Save, Copy, Share, Lock, Unlock, Wifi, Battery,
      Volume2, VolumeX, Play, Pause, Square, SkipBack, SkipForward, Repeat,
      Shuffle, Maximize, Minimize, RotateCcw, RotateCw, ZoomIn, ZoomOut,
      Move, Layers, Grid, List, BarChart, PieChart, LineChart,
      Database, Server, Cloud, Folder, File, Archive, Package, Truck, Car,
      Bike, Plane, Train, Bus, Ship, Rocket, Globe, Compass, Navigation,
      Target, Flag, Award, Trophy, Medal, Gift, ShoppingCart, CreditCard,
      DollarSign, Percent, Calculator, Briefcase, Building, Factory, Store,
      Warehouse, School, GraduationCap, BookOpen, Bookmark, Library, Newspaper,
      MessageCircle, MessageSquare, Send, Inbox, Users, UserPlus,
      UserMinus, UserCheck, UserX, Crown, Key, Zap, Flame,
      Sun, Moon, CloudRain, CloudSnow, Wind, Umbrella, Rainbow, Sunrise, Sunset
    };
    
    // Extract icon name từ string (tìm tên icon trong <>)
    const iconNameMatch = iconString.match(/<(\w+)/);
    const iconName = iconNameMatch ? iconNameMatch[1] : 'Activity';
    
    // Extract className từ string
    const classNameMatch = iconString.match(/className="([^"]+)"/);
    const className = classNameMatch ? classNameMatch[1] : 'w-6 h-6 text-gray-600';
    
    // Lấy icon component từ map
    const IconComponent = iconMap[iconName] || Activity;
    
    // Return React component với className từ API
    return <IconComponent className={className} />;
  };

  // Get user data for API calls
  const getUserData = () => {
    if (user) {
      try {
        const userArray = typeof user === 'string' ? JSON.parse(user) : user;
        if (Array.isArray(userArray) && userArray.length > 0) {
          return userArray[0];
        }
      } catch (parseError) {
        console.error('Error parsing user data:', parseError);
      }
    }
    return null;
  };

  // Load health cards from API
  useEffect(() => {
    const loadHealthCards = async () => {
      const userData = getUserData();
      if (!userData) {
        console.log('No user data found');
        setLoadingCards(false);
        return;
      }

      try {
        setLoadingCards(true);

        const response = await getHealthMenu(
          userData.SERVICE_ID || 'VJ',
          userData.USERID
        );

        if (response?.success && response?.data?.menu) {
          // ✅ menu là object → convert sang array
          const rawMenu = response.data.menu;
          let menuArr: any[] = [];

          try {
            if (Array.isArray(rawMenu)) {
              // ✅ Case 1: đã là array
              menuArr = rawMenu;
            } else if (typeof rawMenu === 'string') {
              // ✅ Case 2: JSON string → parse
              const parsed = JSON.parse(rawMenu);
              menuArr = Array.isArray(parsed) ? parsed : Object.values(parsed);
            } else if (typeof rawMenu === 'object') {
              // ✅ Case 3: object → values
              menuArr = Object.values(rawMenu);
            }
          } catch (err) {
            console.error('Parse menu failed:', err);
            menuArr = [];
          }

          const mappedCards = menuArr.map((item: any) => {            
            
            // Sử dụng dynamic icon parsing
            const icon = getIconComponent(item.ICON);
            
            const result = {
              id: item.ID,
              title: item.TITLE,
              subtitle: item.SUBTITLE,
              icon: icon, // Dynamic React component từ API
              borderColor: item.B_COLOR || 'border-gray-300',
              iconBgColor: item.ICON_COLOR || 'bg-gray-100',
              apiFunction: item.API_FUNC
            };
          
            return result;
          });

          setHealthCards(mappedCards);
        } else {
          console.log('No menu data in response or response failed');
          // Fallback data for testing
          const fallbackCards = [
            {
              id: 'annual-checkup',
              title: 'KẾT QUẢ KHÁM SỨC KHỎE ĐỊNH KỲ',
              subtitle: 'Xem kết quả khám sức khỏe định kỳ hàng năm',
              icon: <Activity className="w-6 h-6 text-blue-600" />,
              borderColor: 'border-blue-500',
              iconBgColor: 'bg-blue-100',
              apiFunction: 'getHealthSummnary'
            },
            {
              id: 'daily-medicine',
              title: 'CẤP THUỐC KHÁM BẢO HIỂM',
              subtitle: 'Danh sách thuốc được cấp từ bảo hiểm y tế',
              icon: <Pill className="w-6 h-6 text-green-600" />,
              borderColor: 'border-green-500',
              iconBgColor: 'bg-green-100',
              apiFunction: 'getHealthMedDose'
            },
            {
              id: 'blood-pressure',
              title: 'THEO DÕI HUYẾT ÁP',
              subtitle: 'Lịch sử đo huyết áp và theo dõi sức khỏe',
              icon: <Heart className="w-6 h-6 text-red-600" />,
              borderColor: 'border-red-500',
              iconBgColor: 'bg-red-100',
              apiFunction: 'getHealthBloodPressure'
            }
          ];
          setHealthCards(fallbackCards);
        }
      } catch (error) {
        console.error('Error loading health cards:', error);
        // Fallback data for testing
        const fallbackCards = [
          {
            id: 'annual-checkup',
            title: 'KẾT QUẢ KHÁM SỨC KHỎE ĐỊNH KỲ',
            subtitle: 'Xem kết quả khám sức khỏe định kỳ hàng năm',
            icon: <Activity className="w-6 h-6 text-blue-600" />,
            borderColor: 'border-blue-500',
            iconBgColor: 'bg-blue-100',
            apiFunction: 'getHealthSummnary'
          },
          {
            id: 'daily-medicine',
            title: 'CẤP THUỐC KHÁM BẢO HIỂM',
            subtitle: 'Danh sách thuốc được cấp từ bảo hiểm y tế',
            icon: <Pill className="w-6 h-6 text-green-600" />,
            borderColor: 'border-green-500',
            iconBgColor: 'bg-green-100',
            apiFunction: 'getHealthMedDose'
          },
          {
            id: 'blood-pressure',
            title: 'THEO DÕI HUYẾT ÁP',
            subtitle: 'Lịch sử đo huyết áp và theo dõi sức khỏe',
            icon: <Heart className="w-6 h-6 text-red-600" />,
            borderColor: 'border-red-500',
            iconBgColor: 'bg-red-100',
            apiFunction: 'getHealthBloodPressure'
          }
        ];
        setHealthCards(fallbackCards);
      } finally {
        setLoadingCards(false);
      }
    };

    loadHealthCards();
  }, [user]);

  const handleCardClick = (cardId: string) => {
    setCurrentView('list');
    setCurrentCardId(cardId);
    setExpandedRows(new Set()); // Reset expanded rows when switching cards
    fetchHealthData(cardId);
  };

  const toggleRowExpansion = (index: number) => {
    const newExpandedRows = new Set<number>();
    if (!expandedRows.has(index)) {
      // Chỉ mở row được click, đóng tất cả các row khác
      newExpandedRows.add(index);
    }
    // Nếu row đã mở thì đóng nó (newExpandedRows sẽ empty)
    setExpandedRows(newExpandedRows);
  };

  const loadMedicineDetails = async (item: any, index: number) => {
    const userData = getUserData();
    if (!userData || !item.SEQ_NO) {
      console.log('No user data or SEQ_NO found');
      return;
    }

    const detailKey = `${item.SEQ_NO}_${index}`;
    
    // If already loaded and expanded, just close it
    if (medicineDetails[detailKey] && expandedRows.has(index)) {
      toggleRowExpansion(index);
      return;
    }

    // If already loaded but not expanded, just expand it (and close others)
    if (medicineDetails[detailKey]) {
      toggleRowExpansion(index);
      return;
    }

    // Set loading state
    const newLoadingDetails = new Set(loadingDetails);
    newLoadingDetails.add(index);
    setLoadingDetails(newLoadingDetails);

    try {
      const currentYear = new Date().getFullYear();
      const currentYearMonth = `${currentYear}01`;

      // Xác định API call dựa trên card type
      const card = healthCards.find(c => c.id === currentCardId);
      let response;

      if (card?.apiFunction === 'getHealthMedDose' || currentCardId === 'daily-medicine') {
        // Sử dụng getHealthMedDose cho "cấp thuốc liều hàng ngày"
        response = await getHealthMedDose(
          'Q_DT', // Type for detail query
          userData.SERVICE_ID || 'VJ',
          userData.COMPANY || 'VJ',
          userData.USERID,
          currentYearMonth,
          item.WORK_DATE,
          '004',
          item.SEQ_NO
        );
      } else {
        // Sử dụng getHealthTreatment cho "cấp thuốc khám bảo hiểm"
        response = await getHealthTreatment(
          'Q_DT', // Type for detail query
          userData.SERVICE_ID || 'VJ',
          userData.COMPANY || 'VJ',
          userData.USERID,
          item.SEQ_NO,
          currentYearMonth
        );
      }

      if (response && response.success && response.data) {
        let detailData = response.data;
        
        // Parse if string
        if (typeof response.data === 'string') {
          try {
            detailData = JSON.parse(response.data);
          } catch (parseError) {
            console.error('Error parsing detail data:', parseError);
            detailData = [];
          }
        }

        // Store details
        setMedicineDetails(prev => ({
          ...prev,
          [detailKey]: Array.isArray(detailData) ? detailData : [detailData]
        }));

        // Expand row
        toggleRowExpansion(index);
      } else {
        console.log('No detail data in response');
        // Still expand to show basic info
        toggleRowExpansion(index);
      }
    } catch (error) {
      console.error('Error loading medicine details:', error);
      // Still expand to show basic info
      toggleRowExpansion(index);
    } finally {
      // Clear loading state
      const newLoadingDetails = new Set(loadingDetails);
      newLoadingDetails.delete(index);
      setLoadingDetails(newLoadingDetails);
    }
  };

  const formatExamNumber = (index: number) => {
    const examNumber = (index + 1).toString().padStart(3, '0');
    return 'Lần ' + examNumber.replace(/^0+/, '');
  };

  const formatDate = (dateString: any) => {
    if (!dateString) return '';

    try {
      const dateStr = String(dateString);
      let date;

      if (dateStr.includes('T')) {
        date = new Date(dateStr);
      } else if (dateStr.includes('-') && dateStr.length === 10) {
        date = new Date(dateStr);
      } else if (dateStr.length === 8) {
        const year = dateStr.substring(0, 4);
        const month = dateStr.substring(4, 6);
        const day = dateStr.substring(6, 8);
        date = new Date(`${year}-${month}-${day}`);
      } else {
        return dateStr;
      }

      if (isNaN(date.getTime())) {
        return dateStr;
      }

      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();

      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return String(dateString);
    }
  };

  const renderMainView = () => (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Health Cards */}
      <div className="p-4 space-y-4">
        {loadingCards ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-600 dark:text-gray-400">Đang tải menu sức khỏe...</span>
          </div>
        ) : healthCards.length > 0 ? (
          healthCards.map((card) => (
            <HealthCard
              key={card.id}
              title={card.title}
              subtitle={card.subtitle}
              icon={card.icon}
              borderColor={card.borderColor}
              iconBgColor={card.iconBgColor}
              onClick={() => handleCardClick(card.id)}
            />
          ))
        ) : (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-lg font-medium mb-2">
                Không có menu sức khỏe
              </p>
              <p className="text-gray-400 dark:text-gray-500 text-sm">
                Hiện tại chưa có dữ liệu menu sức khỏe để hiển thị
              </p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Thử lại
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderDetailView = () => {
    if (!selectedRecord) return null;

    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-lg">
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              <div className="p-4">
                <div className="flex items-center space-x-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold text-blue-800 dark:text-blue-200 text-lg">Thông số chung</h3>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Chiều cao</span>
                    <span className="text-blue-600 font-bold text-lg">{selectedRecord.HEIGHT || ''} cm</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Cân nặng</span>
                    <span className="text-blue-600 font-bold text-lg">{selectedRecord.WEIGHT || ''} kg</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Mạch</span>
                    <span className="text-blue-600 font-bold text-lg">{selectedRecord.PULSE || ''} l/p</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Huyết áp</span>
                    <span className="text-blue-600 font-bold text-lg">{selectedRecord.BLOOD_PRESSURE || ''} mmHg</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderMedicineListView = () => {
    let parsedData = [];
    if (healthData !== null && healthData !== undefined) {
      try {
        if (typeof healthData === 'string') {
          const parsed = JSON.parse(healthData);
          parsedData = Array.isArray(parsed) ? parsed : (parsed ? [parsed] : []);
        } else if (Array.isArray(healthData)) {
          parsedData = healthData;
        } else if (healthData && typeof healthData === 'object') {
          parsedData = [healthData];
        } else {
          parsedData = [];
        }
        
        if (!Array.isArray(parsedData)) {
          parsedData = [];
        }
      } catch (error) {
        console.error('Error parsing medicine data:', error);
        parsedData = [];
      }
    } else {
      parsedData = [];
    }

    if (loading) {
      return (
        <div className="h-full w-full">
          <div className="container mx-auto px-4 h-full">
            <div className="max-w-2xl mx-auto h-full flex flex-col">
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600 dark:text-gray-400">Đang tải...</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="h-full w-full">
          <div className="container mx-auto px-4 h-full">
            <div className="max-w-2xl mx-auto h-full flex flex-col">
              <Card className="p-4 bg-white dark:bg-black mt-8">
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-center">
                  {error}
                </div>
              </Card>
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
            <div className="flex-1 overflow-y-auto pb-6 pt-8">
              <Card className="p-2 sm:p-4 bg-white dark:bg-black">
                <div className="space-y-3">
                  {/* Table Header */}
                  <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
                    <div className="grid grid-cols-4 gap-0">
                      <div className="p-2 text-center border-r border-blue-500">
                        <span className="text-sm font-semibold">Lần khám</span>
                      </div>
                      <div className="p-2 text-center border-r border-blue-500">
                        <span className="text-sm font-semibold">Ngày</span>
                      </div>
                      <div className="p-2 text-center border-r border-blue-500">
                        <span className="text-sm font-semibold">Ghi chú</span>
                      </div>
                      <div className="p-2 text-center">
                        <span className="text-sm font-semibold">Chi tiết</span>
                      </div>
                    </div>
                  </div>

                  {/* Table Content with Manual Toggle */}
                  <div className="border border-gray-200 dark:border-gray-600 rounded-b-lg overflow-hidden">
                    {parsedData.length > 0 ? (
                      parsedData.map((item: any, index: number) => {
                        const isExpanded = expandedRows.has(index);
                        
                        return (
                          <div key={index}>
                            {/* Main Row */}
                            <div className="grid grid-cols-4 gap-0 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-200 dark:border-gray-600 last:border-b-0">
                              <div className="p-2 border-r border-gray-200 dark:border-gray-700 flex items-center justify-center">
                                <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                  Lần {item.DIAG_SEQ || index + 1}
                                </div>
                              </div>
                              <div className="p-2 border-r border-gray-200 dark:border-gray-700 flex items-center justify-center">
                                <div className="text-sm text-gray-800 dark:text-gray-200">
                                  {formatDate(item.WORK_DATE) || 'Không có dữ liệu'}
                                </div>
                              </div>
                              <div className="p-2 border-r border-gray-200 dark:border-gray-700 flex items-center justify-center">
                                <div className="text-sm text-gray-600 dark:text-gray-400 text-center" style={{ fontFamily: 'Vnihelve, sans-serif' }}>
                                  {item.SICK_CODE_NM || ''}
                                </div>
                              </div>
                              <div className="p-2 flex items-center justify-center">
                                <button 
                                  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                  onClick={() => loadMedicineDetails(item, index)}
                                  disabled={loadingDetails.has(index)}
                                >
                                  {loadingDetails.has(index) ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Eye className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Expanded Detail Content - Medicine Details from API */}
                            {isExpanded && (
                              <div className="bg-blue-50 dark:bg-blue-900/10 border-t border-blue-200 dark:border-blue-800">
                                <div className="p-6">
                                  {(() => {
                                    const detailKey = `${item.SEQ_NO}_${index}`;
                                    const details = medicineDetails[detailKey];
                                    
                                    if (loadingDetails.has(index)) {
                                      return (
                                        <div className="flex items-center justify-center py-8">
                                          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                                          <span className="ml-2 text-gray-600 dark:text-gray-400">Đang tải chi tiết thuốc...</span>
                                        </div>
                                      );
                                    }

                                    if (details && details.length > 0) {
                                      return (
                                        <div className="space-y-4">
                                          <div className="flex items-center gap-2 mb-4">
                                            <Pill className="w-5 h-5 text-blue-600" />
                                            <h3 className="font-semibold text-blue-800 dark:text-blue-200 text-lg">
                                              Chi tiết thuốc được cấp
                                            </h3>
                                          </div>
                                          
                                          {/* Medicine Details Table */}
                                          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden">
                                            <div className="divide-y divide-gray-200 dark:divide-gray-600">
                                              {(() => {
                                                return details.map((medicine: any, medIndex: number) => {
                                                  return (
                                                    <div key={medIndex} className="p-4">
                                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                          <div className="flex justify-between">
                                                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Tên thuốc:</span>
                                                            <span className="text-sm text-gray-900 dark:text-gray-100 font-semibold" style={{ fontFamily: 'Vnihelve, sans-serif' }}>
                                                              {medicine.MED_DESC || medicine.MED_NAME || medicine.MEDICINE_NAME || ''}
                                                            </span>
                                                          </div>
                                                          <div className="flex justify-between">
                                                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Số lượng:</span>
                                                            <span className="text-sm text-blue-600 dark:text-blue-400 font-bold">
                                                              {medicine.QTY || medicine.QUANTITY || medicine.AMOUNT || ''}
                                                            </span>
                                                          </div>
                                                          <div className="flex justify-between">
                                                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Số lần/ngày:</span>
                                                            <span className="text-sm text-green-600 dark:text-green-400 font-bold">
                                                              {medicine.TIMES || medicine.TIMES_PER_DAY || medicine.FREQUENCY || ''}
                                                            </span>
                                                          </div>
                                                        </div>
                                                        <div className="space-y-2">
                                                          <div className="flex justify-between">
                                                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Số ngày:</span>
                                                            <span className="text-sm text-orange-600 dark:text-orange-400 font-bold">
                                                              {medicine.PERDAY || medicine.DAYS || medicine.DURATION || ''} {medicine.PERDAY || medicine.DAYS || medicine.DURATION ? 'ngày' : ''}
                                                            </span>
                                                          </div>
                                                          <div className="flex justify-between">
                                                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Đơn vị:</span>
                                                            <span className="text-sm text-gray-900 dark:text-gray-100" style={{ fontFamily: 'Vnihelve, sans-serif' }}>
                                                              {medicine.UNIT1 || medicine.UNIT || medicine.UNIT_NM || ''}
                                                            </span>
                                                          </div>
                                                        </div>
                                                      </div>
                                                      {medIndex < details.length - 1 && (
                                                        <hr className="mt-4 border-gray-200 dark:border-gray-600" />
                                                      )}
                                                    </div>
                                                  );
                                                });
                                              })()}
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    }
                                  })()}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-gray-600 dark:text-gray-400">Không có dữ liệu để hiển thị</p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderListView = () => {
    const card = healthCards.find(c => c.id === currentCardId);

    let parsedData = [];
    if (healthData !== null && healthData !== undefined) {
      try {
        if (typeof healthData === 'string') {
          const parsed = JSON.parse(healthData);
          parsedData = Array.isArray(parsed) ? parsed : (parsed ? [parsed] : []);
        } else if (Array.isArray(healthData)) {
          parsedData = healthData;
        } else if (healthData && typeof healthData === 'object') {
          parsedData = [healthData];
        } else {
          parsedData = [];
        }
        
        if (!Array.isArray(parsedData)) {
          parsedData = [];
        }
      } catch (error) {
        console.error('Error parsing health data:', error);
        parsedData = [];
      }
    } else {
      parsedData = [];
    }

    return (
      <div className="h-full w-full flex flex-col">
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto py-4">
              {loading && (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                  <span className="ml-2 text-gray-600 dark:text-gray-400">Đang tải dữ liệu...</span>
                </div>
              )}

              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg mb-4 flex-shrink-0">
                  {error}
                </div>
              )}
            
              {!loading && !error && (
                <div className="space-y-3">
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                      <div className="grid grid-cols-4 gap-0">
                        <div className="p-3 text-center border-r border-blue-500">
                          <span className="text-sm font-semibold">Lần khám</span>
                        </div>
                        <div className="p-3 text-center border-r border-blue-500">
                          <span className="text-sm font-semibold">{card?.title === "KẾT QUẢ KHÁM SỨC KHỎE ĐỊNH KỲ" ? 'Mức độ sức khỏe' : 'Ngày khám'}</span>
                        </div>
                        <div className="p-3 text-center border-r border-blue-500">
                          <span className="text-sm font-semibold">Chẩn đoán</span>
                        </div>
                        <div className="p-3 text-center">
                          <span className="text-sm font-semibold">Chi tiết</span>
                        </div>
                      </div>
                    </div>

                    <div className="max-h-[60vh] overflow-y-auto">
                      <div className="divide-y divide-gray-200 dark:divide-gray-700">
                        {parsedData.length > 0 ? (
                          parsedData.map((item: any, index: number) => {
                            const isExpanded = expandedRows.has(index);

                            return (
                              <div key={index}>
                                {/* Main Row */}
                                <div className="grid grid-cols-4 gap-0 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors">
                                  <div className="p-4 border-r border-gray-200 dark:border-gray-700 flex items-center justify-center">
                                    <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                      {formatExamNumber(index)}
                                    </div>
                                  </div>
                                  <div className="p-4 border-r border-gray-200 dark:border-gray-700 flex items-center justify-center">
                                    <div className="text-sm text-gray-800 dark:text-gray-200">
                                      {formatDate(item.WORK_DATE) ||item.REMARK || 'Không có dữ liệu'}
                                    </div>
                                  </div>
                                  <div className="p-4 border-r border-gray-200 dark:border-gray-700 flex items-center justify-center">
                                    <div className="text-sm text-gray-600 dark:text-gray-400 text-center" style={{ fontFamily: 'Vnihelve' }}>
                                      {item.SICK_CODE_NM || item.BLOOD_PRES|| item.REMARK || item.RESULT_ALL || ''}
                                    </div>
                                  </div>
                                  <div className="p-4 flex items-center justify-center">
                                    <button
                                      className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                      onClick={() => toggleRowExpansion(index)}
                                    >
                                      <Eye className="w-5 h-5" />
                                    </button>
                                  </div>
                                </div>

                                {/* Expanded Detail Content */}
                                {isExpanded && (
                                  <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-600">
                                    <div className="p-4 max-h-96 overflow-y-auto space-y-6">
                                      
                                      {/* KẾT QUẢ KHÁM SỨC KHỎE ĐỊNH KỲ - 4 Sections */}
                                      {card.id === "annual-checkup" && (
                                        <div className="space-y-6">
                                          {/* Nhóm 1: Thông số cơ bản */}
                                          <div>
                                            <div className="flex items-center space-x-2 mb-4">
                                              <TrendingUp className="w-5 h-5 text-blue-600" />
                                              <h3 className="font-semibold text-blue-800 dark:text-blue-200 text-lg">Thông số cơ bản</h3>
                                            </div>
                                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 space-y-3">
                                              {item.HEIGHT && (
                                                <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                  <span className="text-gray-700 dark:text-gray-300 font-medium">Chiều cao</span>
                                                  <span className="text-blue-600 dark:text-blue-400 font-bold">{item.HEIGHT} cm</span>
                                                </div>
                                              )}
                                              {item.WEIGHT && (
                                                <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                  <span className="text-gray-700 dark:text-gray-300 font-medium">Cân nặng</span>
                                                  <span className="text-blue-600 dark:text-blue-400 font-bold">{item.WEIGHT} kg</span>
                                                </div>
                                              )}
                                              {item.PULSE && (
                                                <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                  <span className="text-gray-700 dark:text-gray-300 font-medium">Mạch</span>
                                                  <span className="text-blue-600 dark:text-blue-400 font-bold">{item.PULSE} l/p</span>
                                                </div>
                                              )}
                                              {item.BLOOD_PRESSURE && (
                                                <div className="flex justify-between items-center py-2">
                                                  <span className="text-gray-700 dark:text-gray-300 font-medium">Huyết áp</span>
                                                  <span className="text-blue-600 dark:text-blue-400 font-bold">{item.BLOOD_PRESSURE} mmHg</span>
                                                </div>
                                              )}
                                            </div>
                                          </div>

                                          {/* Nhóm 2: Khám chuyên khoa */}
                                          {(item.EYES || item.ENT || item.TEETH_FACE || item.EXTERNALS || item.INTERNALS) && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <Stethoscope className="w-5 h-5 text-green-600" />
                                                <h3 className="font-semibold text-green-800 dark:text-green-200 text-lg">Khám chuyên khoa</h3>
                                              </div>
                                              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 space-y-3">
                                                {item.EYES && (
                                                  <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Mắt</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{item.EYES}</span>
                                                  </div>
                                                )}
                                                {item.ENT && (
                                                  <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Tai mũi họng</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{item.ENT}</span>
                                                  </div>
                                                )}
                                                {item.TEETH_FACE && (
                                                  <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Răng hàm mặt</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{item.TEETH_FACE}</span>
                                                  </div>
                                                )}
                                                {item.EXTERNALS && (
                                                  <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Ngoại khoa</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{item.EXTERNALS}</span>
                                                  </div>
                                                )}
                                                {item.INTERNALS && (
                                                  <div className="flex justify-between items-center py-2">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Nội khoa</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{item.INTERNALS}</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}

                                          {/* Nhóm 3: Cận lâm sàng & Xét nghiệm */}
                                          {(item.SA_TQ || item.SA_TG || item.SA_PK || item.HEART || item.CTM || item.GLUCOSES || item.PAP_SMEAR || item.SVA || item.SVB || item.SVE) && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <Activity className="w-5 h-5 text-orange-600" />
                                                <h3 className="font-semibold text-orange-800 dark:text-orange-200 text-lg">Cận lâm sàng & Xét nghiệm</h3>
                                              </div>
                                              <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 space-y-3">
                                                {item.SA_TQ && (
                                                  <div className="flex justify-between items-center py-2 border-b border-orange-200 dark:border-orange-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Siêu âm tổng quát</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.SA_TQ}</span>
                                                  </div>
                                                )}
                                                {item.SA_TG && (
                                                  <div className="flex justify-between items-center py-2 border-b border-orange-200 dark:border-orange-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Siêu âm tuyến vú</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.SA_TG}</span>
                                                  </div>
                                                )}
                                                {item.SA_PK && (
                                                  <div className="flex justify-between items-center py-2 border-b border-orange-200 dark:border-orange-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Siêu âm phụ khoa</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.SA_PK}</span>
                                                  </div>
                                                )}
                                                {item.HEART && (
                                                  <div className="flex justify-between items-center py-2 border-b border-orange-200 dark:border-orange-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Tim mạch</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.HEART}</span>
                                                  </div>
                                                )}
                                                {item.CTM && (
                                                  <div className="flex justify-between items-center py-2 border-b border-orange-200 dark:border-orange-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Công thức máu</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.CTM}</span>
                                                  </div>
                                                )}
                                                {item.GLUCOSES && (
                                                  <div className="flex justify-between items-center py-2 border-b border-orange-200 dark:border-orange-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Đường huyết</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.GLUCOSES} mg/dL</span>
                                                  </div>
                                                )}
                                                {item.PAP_SMEAR && (
                                                  <div className="flex justify-between items-center py-2 border-b border-orange-200 dark:border-orange-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Tầm soát ung thư cổ tử cung</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.PAP_SMEAR}</span>
                                                  </div>
                                                )}
                                                {item.SVA && (
                                                  <div className="flex justify-between items-center py-2 border-b border-orange-200 dark:border-orange-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Viêm gan A</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.SVA}</span>
                                                  </div>
                                                )}
                                                {item.SVB && (
                                                  <div className="flex justify-between items-center py-2 border-b border-orange-200 dark:border-orange-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Viêm gan B</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.SVB}</span>
                                                  </div>
                                                )}
                                                {item.SVE && (
                                                  <div className="flex justify-between items-center py-2">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Viêm gan E</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.SVE}</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}

                                          {/* Nhóm 4: Mỡ máu & Chức năng gan/thận */}
                                          {(item.CHO || item.HDL || item.LDL || item.TRI) && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <Heart className="w-5 h-5 text-purple-600" />
                                                <h3 className="font-semibold text-purple-800 dark:text-purple-200 text-lg">Mỡ máu & Chức năng gan/thận</h3>
                                              </div>
                                              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 space-y-3">
                                                {item.CHO && (
                                                  <div className="flex justify-between items-center py-2 border-b border-purple-200 dark:border-purple-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Cholesterol tổng</span>
                                                    <span className="text-purple-600 dark:text-purple-400 font-bold">{item.CHO} mg/dL</span>
                                                  </div>
                                                )}
                                                {item.HDL && (
                                                  <div className="flex justify-between items-center py-2 border-b border-purple-200 dark:border-purple-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">HDL-C (Cholesterol tốt)</span>
                                                    <span className="text-purple-600 dark:text-purple-400 font-bold">{item.HDL} mg/dL</span>
                                                  </div>
                                                )}
                                                {item.LDL && (
                                                  <div className="flex justify-between items-center py-2 border-b border-purple-200 dark:border-purple-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">LDL-C (Cholesterol xấu)</span>
                                                    <span className="text-purple-600 dark:text-purple-400 font-bold">{item.LDL} mg/dL</span>
                                                  </div>
                                                )}
                                                {item.TRI && (
                                                  <div className="flex justify-between items-center py-2">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Triglyceride</span>
                                                    <span className="text-purple-600 dark:text-purple-400 font-bold">{item.TRI} mg/dL</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      )}

                                      {/* Blood Pressure Detail */}
                                      {card.id === "blood-pressure" && (
                                        <div className="space-y-6">
                                          {/* Nhóm 1: Thông số huyết áp */}
                                          {(item.BLOOD_PRES || item.BLOOD_PULSE) && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <Heart className="w-5 h-5 text-red-600" />
                                                <h3 className="font-semibold text-red-800 dark:text-red-200 text-lg">Thông số huyết áp</h3>
                                              </div>
                                              <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 space-y-3">
                                                {item.BLOOD_PRES && (
                                                  <div className="flex justify-between items-center py-2 border-b border-red-200 dark:border-red-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Huyết áp</span>
                                                    <span className="text-red-600 dark:text-red-400 font-bold">{item.BLOOD_PRES} mmHg</span>
                                                  </div>
                                                )}
                                                {item.BLOOD_PULSE && (
                                                  <div className="flex justify-between items-center py-2">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Mạch</span>
                                                    <span className="text-red-600 dark:text-red-400 font-bold">{item.BLOOD_PULSE} l/p</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}

                                          {/* Nhóm 2: Thông tin khám */}
                                          {(item.DR_NAME || item.REMARK || item.SEQ_NO) && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <Stethoscope className="w-5 h-5 text-blue-600" />
                                                <h3 className="font-semibold text-blue-800 dark:text-blue-200 text-lg">Thông tin khám</h3>
                                              </div>
                                              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 space-y-3">
                                                {item.DR_NAME && (
                                                  <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Tên bác sĩ</span>
                                                    <span className="text-blue-600 dark:text-blue-400 font-bold" style={{fontFamily: 'Vnihelve, sans-serif' }}>{item.DR_NAME}</span>
                                                  </div>
                                                )}
                                                {item.REMARK && (
                                                  <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Nơi khám</span>
                                                    <span className="text-blue-600 dark:text-blue-400 font-bold">{item.REMARK}</span>
                                                  </div>
                                                )}
                                                {item.SEQ_NO && (
                                                  <div className="flex justify-between items-center py-2">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Số thứ tự</span>
                                                    <span className="text-blue-600 dark:text-blue-400 font-bold">{item.SEQ_NO}</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      )}

                                      {/* Occupational Health Detail */}
                                      {card.id === "occupational-health" && (
                                        <div className="space-y-6">
                                          {/* Nhóm 1: Thông tin thính lực */}
                                          {(item.R1KH || item.R4KH || item.L1KH || item.L4KH || item.RESULT_HEAR) && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <Stethoscope className="w-5 h-5 text-blue-600" />
                                                <h3 className="font-semibold text-blue-800 dark:text-blue-200 text-lg">Kết quả thính lực</h3>
                                              </div>
                                              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 space-y-3">
                                                {item.R1KH && (
                                                  <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">R1KH (Tai phải 1KHz)</span>
                                                    <span className="text-blue-600 dark:text-blue-400 font-bold">{item.R1KH} dB</span>
                                                  </div>
                                                )}
                                                {item.R4KH && (
                                                  <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">R4KH (Tai phải 4KHz)</span>
                                                    <span className="text-blue-600 dark:text-blue-400 font-bold">{item.R4KH} dB</span>
                                                  </div>
                                                )}
                                                {item.L1KH && (
                                                  <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">L1KH (Tai trái 1KHz)</span>
                                                    <span className="text-blue-600 dark:text-blue-400 font-bold">{item.L1KH} dB</span>
                                                  </div>
                                                )}
                                                {item.L4KH && (
                                                  <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">L4KH (Tai trái 4KHz)</span>
                                                    <span className="text-blue-600 dark:text-blue-400 font-bold">{item.L4KH} dB</span>
                                                  </div>
                                                )}
                                                {item.RESULT_HEAR && (
                                                  <div className="flex justify-between items-center py-2">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Kết quả thính lực</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold" style={{ fontFamily: 'Vnihelve, sans-serif' }}>{item.RESULT_HEAR}</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}

                                          {/* Nhóm 2: Thông tin hô hấp */}
                                          {(item.FVC || item.FEV || item.GAENSLER) && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <Activity className="w-5 h-5 text-green-600" />
                                                <h3 className="font-semibold text-green-800 dark:text-green-200 text-lg">Kết quả chức năng hô hấp</h3>
                                              </div>
                                              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 space-y-3">
                                                {item.FVC && (
                                                  <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">FVC (Dung tích sống gắng sức)</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{item.FVC} L</span>
                                                  </div>
                                                )}
                                                {item.FEV && (
                                                  <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">FEV (Thể tích thở ra gắng sức)</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{item.FEV} L</span>
                                                  </div>
                                                )}
                                                {item.GAENSLER && (
                                                  <div className="flex justify-between items-center py-2">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">GAENSLER (Chỉ số Gaensler)</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{item.GAENSLER}%</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}

                                          {/* Nhóm 3: Tỉ lệ phần trăm */}
                                          {(item.FVC_RATE || item.FEV_RATE) && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <TrendingUp className="w-5 h-5 text-orange-600" />
                                                <h3 className="font-semibold text-orange-800 dark:text-orange-200 text-lg">Tỉ lệ so với bình thường</h3>
                                              </div>
                                              <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 space-y-3">
                                                {item.FVC_RATE && (
                                                  <div className="flex justify-between items-center py-2 border-b border-orange-200 dark:border-orange-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Tỉ lệ FVC (%)</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.FVC_RATE}%</span>
                                                  </div>
                                                )}
                                                {item.FEV_RATE && (
                                                  <div className="flex justify-between items-center py-2">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Tỉ lệ FEV (%)</span>
                                                    <span className="text-orange-600 dark:text-orange-400 font-bold">{item.FEV_RATE}%</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}

                                          {/* Nhóm 4: Kết luận */}
                                          {item.RESULT_RESP && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <Heart className="w-5 h-5 text-purple-600" />
                                                <h3 className="font-semibold text-purple-800 dark:text-purple-200 text-lg">Kết luận chung</h3>
                                              </div>
                                              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                                                <div className="flex justify-between items-center">
                                                  <span className="text-gray-700 dark:text-gray-300 font-medium">Kết quả hô hấp</span>
                                                  <span className="text-purple-600 dark:text-purple-400 font-bold text-lg" style={{ fontFamily: 'Vnihelve, sans-serif' }}>{item.RESULT_RESP}</span>
                                                </div>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      )}

                                      {/* Default detail for other cards */}
                                      {card.id !== "annual-checkup" && card.id !== "blood-pressure" && card.id !== "occupational-health" && (
                                        <div className="space-y-6">
                                          {/* Nhóm 1: Thông tin khám */}
                                          {(formatDate(item.WORK_DATE) || item.SICK_CODE_NM || item.REMARK) && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <Stethoscope className="w-5 h-5 text-blue-600" />
                                                <h3 className="font-semibold text-blue-800 dark:text-blue-200 text-lg">Thông tin khám bệnh</h3>
                                              </div>
                                              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 space-y-3">
                                                {formatDate(item.WORK_DATE) && (
                                                  <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Ngày khám</span>
                                                    <span className="text-blue-600 dark:text-blue-400 font-bold">{formatDate(item.WORK_DATE)}</span>
                                                  </div>
                                                )}
                                                {item.SICK_CODE_NM && (
                                                  <div className="flex justify-between items-center py-2 border-b border-blue-200 dark:border-blue-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Chẩn đoán</span>
                                                    <span className="text-blue-600 dark:text-blue-400 font-bold" style={{ fontFamily: 'Vnihelve, sans-serif' }}>{item.SICK_CODE_NM}</span>
                                                  </div>
                                                )}
                                                {item.REMARK && (
                                                  <div className="flex justify-between items-center py-2">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Ghi chú</span>
                                                    <span className="text-blue-600 dark:text-blue-400 font-bold">{item.REMARK}</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}

                                          {/* Nhóm 2: Thông tin bổ sung (nếu có) */}
                                          {(item.DR_NAME || item.SEQ_NO || item.DIAG_SEQ) && (
                                            <div>
                                              <div className="flex items-center space-x-2 mb-4">
                                                <Activity className="w-5 h-5 text-green-600" />
                                                <h3 className="font-semibold text-green-800 dark:text-green-200 text-lg">Thông tin bổ sung</h3>
                                              </div>
                                              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 space-y-3">
                                                {item.DR_NAME && (
                                                  <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Bác sĩ khám</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold" style={{ fontFamily: 'Vnihelve, sans-serif' }}>{item.DR_NAME}</span>
                                                  </div>
                                                )}
                                                {item.SEQ_NO && (
                                                  <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-700">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Số thứ tự</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{item.SEQ_NO}</span>
                                                  </div>
                                                )}
                                                {item.DIAG_SEQ && (
                                                  <div className="flex justify-between items-center py-2">
                                                    <span className="text-gray-700 dark:text-gray-300 font-medium">Lần chẩn đoán</span>
                                                    <span className="text-green-600 dark:text-green-400 font-bold">{item.DIAG_SEQ}</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <div className="p-8 text-center">
                            <div className="text-gray-500 dark:text-gray-400">
                              <p className="text-lg font-medium mb-2">Không có dữ liệu</p>
                              <p className="text-sm">Không tìm thấy kết quả khám sức khỏe cho năm {selectedYear}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (currentView === 'main') {
    return renderMainView();
  } else if (currentView === 'list') {
    // Determine which list view to render based on card type
    const card = healthCards.find(c => c.id === currentCardId);
    
    const isMedicineCard = card?.apiFunction === 'getHealthMedDose' || 
                          card?.apiFunction === 'getHealthTreatment' ||
                          card?.id === 'daily-medicine' ||
                          card?.id === 'medicine-treatment' ||
                          (card?.title && card.title.toLowerCase().includes('thuốc'));
    
    if (isMedicineCard) {
      return renderMedicineListView();
    } else {
      return renderListView();
    }
  } else if (currentView === 'detail') {
    return renderDetailView();
  }

  return renderMainView();
}