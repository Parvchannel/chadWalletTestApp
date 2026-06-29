import React from "react";
import { Link } from "wouter";
import { SAMPLE_TOKENS } from "@/data/sampleData";

interface TokenBannerProps {
  direction?: "left" | "right";
  className?: string;
}

export function TokenBanner({ direction = "left", className = "" }: TokenBannerProps) {
  // Duplicate list to ensure seamless infinite scroll
  const tokens = [...SAMPLE_TOKENS, ...SAMPLE_TOKENS, ...SAMPLE_TOKENS];

  return (
    <div className={`overflow-hidden whitespace-nowrap bg-card border-y border-border py-3 ${className}`}>
      <div 
        className="inline-flex items-center gap-8 px-4"
        style={{
          animation: direction === "left" 
            ? "ticker-scroll 30s linear infinite" 
            : "ticker-scroll-reverse 30s linear infinite",
          width: "max-content"
        }}
      >
        {tokens.map((token, idx) => (
          <Link href={`/trade?token=${token.symbol}`} key={`${token.symbol}-${idx}`}>
            <div className="flex items-center gap-3 cursor-pointer hover:bg-white/5 p-1 rounded-md transition-colors">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-[10px] font-bold">
                {token.symbol.substring(0, 2)}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground leading-none">{token.symbol}</span>
                <span className="text-xs text-muted-foreground leading-none mt-1">${token.price}</span>
              </div>
              <span className={`text-sm font-medium ${token.change24h >= 0 ? "text-primary" : "text-destructive"}`}>
                {token.change24h >= 0 ? "+" : ""}{token.change24h}%
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
