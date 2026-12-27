import { motion } from 'framer-motion';
import { Enquiry, PortalLink } from '@/components/marketing/Links';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function CTA() {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-600 to-orange-500">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
          </svg>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center justify-center p-2 bg-white/10 rounded-full backdrop-blur-sm mb-8">
            <Sparkles className="w-5 h-5 text-yellow-300 mr-2" />
            <span className="text-white font-medium">Join our growing community</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Ready to Transform Your Learning Journey?
          </h2>

          <p className="text-xl text-orange-100 mb-10 max-w-2xl mx-auto leading-relaxed">
            Create a free account to browse the courses, or ask us about a subject.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <PortalLink
              to="signup"
              at="about"
              className="w-full sm:w-auto px-8 py-4 bg-white text-orange-600 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:bg-orange-50 transition-all transform hover:-translate-y-1 flex items-center justify-center group"
            >
              Create a free account
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </PortalLink>

            <Enquiry
              at="about"
              className="w-full sm:w-auto px-8 py-4 bg-orange-700/50 text-white border border-orange-400/30 rounded-xl font-bold text-lg hover:bg-orange-700/70 transition-all backdrop-blur-sm flex items-center justify-center"
            >
              Contact us
            </Enquiry>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
