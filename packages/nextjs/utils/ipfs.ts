/**
 * Utility functions for handling IPFS URLs
 */

// Common IPFS gateways
const IPFS_GATEWAYS = [
  'https://gateway.ipfs.io/ipfs/',
  'https://cloudflare-ipfs.com/ipfs/',
  'https://dweb.link/ipfs/',
  'https://ipfs.io/ipfs/',
  'https://gateway.pinata.cloud/ipfs/',
];

/**
 * Converts any IPFS URL to a displayable HTTP URL
 * @param url - The IPFS URL (ipfs://, https://ipfs.io/ipfs/, etc.)
 * @returns A displayable HTTP URL
 */
export function getDisplayableIPFSURL(url: string): string {
  if (!url) return '';

  // If it's already an HTTP URL, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // Handle ipfs:// protocol
  if (url.startsWith('ipfs://')) {
    const hash = url.replace('ipfs://', '');
    return `${IPFS_GATEWAYS[0]}${hash}`;
  }

  // Handle /ipfs/ path
  if (url.includes('/ipfs/')) {
    const ipfsIndex = url.indexOf('/ipfs/');
    const hash = url.substring(ipfsIndex + 6);
    return `${IPFS_GATEWAYS[0]}${hash}`;
  }

  // If it's just a hash, assume it's IPFS
  if (url.length === 46 && url.startsWith('Qm')) {
    return `${IPFS_GATEWAYS[0]}${url}`;
  }

  // If it's a CID (newer format)
  if (url.length === 59 && url.startsWith('bafy')) {
    return `${IPFS_GATEWAYS[0]}${url}`;
  }

  // Return as is if we can't determine it's IPFS
  return url;
}

/**
 * Gets a fallback URL if the primary gateway fails
 * @param url - The original IPFS URL
 * @param gatewayIndex - Which gateway to use (0-4)
 * @returns A fallback URL
 */
export function getIPFSFallbackURL(url: string, gatewayIndex: number = 1): string {
  if (!url) return '';

  // If it's already an HTTP URL, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // Handle ipfs:// protocol
  if (url.startsWith('ipfs://')) {
    const hash = url.replace('ipfs://', '');
    return `${IPFS_GATEWAYS[gatewayIndex]}${hash}`;
  }

  // Handle /ipfs/ path
  if (url.includes('/ipfs/')) {
    const ipfsIndex = url.indexOf('/ipfs/');
    const hash = url.substring(ipfsIndex + 6);
    return `${IPFS_GATEWAYS[gatewayIndex]}${hash}`;
  }

  // If it's just a hash, assume it's IPFS
  if (url.length === 46 && url.startsWith('Qm')) {
    return `${IPFS_GATEWAYS[gatewayIndex]}${url}`;
  }

  // If it's a CID (newer format)
  if (url.length === 59 && url.startsWith('bafy')) {
    return `${IPFS_GATEWAYS[gatewayIndex]}${url}`;
  }

  return url;
}

/**
 * Validates if a URL is an IPFS URL
 * @param url - The URL to validate
 * @returns True if it's an IPFS URL
 */
export function isIPFSURL(url: string): boolean {
  if (!url) return false;
  
  return (
    url.startsWith('ipfs://') ||
    url.includes('/ipfs/') ||
    (url.length === 46 && url.startsWith('Qm')) ||
    (url.length === 59 && url.startsWith('bafy'))
  );
} 