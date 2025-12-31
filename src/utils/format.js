// Import crypto-js for password encryption
import CryptoJS from 'crypto-js';

/**
 * Format number with Vietnamese locale (comma as thousand separator)
 * @param {number|string} value - The number to format
 * @returns {string} Formatted number string
 */
export const formatnumber = (value) => {
  if (value === null || value === undefined || value === '') return '';
  
  // Convert string to number if needed
  const num = typeof value === 'string' ? parseFloat(value) : value;
  
  // Check if it's a valid number
  if (isNaN(num)) return value?.toString() || '';
  
  // Format with Vietnamese locale (comma as thousand separator)
  return num.toLocaleString('vi-VN');
};

/**
 * Format number with decimal places
 * @param {number|string} value - The number to format
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Formatted number string
 */
export const formatNumber = (value, decimals = 2) => {
  if (value === null || value === undefined || value === '') return '';
  
  const num = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(num)) return value?.toString() || '';
  
  return num.toFixed(decimals);
};

/**
 * Format number with commas (alias for formatnumber)
 * @param {number|string} value - The number to format
 * @returns {string} Formatted number string
 */
export const numberWithCommas = (value) => {
  return formatnumber(value);
};

/**
 * Convert VNI encoding to Unicode Vietnamese characters
 * @param {string} str - The string in VNI encoding
 * @returns {string} String converted to Unicode Vietnamese
 */
export const convertVniToUnicode = (input) => {
  if (!input) return '';

  const map = {
    // a
    'aø': 'à', 'aù': 'á', 'aû': 'ả', 'aõ': 'ã', 'aï': 'ạ',
    'aâ': 'â', 'aà': 'ầ', 'aá': 'ấ', 'aå': 'ẩ', 'aã': 'ẫ', 'aä': 'ậ',
    'aê': 'ă', 'aè': 'ằ', 'aé': 'ắ', 'aú': 'ẳ', 'aë': 'ẵ', 'aü': 'ặ',

    // e
    'eø': 'è', 'eù': 'é', 'eû': 'ẻ', 'eõ': 'ẽ', 'eï': 'ẹ',
    'eâ': 'ê', 'eà': 'ề', 'eá': 'ế', 'eå': 'ể', 'eã': 'ễ', 'eä': 'ệ',

    // i
    'ì': 'ì', 'í': 'í', 'æ': 'ỉ', 'ó': 'ĩ', 'ò': 'ị',

    // o
    'oø': 'ò', 'où': 'ó', 'oû': 'ỏ', 'oõ': 'õ', 'oï': 'ọ',
    'oâ': 'ô', 'oà': 'ồ', 'oá': 'ố', 'oå': 'ổ', 'oã': 'ỗ', 'oä': 'ộ',
    'ô': 'ơ', 'ôø': 'ờ', 'ôù': 'ớ', 'ôû': 'ở', 'ôõ': 'ỡ', 'ôï': 'ợ',

    // u
    'uø': 'ù', 'uù': 'ú', 'uû': 'ủ', 'uõ': 'ũ', 'uï': 'ụ',
    'ö': 'ư', 'öø': 'ừ', 'öù': 'ứ', 'öû': 'ử', 'öõ': 'ữ', 'öï': 'ự',

    // y
    'yø': 'ỳ', 'yù': 'ý', 'yû': 'ỷ', 'yõ': 'ỹ', 'î': 'ỵ',

    // đ
    'ñ': 'đ',

    // ===== IN HOA =====

    // A
    'AØ': 'À', 'AÙ': 'Á', 'AÛ': 'Ả', 'AÕ': 'Ã', 'AÏ': 'Ạ',
    'AÂ': 'Â', 'AÀ': 'Ầ', 'AÁ': 'Ấ', 'AÅ': 'Ẩ', 'AÃ': 'Ẫ', 'AÄ': 'Ậ',
    'AÊ': 'Ă', 'AÈ': 'Ằ', 'AÉ': 'Ắ', 'AÚ': 'Ẳ', 'AË': 'Ẵ', 'AÜ': 'Ặ',

    // E
    'EØ': 'È', 'EÙ': 'É', 'EÛ': 'Ẻ', 'EÕ': 'Ẽ', 'EÏ': 'Ẹ',
    'EÂ': 'Ê', 'EÀ': 'Ề', 'EÁ': 'Ế', 'EÅ': 'Ể', 'EÃ': 'Ễ', 'EÄ': 'Ệ',

    // I
    'Ì': 'Ì', 'Í': 'Í', 'Æ': 'Ỉ', 'Ó': 'Ĩ', 'Ò': 'Ị',

    // O
    'OØ': 'Ò', 'OÙ': 'Ó', 'OÛ': 'Ỏ', 'OÕ': 'Õ', 'OÏ': 'Ọ',
    'OÂ': 'Ô', 'OÀ': 'Ồ', 'OÁ': 'Ố', 'OÅ': 'Ổ', 'OÃ': 'Ỗ', 'OÄ': 'Ộ',
    'Ô': 'Ơ', 'ÔØ': 'Ờ', 'ÔÙ': 'Ớ', 'ÔÛ': 'Ở', 'ÔÕ': 'Ỡ', 'ÔÏ': 'Ợ',

    // U
    'UØ': 'Ù', 'UÙ': 'Ú', 'UÛ': 'Ủ', 'UÕ': 'Ũ', 'UÏ': 'Ụ',
    'Ö': 'Ư', 'ÖØ': 'Ừ', 'ÖÙ': 'Ứ', 'ÖÛ': 'Ử', 'ÖÕ': 'Ữ', 'ÖÏ': 'Ự',

    // Y
    'YØ': 'Ỳ', 'YÙ': 'Ý', 'YÛ': 'Ỷ', 'YÕ': 'Ỹ', 'Î': 'Ỵ',

    // Đ
    'Ñ': 'Đ'
  };

  // Sắp xếp key theo độ dài giảm dần để tránh ghi đè sai
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);

  let result = input;
  for (const key of keys) {
    result = result.split(key).join(map[key]);
  }

  return result;
};

