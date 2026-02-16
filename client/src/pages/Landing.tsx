import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Features } from "@/components/Features";
import { MoreSections } from "@/components/MoreSections";
import { Phone, Mail } from "lucide-react";

export default function Landing() {
  return (
    <div
      className="min-h-screen selection:bg-primary selection:text-white pb-20"
      style={{
        backgroundImage: 'url(/images/bg-main.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <Navbar />
      <Hero />
      <Features />
      <MoreSections />

      {/* Footer */}
      <footer className="mt-20 border-t border-white/10 pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-6">
            {/* Copyright - Left */}
            <div className="text-white/40 text-sm">
              <a href="/privacy-policy">
                <a className="hover:text-primary hover:underline">Privacy Policy</a>
              </a>
              <span>•</span>
              <a href="/terms-of-service">
                <a className="hover:text-primary hover:underline">Terms of Service</a>
              </a>
              <p>© 2026 Agentox AI. All rights reserved.</p>

            </div>

            {/* Contact Info - Right */}
            <div className="flex flex-col gap-3 text-sm">
              <a
                href="https://wa.me/923096441936"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>+92 309 6441936</span>
              </a>
              <a
                href="mailto:hello@agentox.ai"
                className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>hello@agentox.ai</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
