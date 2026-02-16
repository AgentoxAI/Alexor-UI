import { motion } from "framer-motion";
import { Bot, Brain, Globe, Lock, Workflow, Zap } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Ultra-Low Latency",
    description: "Real-time, human-like response speed eliminates awkward pauses and ensures fluid conversations."
  },
  {
    icon: Workflow,
    title: "Zero Hallucinations",
    description: "Our custom LLM framework ensures factual, controlled replies, maintaining brand accuracy and trust."
  },
  {
    icon: Globe,
    title: "Cost 10x Lower",
    description: "Dramatically lower your operational expenditure compared to hiring, training, and retaining human reps."
  },
  {
    icon: Bot,
    title: "Unlimited Parallel Calls",
    description: "Deploy infinite dialers running simultaneously 24/7/365. Scale instantly with zero limits."
  },
  {
    icon: Lock,
    title: "Fully Automated Workflow",
    description: "No agent breaks, no sick days, no downtime. Your campaigns run flawlessly around the clock."
  },
  {
    icon: Zap,
    title: "Deep Integration Power",
    description: "Seamlessly connect with your existing CRM, helpdesk, and marketing automation stack."
  }
];

const integrations = [
  { name: "n8n", logo: "/images/n8n.png" },
  { name: "Make", logo: "/images/make.png" },
  { name: "GoHighLevel", logo: "/images/ghl.png" },
  { name: "Google Calendar", logo: "/images/google-calendar.png" },
  { name: "Calendly", logo: "/images/calendly.png" },
  { name: "Zapier", logo: "/images/zapier.png" },
  { name: "Slack", logo: "/images/slack.png" },
  { name: "HubSpot", logo: "/images/hubspot.png" },
];

export function Features() {
  return (
    <section id="alexorintro" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">
            Why Alexor ?
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-lg">
            Alexor is one-stop shop, you can have all integrations like n8n, make, GHL, calendars and what not under one platform.
          </p>
        </div>

        {/* Integration Platforms Bar */}
        <div className="mb-16 relative overflow-hidden">
          <div className="glass-card rounded-3xl p-8">
            <h3 className="text-xl font-bold text-white mb-6 text-center font-display">
              Seamlessly Integrates With
            </h3>
            <div className="relative overflow-hidden">
              <motion.div
                className="flex gap-8"
                animate={{
                  x: [0, -1000],
                }}
                transition={{
                  x: {
                    repeat: Infinity,
                    repeatType: "loop",
                    duration: 20,
                    ease: "linear",
                  },
                }}
              >
                {/* First set of logos */}
                {integrations.map((integration, index) => (
                  <div
                    key={`first-${index}`}
                    className="flex-shrink-0 w-24 h-24 bg-white/10 rounded-2xl p-4 flex items-center justify-center backdrop-blur-sm hover:bg-white/20 transition-all duration-300 group"
                  >
                    <img
                      src={integration.logo}
                      alt={integration.name}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                ))}
                {/* Duplicate set for seamless loop */}
                {integrations.map((integration, index) => (
                  <div
                    key={`second-${index}`}
                    className="flex-shrink-0 w-24 h-24 bg-white/10 rounded-2xl p-4 flex items-center justify-center backdrop-blur-sm hover:bg-white/20 transition-all duration-300 group"
                  >
                    <img
                      src={integration.logo}
                      alt={integration.name}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-8 rounded-3xl group"
            >
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300">
                <feature.icon className="w-6 h-6 text-white group-hover:text-primary transition-colors" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 font-display">{feature.title}</h3>
              <p className="text-white/60 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
