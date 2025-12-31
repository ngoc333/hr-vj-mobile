import axios from 'axios';
//import.meta.env.VITE_SERVER_API || 
const api = axios.create({
  baseURL: 'https://api.changshin.vn/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Logout handler registry - allows AuthContext to register logout function
let logoutHandler = null;

export const registerLogoutHandler = (handler) => {
  logoutHandler = handler;
};

export const triggerLogout = () => {
  if (logoutHandler && typeof logoutHandler === 'function') {
    logoutHandler();
  } else {
    // Fallback: nếu chưa có handler, vẫn clear localStorage và redirect
    console.log('Logout handler not registered, clearing storage and redirecting');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('avatar');
    localStorage.removeItem('versionKey');
    localStorage.removeItem('isInactiveUser');
    localStorage.removeItem('dashboard_menu_cache');
    localStorage.removeItem('dashboard_menu_cache_timestamp');
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
  }
};

// Add a request interceptor to add the auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Nếu request đã retry hoặc là request refresh token thì không xử lý nữa
    if (originalRequest._retry || originalRequest.url === "/auth/refresh") {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const accessToken = localStorage.getItem('accessToken');
        const refreshToken = localStorage.getItem('refreshToken');
        
        // Nếu không có refreshToken, mới logout
        if (!refreshToken) {
          console.log('No refresh token found, calling logout');
          processQueue(new Error('No refresh token found'), null);
          // Gọi logout handler để xóa tất cả dữ liệu và state
          triggerLogout();
          return Promise.reject(new Error('No refresh token found'));
        }

        // Thử refresh token
        const response = await api.post('/auth/refresh', { accessToken, refreshToken });
        
        // Kiểm tra response có thành công không
        if (response.data && response.data.accessToken && response.data.refreshToken) {
          const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data;

          // Lưu tokens mới
          localStorage.setItem('accessToken', newAccessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          // Cập nhật header cho request tiếp theo
          api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

          // Xử lý queue và retry request
          processQueue(null, newAccessToken);
          return api(originalRequest);
        } else {
          // Response không có tokens mới
          throw new Error('Invalid refresh token response');
        }
      } catch (refreshError) {
        // Nếu refresh token cũng fail (401, 403) hoặc lỗi token, thì logout
        const isTokenError = refreshError.response?.status === 401 || 
                            refreshError.response?.status === 403 ||
                            refreshError.message === 'No refresh token found' ||
                            refreshError.message === 'Invalid refresh token response';
        
        if (isTokenError) {
          console.log('Refresh token expired or invalid, calling logout');
          processQueue(refreshError, null);
          // Gọi logout handler để xóa tất cả dữ liệu và state
          triggerLogout();
        } else {
          // Lỗi khác (network, server error), không logout, chỉ reject
          processQueue(refreshError, null);
        }
        
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', {
      username: username,
      password: password,
    });
    return response.data;
  },

  refreshToken: async (accessToken, refreshToken) => {
    const response = await api.post('/auth/refresh', {
      accessToken: accessToken,
      refreshToken: refreshToken,
    });
    return response.data;
  },
};

// Check if user exists in the system
export const checkUserExistApi = async (userId) => {
  try {
    const response = await api.get(`/Auth/checkuserexist?UserID=${userId}`, {
      headers: {
        'accept': '*/*'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error checking user exist:', error);
    return { 
      success: false, 
      exist: false,
      message: error.response?.data?.message || error.message || 'Lỗi khi kiểm tra user'
    };
  }
};

export const workTimeAPI = {
  getUserInOutFingerScan: async (empId, punchDate) => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      if (!userData) {
        return { success: false, message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' };
      }
      const payload = {
        payload: {
          V_P_PROCEDURE: "HUBICVJ.PKG_VJ_HR_CLOUD.INOUT_TIME_PUNCH_SELECT",
          ARG_SERVICE_ID: "VJ",
          ARG_COMPANY: "VJ",
          ARG_EMPID: empId,
          ARG_PUNCH_DATE: punchDate,
          OUT_CURSOR: ""
        }
      };
      const response = await api.post('/WebSocket/getWorkingTime', payload);
      return response.data;
    } catch (error) {
      const is401 = error.response?.status === 401;
      return {
        success: false,
        message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || "Unknown error")
      };
    }
  }
};

// POST: Lấy dữ liệu chấm công theo tháng
// Endpoint: POST /api/User/workingtime
// Body: { serviceID, userID, date }
export const getWorkingTimeApi = async (serviceId, userId, dateStr) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return { success: false, message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' };
    }
    
    const payload = {
      serviceID: serviceId,
      userID: userId,
      date: dateStr
    };
    
    const response = await api.post('/User/workingtime', payload, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'accept': '*/*'
      }
    });
    
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    console.error('getWorkingTimeApi error:', error);
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || "Unknown error")
    };
  }
};


