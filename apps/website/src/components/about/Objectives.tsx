import { motion } from 'framer-motion';
import { Gauge, BookOpen, FlaskConical, MessageCircleQuestion, ShieldCheck, Target } from 'lucide-react';
import { objectives } from '@/content/about';

const icons = [BookOpen, Target, FlaskConical, ShieldCheck, MessageCircleQuestion, Gauge];
const colors = ['bg-orange-500', 'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 'bg-yellow-500'];

export default function Objectives() {
  return (
    <section className="py-20 bg-gray-50/50" aria-labelledby="objectives-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 id="objectives-heading" className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Our Objectives</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            These are the aims behind every lesson, activity and feature we build.
          </p>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {objectives.map((objective, index) => {
            const Icon = icons[index % icons.length];
            return (
              <motion.li
                key={objective.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100"
              >
                <div className={`w-12 h-12 ${colors[index % colors.length]} rounded-xl flex items-center justify-center mb-6 shadow-md`}>
                  <Icon className="w-6 h-6 text-white" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{objective.title}</h3>
                <p className="text-gray-600 leading-relaxed">{objective.description}</p>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
