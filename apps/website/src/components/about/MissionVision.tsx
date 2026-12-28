import { motion } from 'framer-motion';
import { Lightbulb, Target } from 'lucide-react';
import { about } from '@/content/about';

const cards = [
  { heading: 'Our Vision', text: about.vision, Icon: Lightbulb, tint: 'bg-blue-100', border: 'border-blue-100', badge: 'bg-blue-600 shadow-blue-600/30', tilt: '-rotate-3 group-hover:-rotate-2', from: -50 },
  { heading: 'Our Mission', text: about.mission, Icon: Target, tint: 'bg-orange-100', border: 'border-orange-100', badge: 'bg-orange-500 shadow-orange-500/30', tilt: 'rotate-3 group-hover:rotate-2', from: 50 },
] as const;

export default function MissionVision() {
  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-stretch">
          {cards.map(({ heading, text, Icon, tint, border, badge, tilt, from }, index) => (
            <motion.div
              key={heading}
              initial={{ opacity: 0, x: from }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="relative group"
            >
              <div className={`absolute inset-0 ${tint} rounded-3xl transform ${tilt} transition-transform duration-300`} />
              <div className={`relative h-full bg-white p-8 md:p-12 rounded-3xl shadow-xl border ${border}`}>
                <div className={`w-14 h-14 ${badge} rounded-2xl flex items-center justify-center mb-6 shadow-lg`}>
                  <Icon className="w-8 h-8 text-white" aria-hidden="true" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">{heading}</h2>
                <p className="text-lg text-gray-600 leading-relaxed">{text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