export const sendOtpApi = async (empId) => {
  try {
    const response = await api.post('/Otp/generate-by-empid', JSON.stringify(empId), { headers: { 'Content-Type': 'application/json' } });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return { success: false, message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.message || 'Unknown error') };
  }
};

export const registerApi = async (credentials) => {
  try {
    const response = await api.post('/Auth/register', credentials);
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return { success: false, message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.message || 'Unknown error') };
  }
};

export const verifyOtpApi = async (phoneNumber, otpCode) => {
  try {
    const response = await api.post('/Otp/verify', { phoneNumber, otpCode }, { headers: { 'Content-Type': 'application/json' } });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return { success: false, message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.message || 'Unknown error') };
  }
};

export const passwordRestoreApi = async (empid, password, phoneNumber, otpCode) => {
  try {
    const response = await api.post('/User/passwordrestore', { empid, password, phoneNumber, otpCode });
    console.log("Password restore response:", response.data);
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return { success: false, message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.message || 'Unknown error') };
  }
};

export const updatePasswordApi = async (userId, newPassword, confirmPassword, idCard, phoneNumber) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return { success: false, message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' };
    }
    const response = await api.post('/User/update-password', {
      userId,
      newPassword,
      confirmPassword,
      idCard,
      phoneNumber,
    }, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return { 
      success: false, 
      message: is401 
        ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' 
        : (error.response?.data?.message || error.message || 'Unknown error') 
    };
  }
};

// Check user before change password API
export const checkChangePasswordApi = async (empId, birthDay, nid) => {
  try {
    const requestBody = {
      empId: empId,
      birthDay: birthDay, // Format: YYYYMMDD
      nid: nid,
    };
    console.log('checkChangePasswordApi request body:', requestBody);
    
    const response = await api.post('/Auth/changepassword/check', requestBody, {
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
      }
    });
    
    console.log('checkChangePasswordApi response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error checking user for change password:', error);
    console.error('Error response:', error.response);
    console.error('Error response data:', error.response?.data);
    const errorMessage = error.response?.data?.message || error.message || 'Có lỗi xảy ra khi kiểm tra thông tin';
    return { 
      success: false,
      message: errorMessage
    };
  }
};

// Change password API
export const changePasswordApi = async (username, password, birthday, idCard, phone, role = "0", systemId = "HR_MOBILE") => {
  try {
    const requestBody = {
      username: username,
      password: password, // Send password field, model will encrypt via PasswordEncrypt property
      birthday: birthday,
      idCard: idCard,
      phone: phone,
      role: role,
      systemId: systemId,
    };
    console.log('changePasswordApi request body:', { ...requestBody, password: '***' });
    
    const response = await api.post('/Auth/changepassword', requestBody, {
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
      }
    });
    
    console.log('changePasswordApi response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error changing password:', error);
    console.error('Error response:', error.response);
    console.error('Error response data:', error.response?.data);
    const errorMessage = error.response?.data?.message || error.message || 'Có lỗi xảy ra khi đổi mật khẩu';
    const errorCode = error.response?.data?.code;
    return { 
      success: false,
      code: errorCode,
      message: errorMessage
    };
  }
};

