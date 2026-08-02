import crypto from 'crypto';

/**
 * Generate a realistic SHA-256 Transaction ID with 0x prefix (Ethereum/Blockchain format)
 * @param data - Optional data to hash, otherwise generates random
 * @returns 0x + 64-character hex string (SHA-256 hash)
 */
export function generateTransactionId(data?: string): string {
  const input = data || `${Date.now()}-${Math.random()}-${crypto.randomBytes(16).toString('hex')}`;
  const hash = crypto.createHash('sha256').update(input).digest('hex');
  return `0x${hash}`;
}

/**
 * Generate multiple transaction IDs
 */
export function generateMultipleTransactionIds(count: number): string[] {
  return Array.from({ length: count }, (_, i) => 
    generateTransactionId(`tx-${Date.now()}-${i}`)
  );
}

/**
 * Validate transaction ID format (SHA-256 with 0x prefix)
 */
export function isValidTransactionId(txId: string): boolean {
  return /^0x[a-f0-9]{64}$/.test(txId);
}

/**
 * Generate realistic Ethereum address (0x + 40 hex chars)
 */
export function generateEthereumAddress(): string {
  const randomBytes = crypto.randomBytes(20).toString('hex');
  return `0x${randomBytes}`;
}

/**
 * Generate realistic Bitcoin address (legacy format: 1...)
 */
export function generateBitcoinAddress(): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let address = '1';
  for (let i = 0; i < 33; i++) {
    address += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return address;
}

/**
 * Generate realistic TRON address (T + 34 chars)
 */
export function generateTronAddress(): string {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let address = 'T';
  for (let i = 0; i < 33; i++) {
    address += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return address;
}

/**
 * Generate realistic USDT address (same as Ethereum)
 */
export function generateUsdtAddress(): string {
  return generateEthereumAddress();
}

/**
 * Generate realistic BNB address (same as Ethereum)
 */
export function generateBnbAddress(): string {
  return generateEthereumAddress();
}

/**
 * Generate wallet address based on currency
 */
export function generateWalletAddress(currency: string): string {
  const currencyUpper = currency.toUpperCase();
  
  switch (currencyUpper) {
    case 'BTC':
    case 'BITCOIN':
      return generateBitcoinAddress();
    case 'ETH':
    case 'ETHEREUM':
      return generateEthereumAddress();
    case 'TRON':
    case 'TRX':
      return generateTronAddress();
    case 'USDT':
      return generateUsdtAddress();
    case 'BNB':
      return generateBnbAddress();
    default:
      return generateEthereumAddress();
  }
}
