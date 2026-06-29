import React, { useRef } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { usePrivy } from "@privy-io/react-auth";
import { TokenBanner } from "@/components/TokenBanner";
import { Button } from "@/components/ui/button";

// Assets
import darkLogo from "@assets/dark_1782569372805.png";
import lightLogo from "@assets/light_1782569362406.png";
import splashImg from "@assets/splash_1782569346078.png";
import discoverImg from "@assets/discover_1782569346076.png";
import searchImg from "@assets/search_1782569346077.png";
import portfolioImg from "@assets/portfolio_1782569346077.png";
import tokenImg from "@assets/token_1782569346078.png";
import kolImg from "@assets/kol_1782569346079.png";
import launchImg from "@assets/launch_1782569346080.png";
import depositImg from "@assets/deposit_1782569346079.png";
import xImg from "@assets/x_1782569346080.png";

const FEATURES = [
  { title: "Find the next 100x memecoins here", img: splashImg },
  { title: "Take the guesswork out of trading", img: discoverImg },
  { title: "Access tokens before anyone else", img: searchImg },
  { title: "Track your assets in one place", img: portfolioImg },
  { title: "Fast trading in seconds", img: tokenImg },
  { title: "Meet top traders who win consistently", img: kolImg },
  { title: "Launch memecoins in one tap", img: launchImg },
  { title: "Secure deposits & instant withdrawals", img: depositImg },
  { title: "See what's happening in the space", img: xImg },
];

export default function LandingPage() {
  const { login, logout, authenticated, user } = usePrivy();
  const [, setLocation] = useLocation();
  const walletAddress = user?.wallet?.address;
  const authSectionRef = useRef<HTMLElement>(null);

  function handleTerminalClick() {
    if (authenticated) {
      setLocation("/trade");
    } else {
      authSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src={lightLogo} alt="ChadWallet Logo" className="w-8 h-8 rounded-full" />
          <span className="text-xl font-black tracking-tight text-white">CHADWALLET</span>
        </div>
        <div className="flex gap-4">
          <Button variant="ghost" className="font-bold" onClick={handleTerminalClick}>Terminal</Button>
          <Button className="bg-primary text-primary-foreground font-bold hover:bg-primary/90">
            Get the App
          </Button>
        </div>
      </nav>

      {/* Top Banner */}
      <div className="pt-20">
        <TokenBanner direction="left" />
      </div>

      {/* Hero */}
      <header className="relative py-20 px-6 max-w-5xl mx-auto text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl md:text-8xl font-black tracking-tighter mb-6 uppercase"
        >
          Trade like a <span className="text-primary">Chad</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10"
        >
          The fastest, most unapologetic terminal for sniping Solana memecoins before they pump.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a href="https://apps.apple.com/us/app/chadwallet/id6757367474" target="_blank" rel="noreferrer">
            <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-bold bg-white text-black hover:bg-gray-200">
              Download for iOS
            </Button>
          </a>
          <a href="https://play.google.com/store/apps/details?id=xyz.chadwallet.www" target="_blank" rel="noreferrer">
            <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-bold bg-primary text-black hover:bg-primary/90">
              Download for Android
            </Button>
          </a>
        </motion.div>
      </header>

      {/* Features Showcase */}
      <main className="py-20 px-6 max-w-6xl mx-auto flex flex-col gap-32">
        {FEATURES.map((feature, i) => (
          <motion.section 
            key={i}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className={`flex flex-col ${i % 2 !== 0 ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-12`}
          >
            <div className="flex-1 space-y-6">
              <h2 className="text-4xl md:text-5xl font-black uppercase leading-tight">
                {feature.title}
              </h2>
              <div className="w-20 h-2 bg-primary"></div>
            </div>
            <div className="flex-1 flex justify-center">
              <div className="relative rounded-3xl overflow-hidden border-4 border-border shadow-2xl shadow-primary/10 max-w-[300px]">
                <img src={feature.img} alt={feature.title} className="w-full h-auto object-cover block" />
              </div>
            </div>
          </motion.section>
        ))}
      </main>

      {/* Auth Area */}
      <section ref={authSectionRef} className="py-32 px-6 bg-card border-y border-border text-center">
        <h2 className="text-3xl font-black uppercase mb-8">Ready to jump in?</h2>
        <div className="flex flex-col items-center gap-4 max-w-sm mx-auto">
          {authenticated ? (
            <>
              <div className="w-full rounded-xl border border-border bg-background p-4 text-left">
                <p className="text-xs text-muted-foreground mb-1">Signed in as</p>
                <p className="font-bold text-sm truncate">{user?.email?.address || user?.google?.email || "Anonymous"}</p>
                {walletAddress && (
                  <p className="text-xs font-mono text-primary mt-1">{walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</p>
                )}
              </div>
              <Link href="/trade" className="w-full">
                <Button className="w-full h-12 text-lg font-black bg-primary text-black hover:bg-primary/90">
                  Open Terminal
                </Button>
              </Link>
              <button onClick={logout} className="text-sm text-muted-foreground hover:text-foreground underline">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Button
                onClick={login}
                className="w-full h-12 text-lg font-bold bg-primary text-black hover:bg-primary/90"
                data-testid="button-signin"
              >
                Sign in with Google or Apple
              </Button>
              <p className="text-sm text-muted-foreground mt-2">
                Creates your Solana wallet automatically. Zero friction.
              </p>
            </>
          )}
        </div>
      </section>

      {/* Bottom Banner */}
      <div className="mb-0">
        <TokenBanner direction="right" />
      </div>

      {/* Footer */}
      <footer className="py-12 px-6 text-center border-t border-border">
        <div className="flex items-center justify-center gap-3 mb-6">
          <img src={lightLogo} alt="ChadWallet Logo" className="w-8 h-8 rounded-full grayscale opacity-50" />
          <span className="text-xl font-black tracking-tight text-muted-foreground">CHADWALLET</span>
        </div>
        <div className="flex justify-center gap-6 mb-8">
          <a href="#" className="text-muted-foreground hover:text-primary font-bold">Twitter</a>
          <a href="#" className="text-muted-foreground hover:text-primary font-bold">Discord</a>
          <a href="#" className="text-muted-foreground hover:text-primary font-bold">Telegram</a>
        </div>
        <p className="text-muted-foreground text-sm">
          © {new Date().getFullYear()} ChadWallet. Not financial advice. Stay poor if you want.
        </p>
      </footer>
    </div>
  );
}
