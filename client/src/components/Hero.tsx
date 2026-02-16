import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Zap, Shield, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[128px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 w-full grid lg:grid-cols-2 gap-12 items-center">

        {/* Text Content */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative z-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border-primary/20 text-primary-foreground text-xs font-medium mb-6">
            <Sparkles className="w-3 h-3 text-secondary" />
            <span>Introducing Alexor 2.0</span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight mb-6 text-white drop-shadow-lg">
            Meet <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-white to-secondary animate-gradient-x">Alexor</span>
            <br />
            Calling AI Agent.
          </h1>

          <p className="text-lg md:text-xl text-white/60 mb-2 max-w-xl leading-relaxed">
            Latency as low as <b>300ms</b>, Inbound/Outbound calls with 24/7 uptime, Human grade conversations at 1/10th the cost.
          </p>

          <p className="text-sm text-white/40 mb-8">
            — A product by{" "}
            <a
              href="https://www.agentox.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 transition-colors underline"
            >
              Agentox AI
            </a>
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/auth">
              <a>
                <Button className="h-12 px-8 bg-white text-black hover:bg-white/90 rounded-full text-base font-semibold transition-transform hover:scale-105">
                  Start Building
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </a>
            </Link>
            <Button variant="outline" className="h-12 px-8 glass border-white/20 text-white hover:bg-white/10 rounded-full text-base font-medium">
              Watch Demo
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-12 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
            <div>
              <div className="text-3xl font-display font-bold text-white">300 ms</div>
              <div className="text-xs text-white/40 uppercase tracking-wider mt-1">Latency</div>
            </div>
            <div>
              <div className="text-3xl font-display font-bold text-white">24 / 7</div>
              <div className="text-xs text-white/40 uppercase tracking-wider mt-1">Uptime</div>
            </div>
            <div>
              <div className="text-3xl font-display font-bold text-white">0.05$/min</div>
              <div className="text-xs text-white/40 uppercase tracking-wider mt-1">Cost</div>
            </div>
          </div>
        </motion.div>

        {/* Visual Element / Orb */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative flex items-center justify-center h-[600px]"
        >
          {/* Central Orb */}
          <div className="relative w-64 h-64 md:w-96 md:h-96">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary to-secondary opacity-30 blur-2xl animate-pulse" />
            <div className="absolute inset-4 rounded-full glass border-white/20 flex items-center justify-center overflow-hidden shadow-[0_0_50px_rgba(124,58,237,0.3)]">
              <video
                src="https://agentox.ai/alexor/alexor_old/assets/video/hero_section_video.mp4"
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            </div>

            {/* Floating Cards */}
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-10 -right-10 glass-card p-4 rounded-2xl max-w-[200px]"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-green-500/20 text-green-400">
                  <Zap className="w-4 h-4" />
                </div>
                <div className="text-xs font-medium text-white">Optimized</div>
              </div>
              <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <div className="h-full w-[85%] bg-green-500 rounded-full" />
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 20, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-10 -left-10 glass-card p-4 rounded-2xl max-w-[200px]"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                  <Shield className="w-4 h-4" />
                </div>
                <div className="text-xs font-medium text-white">Secure Core</div>
              </div>
              <div className="text-xs text-white/50">System integrity verified</div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
