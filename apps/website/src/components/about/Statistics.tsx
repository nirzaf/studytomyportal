import { motion } from 'framer-motion';

const stats = [
  { value: '1000+', label: 'Students Empowered', color: 'text-orange-500' },
  { value: '50+', label: 'Expert Tutors', color: 'text-blue-500' },
  { value: '10k+', label: 'Hours Taught', color: 'text-green-500' },
  { value: '98%', label: 'Satisfaction Rate', color: 'text-purple-500' },
];

export default function Statistics() {
  return (
    <section className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-white rounded-3xl shadow-2xl p-12 md:p-16 border border-gray-100">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className={`text-4xl md:text-5xl font-extrabold ${stat.color} mb-2 tracking-tight`}>
                  {stat.value}
                </div>
                <div className="text-gray-600 font-medium text-sm md:text-base uppercase tracking-wide">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
