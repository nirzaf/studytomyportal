import { motion } from 'framer-motion';
import { Users, BookOpen, Globe2, ShieldCheck, Clock, Zap, Target } from 'lucide-react';

const features = [
  {
    icon: Users,
    title: 'Expert Mentors',
    description: 'Learn from top-tier tutors selected through a rigorous vetting process.',
    color: 'bg-orange-500'
  },
  {
    icon: Target,
    title: 'Personalized Plans',
    description: 'Curriculum tailored specifically to your learning style and goals.',
    color: 'bg-blue-500'
  },
  {
    icon: Globe2,
    title: 'Global Community',
    description: 'Connect with educators and peers from diverse backgrounds worldwide.',
    color: 'bg-green-500'
  },
  {
    icon: ShieldCheck,
    title: 'Verified Quality',
    description: 'Consistent high standards monitored through regular feedback loops.',
    color: 'bg-purple-500'
  },
  {
    icon: Clock,
    title: 'Flexible Schedule',
    description: 'Book sessions that fit your lifestyle, anytime, anywhere.',
    color: 'bg-red-500'
  },
  {
    icon: Zap,
    title: 'Interactive Learning',
    description: 'Engage with dynamic tools and real-time collaboration features.',
    color: 'bg-yellow-500'
  }
];

export default function KeyFeatures() {
  return (
    <section className="py-20 bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose Studytomy?</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We combine technology with human connection to deliver an unmatched educational experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group"
            >
              <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-md`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
