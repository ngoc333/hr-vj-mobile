import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
// @ts-ignore
import { getMenuApi } from '@/services/api';
// @ts-ignore
import { useAuth } from '@/contexts/AuthContext';
// @ts-ignore
import { getIcon } from '@/utils/iconRegistry';
// @ts-ignore
import { Card } from '@/components/ui/card';

interface MenuItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  color: {
    icon: string;
    bg: string;
    bgHover: string;
    iconBg: string;
    iconBgHover: string;
  };
}

// Color palette với độ tương phản cao, dễ nhìn
const colorPalette = [
  { 
    icon: 'text-blue-700', 
    bg: 'bg-blue-100', 
    bgHover: 'hover:bg-blue-200', 
    iconBg: 'bg-blue-200', 
    iconBgHover: 'group-hover:bg-blue-300' 
  },
  { 
    icon: 'text-emerald-700', 
    bg: 'bg-emerald-100', 
    bgHover: 'hover:bg-emerald-200', 
    iconBg: 'bg-emerald-200', 
    iconBgHover: 'group-hover:bg-emerald-300' 
  },
  { 
    icon: 'text-purple-700', 
    bg: 'bg-purple-100', 
    bgHover: 'hover:bg-purple-200', 
    iconBg: 'bg-purple-200', 
    iconBgHover: 'group-hover:bg-purple-300' 
  },
  { 
    icon: 'text-indigo-700', 
    bg: 'bg-indigo-100', 
    bgHover: 'hover:bg-indigo-200', 
    iconBg: 'bg-indigo-200', 
    iconBgHover: 'group-hover:bg-indigo-300' 
  },
  { 
    icon: 'text-pink-700', 
    bg: 'bg-pink-100', 
    bgHover: 'hover:bg-pink-200', 
    iconBg: 'bg-pink-200', 
    iconBgHover: 'group-hover:bg-pink-300' 
  },
  { 
    icon: 'text-orange-700', 
    bg: 'bg-orange-100', 
    bgHover: 'hover:bg-orange-200', 
    iconBg: 'bg-orange-200', 
    iconBgHover: 'group-hover:bg-orange-300' 
  },
  { 
    icon: 'text-amber-700', 
    bg: 'bg-amber-100', 
    bgHover: 'hover:bg-amber-200', 
    iconBg: 'bg-amber-200', 
    iconBgHover: 'group-hover:bg-amber-300' 
  },
  { 
    icon: 'text-red-700', 
    bg: 'bg-red-100', 
    bgHover: 'hover:bg-red-200', 
    iconBg: 'bg-red-200', 
    iconBgHover: 'group-hover:bg-red-300' 
  },
  { 
    icon: 'text-teal-700', 
    bg: 'bg-teal-100', 
    bgHover: 'hover:bg-teal-200', 
    iconBg: 'bg-teal-200', 
    iconBgHover: 'group-hover:bg-teal-300' 
  },
  { 
    icon: 'text-cyan-700', 
    bg: 'bg-cyan-100', 
    bgHover: 'hover:bg-cyan-200', 
    iconBg: 'bg-cyan-200', 
    iconBgHover: 'group-hover:bg-cyan-300' 
  },
  { 
    icon: 'text-green-700', 
    bg: 'bg-green-100', 
    bgHover: 'hover:bg-green-200', 
    iconBg: 'bg-green-200', 
    iconBgHover: 'group-hover:bg-green-300' 
  },
];

// Function to get color by menu code (consistent mapping)
const getColorByMenuCode = (menuCode: string): MenuItem['color'] => {
  // Parse menu code thành number để có index consistent
  const codeIndex = parseInt(menuCode) - 1;
  // Sử dụng modulo để cycle qua color palette nếu có nhiều menu hơn colors
  const colorIndex = codeIndex >= 0 ? codeIndex % colorPalette.length : 0;
  return colorPalette[colorIndex];
};

// Function to process menu data (moved outside component for better performance)
const processMenuData = (menuDataArray: any[]): MenuItem[] => {
  const result: MenuItem[] = [];
  
  for (const menu of menuDataArray) {
    // Chỉ lấy menu được kích hoạt
    if (menu.USE_YN !== 'Y') continue;
    
    // Tự động lấy icon từ lucide-react dựa trên ICON_NAME từ API
    // Hệ thống sẽ tự động nhận diện bất kỳ icon nào từ lucide-react
    const IconComponent = getIcon(menu.ICON_NAME);

    // Sử dụng palette màu cố định thay vì lấy từ API
    const color = getColorByMenuCode(menu.MENU_CODE);

    result.push({
      id: menu.MENU_CODE,
      title: menu.MENU_NAME2 || menu.MENU_NAME,
      icon: IconComponent,
      path: menu.MENU_PATH || '#',
      color: color,
    });
  }
  
  return result;
};

// @ts-ignore
import { CACHE_KEY, CACHE_TIMESTAMP_KEY, CACHE_DURATION } from '@/constants/cacheKeys';
// import OnlineUserAvatarAnimation from '@/components/OnlineUserAvatarAnimation';

