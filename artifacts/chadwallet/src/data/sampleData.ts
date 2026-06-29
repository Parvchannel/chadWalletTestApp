// SAMPLE_DATA: Replace with BirdEye API call — GET /defi/tokenlist?sort_by=v24hUSD&sort_type=desc
export const SAMPLE_TOKENS = [
  { symbol: "BONK", name: "Bonk", price: 0.0000234, change24h: 45.2, mcap: "1.58B" },
  { symbol: "WIF", name: "dogwifhat", price: 2.14, change24h: 12.3, mcap: "2.13B" },
  { symbol: "POPCAT", name: "Popcat", price: 0.82, change24h: -8.4, mcap: "818M" },
  { symbol: "MYRO", name: "Myro", price: 0.0892, change24h: 189.0, mcap: "89M" },
  { symbol: "MEW", name: "cat in a dogs world", price: 0.0071, change24h: 34.5, mcap: "71M" },
  { symbol: "JUP", name: "Jupiter", price: 0.98, change24h: 5.2, mcap: "1.27B" },
  { symbol: "FARTCOIN", name: "Fartcoin", price: 0.89, change24h: 156.0, mcap: "891M" },
  { symbol: "BOME", name: "BOOK OF MEME", price: 0.0092, change24h: -3.1, mcap: "92M" },
  { symbol: "GME", name: "GME", price: 0.00341, change24h: 892.0, mcap: "34M" },
  { symbol: "UNC", name: "Uncle", price: 0.00719, change24h: -1.4, mcap: "7.19M" },
  { symbol: "CHAD", name: "ChadCoin", price: 0.00445, change24h: 234.0, mcap: "44.5M" },
];

export const SAMPLE_CHART_DATA = Array.from({ length: 30 }).map((_, i) => ({
  time: new Date(Date.now() - (30 - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
  value: 0.003 + (Math.random() * 0.002) + (i * 0.0001),
}));

export const SAMPLE_HOLDERS = [
  { address: "7X1v...9Kpm", percentage: 12.4, value: "$5.5M" },
  { address: "Chad...W3L", percentage: 8.2, value: "$3.6M" },
  { address: "9Pqz...31xB", percentage: 4.1, value: "$1.8M" },
  { address: "Rayd...ium", percentage: 3.8, value: "$1.7M" },
];

export const SAMPLE_TRADES = [
  { time: "Just now", type: "Buy", amount: "1.2M", price: "$0.00445", wallet: "3Pzx...9L1" },
  { time: "2m ago", type: "Sell", amount: "500k", price: "$0.00443", wallet: "1Ax...M0Q" },
  { time: "5m ago", type: "Buy", amount: "2.5M", price: "$0.00440", wallet: "Chad...W3L" },
];
