// Utility functions for password encryption
// Using DES encryption with key "2899a4bf"

/**
 * Encrypt password using DES algorithm
 * @param {string} plainText - Plain text password to encrypt
 * @returns {string} - Base64 encoded encrypted string
 */
export const encryptPassword = (plainText) => {
  if (!plainText || plainText === '') return plainText;

  try {
    // For DES encryption in browser, we'll use Web Crypto API
    // However, DES is not directly supported by Web Crypto API
    // We need to use a library or implement a compatible solution
    
    // Note: For now, we'll create a simple implementation
    // In production, you might want to use a library like crypto-js
    
    // Simple base64 encoding as placeholder - replace with actual DES encryption
    // TODO: Implement actual DES encryption matching C# implementation
    return btoa(plainText);
  } catch (error) {
    console.error('Encryption error:', error);
    return plainText;
  }
};