export default function Dashboard() {
  const navigate = useNavigate();
  // @ts-ignore
  const { user, userrole } = useAuth();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      // Check if accessToken exists before calling API
      const accessToken = localStorage.getItem('accessToken');
      const refreshToken = localStorage.getItem('refreshToken');
      const versionKey = localStorage.getItem('versionKey');
      
      if (!accessToken || !refreshToken || !versionKey) {
        console.log('No accessToken/refreshToken/versionKey found, redirecting to login');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return;
      }

      // Also check if user is available (from AuthContext)
      if (!user) {
        console.log('No user found, redirecting to login');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return;
      }

      try {
        // Check cache first
        const cachedData = localStorage.getItem(CACHE_KEY);
        const cachedTimestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
        
        if (cachedData && cachedTimestamp) {
          const timestamp = parseInt(cachedTimestamp, 10);
          const now = Date.now();
          
          // Use cache if it's still valid (within cache duration)
          if (now - timestamp < CACHE_DURATION) {
            try {
              const menuDataArray = JSON.parse(cachedData);
              const mappedMenus = processMenuData(menuDataArray);
              setMenuItems(mappedMenus);
              setLoading(false);
              return; // Early return, no need to call API
            } catch (parseError) {
              console.error('Error parsing cached menu data:', parseError);
              // If cache is corrupted, continue to fetch from API
            }
          } else {
            // Cache expired, remove it
            localStorage.removeItem(CACHE_KEY);
            localStorage.removeItem(CACHE_TIMESTAMP_KEY);
          }
        }

        // If no valid cache, fetch from API
        setLoading(true);
        const response = await getMenuApi();
       
        if (response && response.success && response.menuData) {
          // Parse menuData JSON string
          const menuDataArray = JSON.parse(response.menuData);
          
          // Cache the raw menu data
          localStorage.setItem(CACHE_KEY, JSON.stringify(menuDataArray));
          localStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString());
          
          // Process and set menu items
          const mappedMenus = processMenuData(menuDataArray);
          setMenuItems(mappedMenus);
        } else {
          // Fallback: nếu API fail, sử dụng empty array hoặc default menu
          setMenuItems([]);
        }
      } catch (error) {
        console.error('Error fetching menu:', error);
        setMenuItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, [user]); // Re-run when user changes (e.g., after login)

  if (loading) {
    return (
      <div className="w-full py-4 sm:py-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 sm:mb-6 px-2 sm:px-4">Danh mục chức năng</h1>
        <div className="w-full bg-gray-50 dark:bg-gray-800 rounded-3xl p-3 sm:p-4">
          <div className="flex items-center justify-center py-8">
            <p className="text-gray-600 dark:text-gray-400">Đang tải...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full p-4 sm:py-6 pb-20 sm:pb-24">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 sm:mb-6 px-2 sm:px-4 ">Danh mục chức năng</h1>
   
      <div className="w-full bg-gray-50 dark:bg-gray-800 bg-blue-300/50 dark:bg-blue-900/30 rounded-3xl p-3 sm:p-4">
        {menuItems.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-gray-600 dark:text-gray-400">Không có menu nào</p>
          </div>
        ) : (
          <div className="w-full grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-4 ">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const handleClick = () => {
                if (item.id === '008' ) {
                  // Mở tab mới cho feedback và documents
                  window.open('https://grievance.changshin.vn', '_blank');
                } else {
                  // Điều hướng bình thường cho các menu khác
                  navigate(item.path);
                }
              };
              return (
                <Card
                  key={item.id}
                  onClick={handleClick}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleClick();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="relative flex flex-col items-center p-2 sm:p-4 border-[1.5px] border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 shadow-lg dark:shadow-gray-800/50 rounded-2xl transition-all  hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 group h-full min-h-[100px] sm:min-h-[140px] overflow-hidden cursor-pointer"
                >
                  {/* Shortcut icon cho item 008 */}
                  {item.id === '008' && (
                    <div className="absolute top-1 right-1 z-20 bg-blue-500 dark:bg-blue-600 rounded-full p-0.5 sm:p-1 shadow-sm">
                      <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />
                    </div>
                  )}
                  
                  {/* Icon hiển thị chính - vị trí cố định, không bị ảnh hưởng bởi text */}
                  <div className={`relative z-10 w-10 h-10 sm:w-12 sm:h-12 ${item.color.iconBg} dark:opacity-90 rounded-xl flex items-center justify-center mb-2 sm:mb-3 flex-shrink-0 shadow-sm ${item.color.iconBgHover} transition-colors`}>
                    <Icon className={`w-6 h-6 sm:w-6 sm:h-6 ${item.color.icon} dark:opacity-90`} />
                  </div>
                  
                  {/* Text - luôn ở dưới icon, canh giữa, có thể wrap */}
                  <span className="relative z-10 text-[13px] sm:text-md md:text-sm font-extrabold text-center text-gray-700 dark:text-gray-200 leading-tight line-clamp-2 px-1 w-full min-h-[2.5rem] flex items-center justify-center">
                    {item.title}
                  </span>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      
      {/* Online User Avatar Animation - Fixed at bottom - Only show for role = 1 */}
      {/* {userrole === 1 && (
        <div className="fixed bottom-0 left-0 right-0 z-50">
          <OnlineUserAvatarAnimation />
        </div>
      )} */}
    </div>
  );
}
