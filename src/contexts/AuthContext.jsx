import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { getSessionVersionApi, registerLogoutHandler } from '../services/api';
// @ts-ignore
import { CACHE_KEY, CACHE_TIMESTAMP_KEY } from '@/constants/cacheKeys';

// Fallback constants in case import fails
const FALLBACK_CACHE_KEY = 'dashboard_menu_cache';
const FALLBACK_CACHE_TIMESTAMP_KEY = 'dashboard_menu_cache_timestamp';

const AuthContext = createContext();


const decodeJwtToken = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT token:', error);
    return null;
  }
};

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isInactiveUser, setIsInactiveUser] = useState(false);

  // Function to get and set session version
  const setSessionVersion = async () => {
    try {
      const response = await getSessionVersionApi();
      if (response && typeof response.sv === 'number') {
        localStorage.setItem("versionKey", response.sv.toString());
        return response.sv.toString();
      }
    } catch (error) {
      console.error('Error getting session version:', error);
    }
    // Fallback to timestamp if API fails
    const fallbackVersion = Date.now().toString();
    localStorage.setItem("versionKey", fallbackVersion);
    return fallbackVersion;
  };

  useEffect(() => {
    const user = localStorage.getItem("user");
    const versionKey = localStorage.getItem("versionKey");
    const inactiveStatus = localStorage.getItem("isInactiveUser");
    
    // Check if version key exists, if not, clear all auth data and redirect to login
    if (!versionKey) {
      console.log("Version key not found, clearing auth data");
      setCurrentUser(null);
      setIsInactiveUser(false);
      localStorage.removeItem("user");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("avatar");
      localStorage.removeItem("isInactiveUser");
      setLoading(false);
      // Redirect to login if not already there
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      return;
    }
     
    if (user) {
      try {
        // Parse JSON array and get first item
        const userArray = JSON.parse(user);
        setCurrentUser(userArray);
        
        // Check if user is inactive
        if (Array.isArray(userArray) && userArray.length > 0) {
          const user = userArray[0];
          setIsInactiveUser(user.IS_ACTIVE === false);
        }
      } catch (error) {
        console.error("Error parsing user data:", error);
        setCurrentUser(null);
        setIsInactiveUser(false);
        // Clear all auth data if parsing fails
        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("avatar");
        localStorage.removeItem("versionKey");
        localStorage.removeItem("isInactiveUser");
        // Redirect to login if not already there
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
    }
    
    // Set inactive status from localStorage if available
    if (inactiveStatus) {
      setIsInactiveUser(inactiveStatus === 'true');
    }
    
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await api.post("/Auth/login", { username, password });
      if (response.data.success) {
        const userData = response.data;
        
        // Check if user account is active before storing data  
        if (userData.user) {
          try {
            const userArray = JSON.parse(userData.user);
            if (Array.isArray(userArray) && userArray.length > 0) {
              const user = userArray[0];
              if (user.IS_ACTIVE === false) {
                // Store user data even if account is inactive, but mark as inactive
                localStorage.setItem("user", JSON.stringify(userData.user));
                setCurrentUser(userData.user);
                setIsInactiveUser(true);
                localStorage.setItem("accessToken", userData.accessToken);
                localStorage.setItem("refreshToken", userData.refreshToken);
                localStorage.setItem("avatar", userData.avatar);
                localStorage.setItem("isInactiveUser", "true");
                // Set session version
                await setSessionVersion();
                
                return {
                  success: true,
                  user: userData.user,
                  accessToken: userData.accessToken,
                  refreshToken: userData.refreshToken,
                  avatar: userData.avatar,
                  isInactive: true
                };
              }
            }
          } catch (parseError) {
            console.error("Error parsing user data in AuthContext:", parseError);
          }
        }
        
        // Store the entire user array if account is active
        localStorage.setItem("user", JSON.stringify(userData.user));
        // Set only the first user object to state
        setCurrentUser(userData.user);
        setIsInactiveUser(false);
        localStorage.setItem("accessToken", userData.accessToken);
        localStorage.setItem("refreshToken", userData.refreshToken);
        localStorage.setItem("avatar", userData.avatar);
        localStorage.setItem("isInactiveUser", "false");
        // Set session version
        await setSessionVersion();
        return userData;
      }
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.response?.data?.msg || "An error occurred during login",
        msg: error.response?.data?.msg,
        msg_code: error.response?.data?.msg_code,
      };
    }
  };

  const logout = useCallback((shouldRedirect = true) => {
    try {
      console.log('Logout function called (from .jsx)');
      setCurrentUser(null);
      setIsInactiveUser(false);
      localStorage.removeItem("user");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("avatar");
      localStorage.removeItem("versionKey");
      localStorage.removeItem("isInactiveUser");
      
      // Clear menu cache when logging out
      const cacheKeyToUse = CACHE_KEY || FALLBACK_CACHE_KEY;
      const timestampKeyToUse = CACHE_TIMESTAMP_KEY || FALLBACK_CACHE_TIMESTAMP_KEY;
      
      console.log('Using cache keys:', cacheKeyToUse, timestampKeyToUse);
      
      localStorage.removeItem(cacheKeyToUse);
      localStorage.removeItem(timestampKeyToUse);
      
      // Also try with hardcoded keys as backup
      localStorage.removeItem(FALLBACK_CACHE_KEY);
      localStorage.removeItem(FALLBACK_CACHE_TIMESTAMP_KEY);
      
      // Verify removal
      const cacheAfter = localStorage.getItem(cacheKeyToUse);
      const timestampAfter = localStorage.getItem(timestampKeyToUse);
      console.log('Cache after removal - CACHE_KEY exists:', !!cacheAfter, 'CACHE_TIMESTAMP_KEY exists:', !!timestampAfter);
      console.log('Menu cache cleared successfully');
      
      // Only redirect if shouldRedirect is true (for automatic logouts from API)
      if (shouldRedirect && window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    } catch (error) {
      console.error('Error in logout function:', error);
      // Fallback: try to remove with hardcoded keys even if there's an error
      localStorage.removeItem('dashboard_menu_cache');
      localStorage.removeItem('dashboard_menu_cache_timestamp');
      // Still redirect even on error if shouldRedirect is true
      if (shouldRedirect && window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    }
  }, []);

  // Đăng ký logout handler để api.js có thể gọi khi refresh token lỗi
  useEffect(() => {
    registerLogoutHandler(logout);
    // Cleanup: unregister khi component unmount
    return () => {
      registerLogoutHandler(null);
    };
  }, [logout]);

  const refreshToken = async () => {
    if (isRefreshing) return null;

    try {
      setIsRefreshing(true);
      const accessToken = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");

      if (!accessToken || !refreshToken) {
        throw new Error("No tokens found");
      }

      const response = await api.post("/auth/refresh", {
        accessToken,
        refreshToken
      });

      // Kiểm tra response status và data
      if (response.status === 200 && response.data && response.data.accessToken && response.data.refreshToken) {
        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data;
        localStorage.setItem("accessToken", newAccessToken);
        localStorage.setItem("refreshToken", newRefreshToken);
        // Lấy userID từ currentUser
        const userArr = currentUser || JSON.parse(localStorage.getItem('user') || '[]');
        const userID = Array.isArray(userArr) && userArr[0] ? userArr[0].USERID : null;
        
        return newAccessToken;
      }
      return null;
    } catch (error) {
      // Chỉ logout khi refreshToken cũng hết hạn (401) hoặc không có refreshToken
      const isRefreshTokenExpired = error.response?.status === 401;
      const isNoToken = error.message === "No tokens found" || !localStorage.getItem("refreshToken");
      
      if (isRefreshTokenExpired || isNoToken) {
        // RefreshToken hết hạn, mới logout
        console.log('Refresh token expired, logging out');
        logout();
        return null;
      }
      // Lỗi khác (network, server), không logout, chỉ throw error
      throw error;
    } finally {
      setIsRefreshing(false);
    }
  };

  const getAvatar = () => {
    const avatar = localStorage.getItem("avatar");
    if (avatar) {
      // Nếu avatar bắt đầu bằng @, loại bỏ ký tự @
      return avatar.startsWith('@') ? avatar.substring(1) : avatar;
    }
    return null;
  };

  const getUserRole = () => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      const decodedToken = decodeJwtToken(token);
      if (decodedToken && decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']) {
        return decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
      }
    }
  }

  const value = {
    user: currentUser,
    login,
    logout,
    refreshToken,
    isAuthenticated: !!currentUser,
    avatar: getAvatar(),
    userrole: getUserRole(),
    isInactiveUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
} 