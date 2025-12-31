/**
 * Format number with Vietnamese locale (comma as thousand separator)
 */
export function formatnumber(value: number | string | null | undefined): string;

/**
 * Format number with decimal places
 */
export function formatNumber(value: number | string | null | undefined, decimals?: number): string;

/**
 * Format number with commas (alias for formatnumber)
 */
export function numberWithCommas(value: number | string | null | undefined): string;

/**
 * Convert VNI encoding to Unicode Vietnamese characters
 */
export function convertVniToUnicode(input: string): string;