/**
 * Format number with default value '0' if empty/null
 * @param {number|string} value - The number to format
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Formatted number string, returns '0' if value is empty/null
 */
export const formatNumberWithDefault = (value, decimals = 2) => {
  if (!value && value !== 0) return '0';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';
  return num.toFixed(decimals);
};

/**
 * Format number as integer with default value '0' if empty/null
 * @param {number|string} value - The number to format
 * @returns {string} Formatted integer string, returns '0' if value is empty/null
 */
export const formatIntegerNumber = (value) => {
  if (!value && value !== 0) return '0';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';
  return num.toFixed(0);
};

/**
 * Format month from YYYYMM format to "Tháng MM"
 * @param {string} tlMonth - The month string in YYYYMM format or 'TOTAL'
 * @returns {string} Formatted month string
 */
export const formatMonth = (tlMonth) => {
  if (!tlMonth || tlMonth === 'TOTAL') return 'TỔNG';
  if (tlMonth.length >= 6) {
    const month = tlMonth.substr(4, 2);
    return `Tháng ${month}`;
  }
  return tlMonth;
};

/**
 * Encrypt password using AES encryption
 * @param {string} password - The password to encrypt
 * @returns {string} Encrypted password string
 */
export const encryptPassword = (password) => {
  if (!password) return '';
  
  try {
    // AES configuration
    const aesKey = 'A6D2E1F84C7B9D4E9132B0A3C5F6A7E1'; // 32 characters = 256-bit
    const aesIV = '1A2B3C4D5E6F7G8H'; // 16 characters = 128-bit
    
    // Convert key and IV to WordArray
    const key = CryptoJS.enc.Utf8.parse(aesKey);
    const iv = CryptoJS.enc.Utf8.parse(aesIV);
    
    // Encrypt
    const encrypted = CryptoJS.AES.encrypt(password, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    return encrypted.toString();
  } catch (error) {
    console.error('Error encrypting password:', error);
    return password; // Return original if encryption fails
  }
};

/**
 * Decrypt password using AES decryption
 * @param {string} encryptedPassword - The encrypted password to decrypt
 * @returns {string} Decrypted password string
 */
export const decryptPassword = (encryptedPassword) => {
  if (!encryptedPassword) return '';
  
  try {
    // AES configuration
    const aesKey = 'A6D2E1F84C7B9D4E9132B0A3C5F6A7E1'; // 32 characters = 256-bit
    const aesIV = '1A2B3C4D5E6F7G8H'; // 16 characters = 128-bit
    
    // Convert key and IV to WordArray
    const key = CryptoJS.enc.Utf8.parse(aesKey);
    const iv = CryptoJS.enc.Utf8.parse(aesIV);
    
    // Decrypt
    const decrypted = CryptoJS.AES.decrypt(encryptedPassword, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error('Error decrypting password:', error);
    return encryptedPassword; // Return original if decryption fails
  }
};


