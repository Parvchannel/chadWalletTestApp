// BirdEye API service
// Docs: https://docs.birdeye.so
// Replace VITE_BIRDEYE_API_KEY in .env when rotating keys

const BASE = "https://public-api.birdeye.so";

function headers() {
  return {
    "X-API-KEY": import.meta.env.VITE_BIRDEYE_API_KEY as string,
    "x-chain": "solana",
  };
}

export interface BirdEyeToken {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  price: number;
  v24hChangePercent: number;   // BirdEye field name for 24h % change
  priceChange24hPercent: number; // alias — we normalise this below
  v24hUSD: number;
  mc: number;
  logoURI?: string;
}

export interface PricePoint {
  unixTime: number;
  value: number;
}

export interface TokenOverview {
  address: string;
  symbol: string;
  name: string;
  price: number;
  priceChange24hPercent: number;
  mc: number;
  v24hUSD: number;
  supply: number;
  logoURI?: string;
}

// LIVE: GET /defi/tokenlist — top Solana tokens by 24h volume
export async function fetchTrendingTokens(): Promise<BirdEyeToken[]> {
  const res = await fetch(
    `${BASE}/defi/tokenlist?sort_by=v24hUSD&sort_type=desc&offset=0&limit=20`,
    { headers: headers() }
  );
  if (!res.ok) throw new Error(`BirdEye tokenlist: ${res.status}`);
  const json = await res.json();
  // Normalise v24hChangePercent → priceChange24hPercent so the rest of the
  // app can use a single consistent field name
  return (json.data?.tokens ?? []).map((t: BirdEyeToken) => ({
    ...t,
    priceChange24hPercent: t.v24hChangePercent ?? 0,
  }));
}

// LIVE: GET /defi/history_price — OHLCV price history for a token
// type options: "1m" | "3m" | "5m" | "15m" | "30m" | "1H" | "4H" | "1D" | "1W"
export async function fetchPriceHistory(
  address: string,
  type: string = "15m",
  hours: number = 24
): Promise<PricePoint[]> {
  const to = Math.floor(Date.now() / 1000);
  const from = to - hours * 60 * 60;
  const res = await fetch(
    `${BASE}/defi/history_price?address=${address}&address_type=token&type=${type}&time_from=${from}&time_to=${to}`,
    { headers: headers() }
  );
  if (!res.ok) throw new Error(`BirdEye history_price: ${res.status}`);
  const json = await res.json();
  return json.data?.items ?? [];
}

// LIVE: GET /defi/token_overview — full stats for a single token
export async function fetchTokenOverview(address: string): Promise<TokenOverview | null> {
  const res = await fetch(
    `${BASE}/defi/token_overview?address=${address}`,
    { headers: headers() }
  );
  if (!res.ok) throw new Error(`BirdEye token_overview: ${res.status}`);
  const json = await res.json();
  return json.data ?? null;
}
