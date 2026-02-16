import { motion } from "framer-motion";
import { Check, Rocket, Calendar, Filter, Building2, Headphones, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

const useCases = [
  {
    icon: Rocket,
    title: "Sales Follow-ups",
    description: "Instantly call new leads, qualify interest, and book meetings for your human sales team."
  },
  {
    icon: Calendar,
    title: "Appointment Reminders",
    description: "Reduce no-shows by automatically calling customers to confirm or reschedule appointments."
  },
  {
    icon: Filter,
    title: "Lead Qualification",
    description: "Automatically handle the first screening call and transfer only hot, qualified leads to human reps."
  },
  {
    icon: Building2,
    title: "Healthcare Calling",
    description: "Securely manage patient communication, appointment reminders, and insurance verification."
  },
  {
    icon: Headphones,
    title: "Customer Support",
    description: "Handle tier-1 support requests, answer FAQs, and direct complex issues to the correct department."
  },
  {
    icon: RefreshCcw,
    title: "Inbound + Outbound Flows",
    description: "Deploy AI for both reactive support and proactive outreach seamlessly within a single platform."
  }
];

const tiers = [
  {
    name: "Starter",
    price: "$0",
    description: "Perfect for testing and building trust on Alexor.",
    features: ["10 Test Calls", "Standard Latency", "Basic Analytics", "1 Active Campaigns"],
    notIncluded: ["Priority Support", "Zero Hallucination LLM"],
    cta: "Get Started",
    popular: false
  },
  {
    name: "Pro",
    price: "$0.05/min",
    description: "The essential package for scaling businesses.",
    features: ["Unlimited Call Minutes", "Ultra-Low Latency", "Advanced Analytics & QA", "Unlimited Active Campaigns", "Priority Support", "Zero Hallucination LLM"],
    cta: "Start Free Trial",
    popular: true
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "Dedicated resources for global, high-volume operations.",
    features: ["Unlimited Call Minutes", "Dedicated Infrastructure", "Custom Integrations", "White-Label Option", "24/7/365 Support", "Custom LLMs"],
    cta: "Contact Sales",
    popular: false
  }
];

export function MoreSections() {
  return (
    <>
      {/* Use Cases Section */}
      <section id="use-cases" className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">
              Where <span className="text-primary">Alexor</span> Excels: AI Calling Use Cases
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {useCases.map((useCase, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-8 rounded-3xl group border-l-4 border-l-primary/50"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                  <useCase.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 font-display">{useCase.title}</h3>
                <p className="text-white/60 leading-relaxed">
                  {useCase.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 relative bg-black/20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">
              Transparent Pricing
            </h2>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-stretch">
            {tiers.map((tier, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: tier.popular ? 1.05 : 1 }}
                viewport={{ once: true }}
                className={`relative flex flex-col p-8 rounded-[2.5rem] glass-card ${tier.popular ? "border-primary shadow-[0_0_40px_rgba(124,58,237,0.2)] z-10" : "border-white/10"
                  }`}
              >
                {tier.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-white text-xs font-bold rounded-full uppercase tracking-widest">
                    Most Popular
                  </div>
                )}

                <div className="text-center mb-8">
                  <h3 className="text-2xl font-display font-bold text-white mb-2">{tier.name}</h3>
                  <div className="text-4xl md:text-5xl font-bold text-white mb-4">{tier.price}</div>
                  <p className="text-white/50 text-sm">{tier.description}</p>
                </div>

                <div className="flex-1 space-y-4 mb-8">
                  {tier.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      <span className="text-sm text-white/80">{feature}</span>
                    </div>
                  ))}
                  {tier.notIncluded?.map((feature, i) => (
                    <div key={i} className="flex items-center gap-3 opacity-40">
                      <div className="flex-shrink-0 w-5 h-5 rounded-full bg-white/10 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
                      </div>
                      <span className="text-sm text-white/80 line-through">{feature}</span>
                    </div>
                  ))}
                </div>

                <a href="#book-call" className="w-full">
                  <Button
                    className={`w-full h-12 rounded-full font-bold transition-all ${tier.popular
                        ? "bg-primary hover:bg-primary/80 text-white shadow-lg shadow-primary/25"
                        : "bg-white/10 hover:bg-white/20 text-white border border-white/10"
                      }`}
                  >
                    {tier.cta}
                  </Button>
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Book a Call CTA Section */}
      <section id="book-call" className="py-24 relative">
        <div className="max-w-5xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-[3rem] p-12 md:p-16 text-center relative overflow-hidden"
          >
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5 pointer-events-none" />

            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-8 leading-tight">
                We will guide you through each step of your business calling AI transformation.
              </h2>

              <motion.a
                href="https://calendly.com/hello-agentox/30min"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-block"
              >
                <Button
                  className="bg-primary hover:bg-primary/80 text-white px-12 py-6 h-auto text-lg font-bold rounded-full shadow-2xl shadow-primary/30 transition-all"
                >
                  Book a Call
                </Button>
              </motion.a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
