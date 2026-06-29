import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { usePrivy } from "@privy-io/react-auth";
import { useQuery } from "@tanstack/react-query";
import {
  fetchTrendingTokens,
  fetchPriceHistory,
  fetchTokenOverview,
  type BirdEyeToken,
} from "@/lib/birdeye";
import { SAMPLE_TOKENS, SAMPLE_HOLDERS, SAMPLE_TRADES } from "@/data/sampleData";
import { PriceChart } from "@/components/PriceChart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowLeft, Settings, Info, TrendingUp, Loader2 } from "lucide-react";

const TIMEFRAME_MAP: Record<string, { type: string; hours: number }> = {
  "1D": { type: "15m", hours: 24 },
  "1W": { type: "1H", hours: 168 },
  "1M": { type: "4H", hours: 720 },
  "3M": { type: "1D", hours: 2160 },
  "1Y": { type: "1W", hours: 8760 },
};

function formatPrice(p: number): string {
  if (!p) return "$0";
  if (p < 0.000001) return `$${p.toFixed(10)}`;
  if (p < 0.001) return `$${p.toFixed(6)}`;
  if (p < 1) return `$${p.toFixed(4)}`;
  return `$${p.toFixed(2)}`;
}

function formatMcap(n: number): string {
  if (!n) return "—";
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export default function TradingPage() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);

  const { login, logout, authenticated, user } = usePrivy();
  const walletAddress = user?.wallet?.address;

  const [selectedAddress, setSelectedAddress] = useState<string>("");
  const [selectedSymbol, setSelectedSymbol] = useState(searchParams.get("token") || "");
  const [timeframe, setTimeframe] = useState("1D");
  const [buyAmount, setBuyAmount] = useState("");
  const [isBuying, setIsBuying] = useState(true);

  // LIVE: Fetch trending token list from BirdEye
  const { data: liveTokens, isLoading: tokensLoading } = useQuery({
    queryKey: ["trendingTokens"],
    queryFn: fetchTrendingTokens,
    staleTime: 120_000,   // 2 min — free tier has strict rate limits
    retry: false,
  });

  // Use live tokens or fall back to sample
  const tokenList: BirdEyeToken[] = liveTokens && liveTokens.length > 0
    ? liveTokens
    : SAMPLE_TOKENS.map((t) => ({
        address: "",
        symbol: t.symbol,
        name: t.name,
        decimals: 6,
        price: t.price,
        priceChange24hPercent: t.change24h,
        v24hUSD: 0,
        mc: 0,
      }));

  // Set initial selected token once list loads
  useEffect(() => {
    if (tokenList.length > 0 && !selectedAddress) {
      const match = tokenList.find((t) => t.symbol === selectedSymbol) || tokenList[0];
      setSelectedAddress(match.address);
      setSelectedSymbol(match.symbol);
    }
  }, [tokenList]);

  // Sync URL param
  useEffect(() => {
    if (selectedSymbol) {
      const params = new URLSearchParams(window.location.search);
      params.set("token", selectedSymbol);
      window.history.replaceState(null, "", `?${params.toString()}`);
    }
  }, [selectedSymbol]);

  // LIVE: Fetch token overview (price, mcap, change) for selected token
  const { data: overview } = useQuery({
    queryKey: ["tokenOverview", selectedAddress],
    queryFn: () => fetchTokenOverview(selectedAddress),
    enabled: !!selectedAddress,
    staleTime: 60_000,
    retry: false,
  });

  // LIVE: Fetch price history for selected token + timeframe
  const tf = TIMEFRAME_MAP[timeframe];
  const { data: priceHistory, isFetching: chartLoading } = useQuery({
    queryKey: ["priceHistory", selectedAddress, timeframe],
    queryFn: () => fetchPriceHistory(selectedAddress, tf.type, tf.hours),
    enabled: !!selectedAddress,
    staleTime: 120_000,
    retry: false,
  });

  function selectToken(t: BirdEyeToken) {
    setSelectedAddress(t.address);
    setSelectedSymbol(t.symbol);
  }

  // Derive display values — prefer live overview, fall back to list entry
  const selectedToken = tokenList.find((t) => t.address === selectedAddress) || tokenList[0];
  const displayPrice = overview?.price ?? selectedToken?.price ?? 0;
  const displayChange = overview?.priceChange24hPercent ?? selectedToken?.priceChange24hPercent ?? 0;
  const displayMcap = overview?.mc ?? selectedToken?.mc ?? 0;
  const displayName = overview?.name ?? selectedToken?.name ?? "—";
  const displaySymbol = overview?.symbol ?? selectedToken?.symbol ?? "—";

  const isPositive = displayChange >= 0;
  const chartColor = isPositive ? "hsl(var(--primary))" : "hsl(var(--destructive))";

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background text-foreground">
      {/* Top Nav */}
      <header className="h-16 flex-shrink-0 border-b border-border bg-card flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="font-black text-xl tracking-tight text-white uppercase flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Terminal
          </div>
        </div>
        <div className="flex items-center gap-3">
          {authenticated ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs text-muted-foreground leading-none mb-0.5">Connected</p>
                <p className="text-sm font-mono font-bold text-primary leading-none">
                  {walletAddress ? `${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)}` : "Wallet"}
                </p>
              </div>
              <button
                onClick={logout}
                className="text-xs text-muted-foreground hover:text-foreground border border-border rounded-md px-2 py-1"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <Button onClick={login} variant="outline" className="font-bold border-primary text-primary hover:bg-primary/10">
              Connect Wallet
            </Button>
          )}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Col: Trending */}
        <aside className="w-72 flex-shrink-0 border-r border-border bg-card flex flex-col hidden lg:flex">
          <div className="px-4 py-3 border-b border-border flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Trending
            </span>
            {tokensLoading && <Loader2 className="w-3 h-3 animate-spin text-muted-foreground ml-auto" />}
          </div>
          <div className="flex-1 overflow-y-auto">
            {tokenList.map((t) => (
              <div
                key={t.address || t.symbol}
                data-testid={`token-row-${t.symbol}`}
                onClick={() => selectToken(t)}
                className={`px-4 py-2.5 cursor-pointer transition-colors flex items-center justify-between border-l-2 ${
                  selectedAddress === t.address && t.address
                    ? "bg-white/5 border-l-primary"
                    : selectedSymbol === t.symbol && !t.address
                    ? "bg-white/5 border-l-primary"
                    : "border-l-transparent hover:bg-white/[0.03]"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {t.logoURI ? (
                    <img src={t.logoURI} alt={t.symbol} className="w-6 h-6 rounded-full flex-shrink-0" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[9px] font-black flex-shrink-0">
                      {t.symbol.slice(0, 2)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold leading-none mb-0.5 truncate">{t.symbol}</div>
                    <div className="text-xs text-muted-foreground">{formatPrice(t.price)}</div>
                  </div>
                </div>
                <span
                  className={`text-xs font-bold tabular-nums flex-shrink-0 ml-2 ${
                    t.priceChange24hPercent >= 0 ? "text-primary" : "text-destructive"
                  }`}
                >
                  {t.priceChange24hPercent >= 0 ? "+" : ""}
                  {t.priceChange24hPercent?.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </aside>

        {/* Middle Col: Chart & Info */}
        <main className="flex-1 flex flex-col min-w-0 bg-background">
          {/* Token Header */}
          <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {overview?.logoURI ? (
                <img src={overview.logoURI} alt={displaySymbol} className="w-12 h-12 rounded-full border border-border" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center font-black text-primary text-xl">
                  {displaySymbol[0]}
                </div>
              )}
              <div>
                <h1 className="text-2xl font-black leading-none mb-1">
                  {displayName}{" "}
                  <span className="text-muted-foreground text-lg ml-1 font-bold">${displaySymbol}</span>
                </h1>
                <div className="flex items-center gap-3 text-sm font-medium">
                  <span className="text-foreground">{formatPrice(displayPrice)}</span>
                  <span className={isPositive ? "text-primary" : "text-destructive"}>
                    {isPositive ? "+" : ""}
                    {displayChange.toFixed(2)}%
                  </span>
                  <span className="text-muted-foreground border-l border-border pl-3">
                    MCap: {formatMcap(displayMcap)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-1">
              {Object.keys(TIMEFRAME_MAP).map((tf) => (
                <Button
                  key={tf}
                  variant={timeframe === tf ? "default" : "outline"}
                  size="sm"
                  className={`h-8 text-xs font-bold w-10 ${timeframe === tf ? "bg-primary text-black" : ""}`}
                  onClick={() => setTimeframe(tf)}
                  data-testid={`timeframe-${tf}`}
                >
                  {tf}
                </Button>
              ))}
            </div>
          </div>

          {/* Chart Area */}
          <div className="h-[40%] min-h-[300px] border-b border-border p-4 relative">
            {chartLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            )}
            <PriceChart color={chartColor} data={priceHistory} />
          </div>

          {/* Tabs */}
          <div className="flex-1 flex flex-col p-4 min-h-0">
            <Tabs defaultValue="trades" className="flex-1 flex flex-col">
              <TabsList className="w-full max-w-sm grid grid-cols-2 mb-4 bg-card">
                <TabsTrigger value="trades" className="font-bold">Live Trades</TabsTrigger>
                <TabsTrigger value="holders" className="font-bold">Top Holders</TabsTrigger>
              </TabsList>

              <TabsContent value="trades" className="flex-1 overflow-y-auto m-0 mt-0 data-[state=active]:block outline-none">
                {/* SAMPLE_DATA: Replace with BirdEye GET /defi/trades/token?address=<addr> */}
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-card sticky top-0">
                    <tr>
                      <th className="px-4 py-2 font-bold">Time</th>
                      <th className="px-4 py-2 font-bold">Type</th>
                      <th className="px-4 py-2 font-bold">Price</th>
                      <th className="px-4 py-2 font-bold">Amount</th>
                      <th className="px-4 py-2 font-bold text-right">Wallet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_TRADES.map((trade, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-white/5">
                        <td className="px-4 py-3 text-muted-foreground">{trade.time}</td>
                        <td className={`px-4 py-3 font-bold ${trade.type === "Buy" ? "text-primary" : "text-destructive"}`}>
                          {trade.type}
                        </td>
                        <td className="px-4 py-3 font-medium">{trade.price}</td>
                        <td className="px-4 py-3">{trade.amount}</td>
                        <td className="px-4 py-3 text-right font-mono text-muted-foreground">{trade.wallet}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TabsContent>

              <TabsContent value="holders" className="flex-1 overflow-y-auto m-0 mt-0 outline-none">
                {/* SAMPLE_DATA: Replace with BirdEye GET /defi/token_holder?address=<addr> */}
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-card sticky top-0">
                    <tr>
                      <th className="px-4 py-2 font-bold">Rank</th>
                      <th className="px-4 py-2 font-bold">Wallet</th>
                      <th className="px-4 py-2 font-bold">% Held</th>
                      <th className="px-4 py-2 font-bold text-right">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_HOLDERS.map((holder, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-white/5">
                        <td className="px-4 py-3 text-muted-foreground">#{i + 1}</td>
                        <td className="px-4 py-3 font-mono">{holder.address}</td>
                        <td className="px-4 py-3 font-bold">{holder.percentage}%</td>
                        <td className="px-4 py-3 text-right font-medium text-primary">{holder.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TabsContent>
            </Tabs>
          </div>
        </main>

        {/* Right Col: Trade Action */}
        <aside className="w-80 flex-shrink-0 border-l border-border bg-card p-4 flex flex-col gap-6">
          <div className="bg-background rounded-xl p-1 flex">
            <button
              className={`flex-1 py-2 font-bold text-sm rounded-lg transition-colors ${isBuying ? "bg-primary text-black" : "text-muted-foreground hover:text-white"}`}
              onClick={() => setIsBuying(true)}
              data-testid="tab-buy"
            >
              Buy
            </button>
            <button
              className={`flex-1 py-2 font-bold text-sm rounded-lg transition-colors ${!isBuying ? "bg-destructive text-white" : "text-muted-foreground hover:text-white"}`}
              onClick={() => setIsBuying(false)}
              data-testid="tab-sell"
            >
              Sell
            </button>
          </div>

          <div className="space-y-4 flex-1">
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-muted-foreground">Pay with {isBuying ? "SOL" : displaySymbol}</span>
                <span className="text-primary cursor-pointer hover:underline">Balance: 0.00</span>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="0.0"
                  value={buyAmount}
                  onChange={(e) => setBuyAmount(e.target.value)}
                  className="h-14 text-xl font-bold bg-background border-border pr-16"
                  data-testid="input-amount"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">
                  {isBuying ? "SOL" : displaySymbol}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-muted-foreground">Receive {isBuying ? displaySymbol : "SOL"} (est)</span>
              </div>
              <div className="relative">
                <Input
                  disabled
                  value={buyAmount && displayPrice ? (parseFloat(buyAmount) * (isBuying ? 142 / displayPrice : displayPrice / 142)).toFixed(2) : ""}
                  placeholder="0.0"
                  className="h-14 text-xl font-bold bg-background/50 border-border pr-16"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">
                  {isBuying ? displaySymbol : "SOL"}
                </div>
              </div>
            </div>

            <div className="pt-2 pb-4 flex items-center justify-between text-xs text-muted-foreground font-medium">
              <div className="flex items-center gap-1 cursor-pointer hover:text-foreground">
                <Settings className="w-3 h-3" /> Slippage: 1%
              </div>
              <div className="flex items-center gap-1 cursor-pointer hover:text-foreground">
                <Info className="w-3 h-3" /> Fee: 0.01 SOL
              </div>
            </div>

            <Button
              className={`w-full h-14 text-lg font-black uppercase tracking-wide ${isBuying ? "bg-primary text-black hover:bg-primary/90" : "bg-destructive text-white hover:bg-destructive/90"}`}
              data-testid="button-trade"
            >
              {isBuying ? `Buy ${displaySymbol}` : `Sell ${displaySymbol}`}
            </Button>
          </div>

          <div className="border border-border bg-background rounded-xl p-4">
            <h3 className="text-sm font-bold text-muted-foreground uppercase mb-3">Your Position</h3>
            <div className="flex justify-between items-end mb-2">
              <span className="text-sm text-muted-foreground">Holdings</span>
              <span className="font-bold">0.00 {displaySymbol}</span>
            </div>
            <div className="flex justify-between items-end mb-2">
              <span className="text-sm text-muted-foreground">Avg Price</span>
              <span className="font-bold">$0.00</span>
            </div>
            <div className="flex justify-between items-end">
              <span className="text-sm text-muted-foreground">Unrealized PnL</span>
              <span className="font-bold text-muted-foreground">--</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
