import { motion } from 'framer-motion';
import { Target, Lightbulb, ArrowRight } from 'lucide-react';

export default function MissionVision() {
  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          {/* Mission */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-orange-100 rounded-3xl transform rotate-3 group-hover:rotate-2 transition-transform duration-300" />
            <div className="relative bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-orange-100">
              <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-orange-500/30">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-6">
                To democratize access to high-quality education through clear lessons, practice and AI-assisted learning. We strive to create personalized learning environments where every student can thrive, ask questions without fear, and achieve their academic dreams.
              </p>
              <div className="flex items-center text-orange-600 font-semibold group-hover:gap-2 transition-all cursor-default">
                <span>Driving Excellence</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </div>
          </motion.div>

          {/* Vision */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative group mt-8 lg:mt-0"
          >
            <div className="absolute inset-0 bg-blue-100 rounded-3xl transform -rotate-3 group-hover:-rotate-2 transition-transform duration-300" />
            <div className="relative bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-blue-100">
              <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-600/30">
                <Lightbulb className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Vision</h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-6">
                To be the global standard for personalized online education, fostering a community where knowledge has no borders. We envision a future where every student has the tools and guidance to unlock their full potential and shape a better tomorrow.
              </p>
              <div className="flex items-center text-blue-600 font-semibold group-hover:gap-2 transition-all cursor-default">
                <span>Inspiring Future</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