export const getPaymonthListApi = async (jsonData) => {
  try {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData) {
      return { success: false, message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' };
    }
    const accessToken = localStorage.getItem('accessToken');
    const response = await api.get(`/User/paymonth?EMPID=${jsonData.EMPID}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });
    return { success: true, data: response.data.data };
  } catch (error) {
    const is401 = error.response?.status === 401;
    return { success: false, message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.message || 'Unknown error') };
  }
};

export const getPayslipPeriodApi = async () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return { success: false, message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' };
    }
    const response = await api.get('/User/payslip-perior', {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return { success: true, data: response.data.data };
  } catch (error) {
    const is401 = error.response?.status === 401;
    return { 
      success: false, 
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error') 
    };
  }
};

export const GetMenuCanteenApi = async () => {
  try {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData) {
      return {
        success: false,
        message: 'Unauthorized',
        data: {
          data: "[]",
          canteens: "[]",
          mealtypes: "[]"
        }
      };
    }

    const response = await api.get(
      '/canteen/menu',
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userData.accessToken}`
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error in GetMenuCanteenApi:", error);
    return {
      success: false,
      message: error.response?.data?.message || error.message || "Unknown error",
      data: {
        data: "[]",
        canteens: "[]",
        mealtypes: "[]"
      }
    };
  }
};

export const getUserSalaryApi = async (jsonData) => {
  try {
    const response = await api.post('/User/Salary', jsonData);
    return { success: true, data: response.data.data };
  } catch (error) {
    console.error("Error in getUserSalaryApi:", error.message);
    return {
      success: false,
      message: error.response?.data?.message || error.message || "Unknown error",
    };
  }
};

export const GetMealTicketApi = async (empId) => {
  try {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData) {
      return {
        success: false,
        message: 'Unauthorized',
        data: "[]"
      };
    }
    const accessToken = localStorage.getItem('accessToken');
    const response = await api.get(`/canteen/meal-ticket?EMPID=${empId}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    console.error("Error in GetMealTicketApi:", error);
    return {
      success: false,
      message: error.response?.data?.message || error.message || "Unknown error",
      data: "[]"
    };
  }
};

export const getUserGeneralApi = async (jsonData) => {
  try {
    const response = await api.post('/admin/general', jsonData);
    return { success: true, data: response.data.data };
  } catch (error) {
    console.error("Error in getUserGeneralApi:", error);
    return {
      success: false,
      message: error.response?.data?.message || error.message || "Network error"
    };
  }
};

export const convertToLunarApi = async ({ day, month, year }) => {
  try {
    const response = await fetch('https://open.oapi.vn/date/convert-to-lunar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day, month, year })
    });
    return await response.json();
  } catch (error) {
    return { success: false, message: error.message || 'Unknown error' };
  }
};

export const getAllPostApi = async () => {
  try {
    const response = await api.get('/User/posts'); // Nếu backend đã mapping như vậy
    return { success: true, data: response.data.data };
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401
        ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
        : error.response?.data?.message || error.message || "Unknown error"
    };
  }
};

// POST: tạo bài viết mới
export const createPostApi = async (postData, currentUser = null) => {
  try {
    // Nếu postData là string (backward compatibility) hoặc object
    const description = typeof postData === 'string' ? postData : postData.content;
    
    // Kiểm tra xem có phải post ẩn danh không
    const isAnonymous = typeof postData === 'object' && postData !== null && postData.isAnonymous === true;
    
    let createdBy = '';
    let creater = '';
    
    if (isAnonymous) {
      // Post ẩn danh - LUÔN dùng UUID v4, không bao giờ dùng USERID
      createdBy = postData.anonymousUserId || crypto.randomUUID();
      creater = postData.anonymousUserName || 'Người ẩn danh';
      
      // Validate: đảm bảo createdBy là UUID format (không phải số thẻ)
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(createdBy)) {
        // Nếu không phải UUID format, tạo UUID mới
        createdBy = crypto.randomUUID();
      }
    } else {
      // Post không ẩn danh - dùng thông tin user hiện tại
      // Backend sẽ tự động lấy từ token nếu không gửi, nhưng gửi để đảm bảo
      if (currentUser) {
        createdBy = currentUser.USERID || '';
        creater = currentUser.EMP_NAME_ENG || currentUser.EMP_NAME || '';
      } else {
        // Fallback: lấy từ localStorage nếu không truyền vào
        try {
          const userStr = localStorage.getItem('user');
          if (userStr) {
            const userArray = JSON.parse(userStr);
            if (Array.isArray(userArray) && userArray.length > 0) {
              const user = userArray[0];
              createdBy = user.USERID || '';
              creater = user.EMP_NAME_ENG || user.EMP_NAME || '';
            }
          }
        } catch (e) {
          console.error('Error getting user from localStorage:', e);
        }
      }
    }
    
    // Tạo payload - backend sẽ kiểm tra isAnonymous để quyết định có dùng createdBy từ payload hay từ token
    const payload = { 
      description,
      createdBy: createdBy,
      Creater: creater,  // API yêu cầu "Creater" với chữ C hoa
      isAnonymous: isAnonymous  // Flag để backend biết đây là post ẩn danh (C# có thể cần IsAnonymous với chữ I hoa)
    };
    
    const response = await api.post('/User/post', payload);
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// POST: thêm bình luận
export const createCommentApi = async ({ postId, content, parentCommentId = null }) => {
  try {
    const payload = {
      postID: postId,
      content,
      author: "",
      parentCommentID: parentCommentId,
    };
    const response = await api.post('/User/comment', payload);
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// POST: thêm reaction vào post hoặc comment
export const addReactionApi = async ({ reactionType, postId = null, commentId = null }) => {
  try {
    const payload = {
      reactionType,
      UserID: "",
      postID: postId,
      commentID: commentId,
    };
    const response = await api.post('/User/reaction', payload);
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// POST: gỡ reaction (undo)
export const undoReactionApi = async ({ reactionType, postId = null, commentId = null }) => {
  try {
    const payload = {
      reactionType,
      UserID: "",
      postID: postId,
      commentID: commentId,
    };
    const response = await api.post('/User/reaction/undo', payload);
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// DELETE: xoá bình luận
export const deleteCommentApi = async (commentId) => {
  try {
    const response = await api.delete(`/User/comment/${commentId}`);
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// DELETE: xoá bài viết
export const deletePostApi = async (postId) => {
  try {
    const response = await api.delete(`/User/post/${postId}`);
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// GET: lấy danh sách bình luận theo post
export const getCommentsByPostApi = async (postId) => {
  try {
    const response = await api.get(`/User/comments?postId=${postId}`);
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// GET: lấy danh sách reaction theo post
export const getReactionsByPostApi = async (postId) => {
  try {
    const response = await api.get(`/User/reactions?postId=${postId}`);
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// GET: lấy dữ liệu tăng ca của nhân viên
export const getUserOvertimeApi = async ({ serviceId, empId }) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return { success: false, message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' };
    }
    const response = await api.get(`/User/overtime?SERVICE_ID=${serviceId}&EMPID=${empId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
    return { success: true, data: response.data };
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error'),
    };
  }
};

export const getHolidayApi = async (serviceId) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return { success: false, message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' };
    }
    const response = await api.get(`/User/holiday?SERVICE_ID=${serviceId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'accept': '*/*',
      },
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error'),
    };
  }
};

export const getUserInfoApi = async (empId) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return { success: false, message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' };
    }
    const response = await api.get(`/User/User?EMPID=${empId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'accept': '*/*',
      },
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error'),
    };
  }
};

