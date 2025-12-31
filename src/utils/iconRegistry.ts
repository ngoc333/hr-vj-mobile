// Import các icon phổ biến từ lucide-react
// Khi thêm menu mới, chỉ cần thêm icon vào đây nếu chưa có
import {
  // Icons hiện tại đang dùng
  Clock,
  FileText,
  Calendar,
  User,
  CalendarDays,
  Gift,
  Trophy,
  MessageSquare,
  FileCheck,
  GraduationCap,
  Cross,
  // Fallback và các icon phổ biến khác
  Activity,
  Settings,
  Home,
  Search,
  Bell,
  Mail,
  Phone,
  MapPin,
  Camera,
  Image,
  Video,
  Download,
  Upload,
  Edit,
  Trash2,
  Save,
  Copy,
  Share,
  Lock,
  Unlock,
  Star,
  Heart,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  Plus,
  Minus,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Menu,
  X,
  Filter,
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
  BookOpen,
  Bookmark,
  Library,
  Newspaper,
  MessageCircle,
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
  Shield,
  HardHat,
  Pill,
  Stethoscope,
  Thermometer,
  Syringe,
  Clipboard,
  TrendingUp,
  Award,
  Medal,
  Flag,
  Target,
  Compass,
  Navigation,
  Globe,
  Truck,
  Car,
  Bike,
  Plane,
  Train,
  Bus,
  Ship,
  Rocket,
  // Thêm các icon khác khi cần
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

// Fallback icon khi không tìm thấy icon
const DefaultIcon = Activity;

/**
 * Registry chứa TẤT CẢ icon đã import
 * Khi thêm menu mới với icon mới, chỉ cần:
 * 1. Import icon đó ở trên (ví dụ: import { NewIcon } from 'lucide-react')
 * 2. Thêm vào object này (ví dụ: NewIcon,)
 * 
 * Hệ thống sẽ tự động nhận diện icon mới mà không cần sửa code ở Dashboard.tsx
 */
const ICON_MAP: Record<string, LucideIcon> = {
  // Icons hiện tại
  Clock,
  FileText,
  Calendar,
  User,
  CalendarDays,
  Gift,
  Trophy,
  MessageSquare,
  FileCheck,
  GraduationCap,
  Cross,
  // Icons phổ biến khác
  Activity,
  Settings,
  Home,
  Search,
  Bell,
  Mail,
  Phone,
  MapPin,
  Camera,
  Image,
  Video,
  Download,
  Upload,
  Edit,
  Trash2,
  Save,
  Copy,
  Share,
  Lock,
  Unlock,
  Star,
  Heart,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  Plus,
  Minus,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Menu,
  X,
  Filter,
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
  BookOpen,
  Bookmark,
  Library,
  Newspaper,
  MessageCircle,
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
  Shield,
  HardHat,
  Pill,
  Stethoscope,
  Thermometer,
  Syringe,
  Clipboard,
  TrendingUp,
  Award,
  Medal,
  Flag,
  Target,
  Compass,
  Navigation,
  Globe,
  Truck,
  Car,
  Bike,
  Plane,
  Train,
  Bus,
  Ship,
  Rocket,
};

/**
 * Tự động lấy icon component từ lucide-react dựa trên tên icon
 * 
 * CÁCH SỬ DỤNG:
 * - Khi thêm menu mới trong database, chỉ cần set ICON_NAME = tên icon từ lucide-react
 * - Nếu icon chưa có trong ICON_MAP, chỉ cần:
 *   1. Import icon ở đầu file (ví dụ: import { NewIcon } from 'lucide-react')
 *   2. Thêm vào ICON_MAP (ví dụ: NewIcon,)
 * 
 * Ví dụ: Nếu muốn dùng icon "ShoppingBag" cho menu mới:
 * 1. Thêm vào import: ShoppingBag,
 * 2. Thêm vào ICON_MAP: ShoppingBag,
 * 3. Trong database, set ICON_NAME = "ShoppingBag"
 * 
 * @param iconName - Tên icon từ API (ví dụ: "Clock", "FileText", "User", etc.)
 * @returns Icon component từ lucide-react hoặc DefaultIcon nếu không tìm thấy
 */
export const getIcon = (iconName: string | null | undefined): LucideIcon => {
  if (!iconName) {
    return DefaultIcon;
  }

  // Tìm icon trong map
  const IconComponent = ICON_MAP[iconName];

  if (!IconComponent) {
    console.warn(
      `Icon "${iconName}" not found in registry. ` +
      `Please import it in iconRegistry.ts and add it to ICON_MAP. ` +
      `Using default icon (Activity).`
    );
    return DefaultIcon;
  }

  return IconComponent;
};

/**
 * Registry với các icon thường dùng (để type safety và autocomplete)
 * @deprecated Sử dụng getIcon() thay vì ICON_REGISTRY trực tiếp
 */
export const ICON_REGISTRY = {
  Clock,
  FileText,
  Calendar,
  User,
  CalendarDays,
  Gift,
  Trophy,
  MessageSquare,
  FileCheck,
  GraduationCap,
  Cross,
} as const;

export type IconName = keyof typeof ICON_REGISTRY;