export const trackUser = async (token) => {
  return api.post('/User/track', {}, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': '*/*'
    }
  });
};

export const getUserHistory = async (token) => {
  return api.get('/User/history', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'accept': '*/*'
    }
  });
};

export const getBonusCompanyApi = async (empid) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return { success: false, message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' };
    }
    const response = await api.get(`/User/bonuscompany?empid=${empid}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'accept': '*/*'
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};

// GET: Lấy session version
export const getSessionVersionApi = async () => {
  try {
    const response = await api.get('/Auth/session-version');
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// POST: Ép đăng xuất tất cả user (Admin only)
export const logoutAllUsersApi = async (reason = "Bạn vừa bị logout") => {
  try {
    const response = await api.post('/Auth/logout-all', reason);
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// GET: Lấy menu
export const getMenuApi = async () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return {
        success: false,
        message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
      };
    }
    
    const response = await api.get('/User/menu', {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};

// GET: Lấy bonus (Phiếu thưởng Tết)
export const getBonusApi = async (serviceId, empId) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return {
        success: false,
        message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
      };
    }
    
    const response = await api.get(`/User/bonus?SERVICE_ID=${serviceId}&EMPID=${empId}`, {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};

// Update password API (for Navbar change password feature)
export const updatePasswordNavbarApi = async (userId, oldPassword, newPassword) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return { 
        success: false, 
        msg_code: -1,
        msg: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' 
      };
    }
    
    const response = await api.post('/Auth/updatepassword', {
      userId: userId,
      oldPassword: oldPassword,
      newPassword: newPassword,
    }, {
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return { 
      success: false,
      msg_code: error.response?.data?.msg_code || -1,
      msg: is401 
        ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' 
        : (error.response?.data?.msg || error.message || 'Có lỗi xảy ra khi đổi mật khẩu')
    };
  }
};
// GET: Lấy skill training data
export const getSkillTrainingApi = async (empId) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return {
        success: false,
        message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
      };
    }
    
    const response = await api.get(`/User/skilltraining?empid=${empId}`, {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};
// GET: Lấy kết quả khám sức khỏe định kì (Yearly health check result)
export const getHealthMenu = async (serviceId, empId) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return {
        success: false,
        message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
      };
    }
    
    const response = await api.get(`/User/health-info?ServiceId=${serviceId}&EmpNo=${empId}`, {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};
// GET: Lấy kết quả khám sức khỏe định kì (Yearly health check result)
export const getHealthSummnary = async (empId, YYYY) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return {
        success: false,
        message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
      };
    }
    
    const response = await api.get(`/User/summary?EmpNo=${empId}&YYYY=${YYYY}`, {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};
// GET: Lấy kết quả khám sức khỏe định kì (Yearly health check result)
export const getHealthHearing = async (serviceId, company, empId, Workym) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return {
        success: false,
        message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
      };
    }
    
    const response = await api.get(`/User/hearing?SERVICE_ID=${serviceId}&COMPANY=${company}&EMP_NO=${empId}&WORK_YYMM=${Workym}`, {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};
// GET: Lấy kết quả khám sức khỏe định kì (Yearly health check result)
export const getHealthMedDose = async (type, serviceId, company, empId, workYYYYMM, workDate, flowDiv, seqNo) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return {
        success: false,
        message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
      };
    }
    
    const response = await api.get(`/User/med-io-dose?TYPE=${type}&SERVICE_ID=${serviceId}&COMPANY=${company}&EMP_NO=${empId}&WORK_YYMM=${workYYYYMM}&WORK_DATE=${workDate}&FLOW_DIV=${flowDiv}&SEQ_NO=${seqNo}&SERVICE_ID=${serviceId}`, {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};
// GET: Lấy kết quả khám sức khỏe định kì (Yearly health check result)
export const getHealthTreatment = async (type, serviceId, company, empId, seqNo, workYYYYMM) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return {
        success: false,
        message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
      };
    }
    
    const response = await api.get(`/User/treatment?TYPE=${type}&SERVICE_ID=${serviceId}&COMPANY=${company}&EMP_NO=${empId}&SEQ_NO=${seqNo}&WORK_YYMM=${workYYYYMM}`, {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};

// GET: Lấy danh sách tài liệu
export const getDocumentListApi = async (serviceId) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return {
        success: false,
        message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
      };
    }
    
    const response = await api.get(`/Document/list?SERVICE_ID=${serviceId}`, {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};
// GET: Lấy kết quả khám sức khỏe định kì (Yearly health check result)
export const getHealthBloodPressure= async (serviceId, company, empId, year) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      return {
        success: false,
        message: 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống'
      };
    }
    
    const response = await api.get(`/User/blood-pressure?SERVICE_ID=${serviceId}&COMPANY=${company}&EMP_NO=${empId}&WORK_YEAR=${year}`, {
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    const is401 = error.response?.status === 401;
    return {
      success: false,
      message: is401 ? 'Bạn cần phải đăng nhập lại để tiếp tục sử dụng hệ thống' : (error.response?.data?.message || error.message || 'Unknown error')
    };
  }
};


export default api; 