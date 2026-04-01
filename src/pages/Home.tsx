import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Users, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-white py-24 lg:py-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl lg:text-7xl font-bold text-slate-900 leading-tight mb-6 tracking-tight">
                Expert Care for Your <span className="text-primary-600 italic">Recovery</span>
              </h1>
              <p className="text-lg text-slate-600 mb-10 leading-relaxed max-w-lg">
                Personalized physiotherapy sessions designed to help you regain strength, mobility, and confidence. Book your session today with our expert physios.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/book"
                  className="bg-primary-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-primary-700 transition-all flex items-center justify-center group"
                >
                  Book Appointment
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/about"
                  className="bg-white border border-slate-200 text-slate-900 px-8 py-4 rounded-full text-lg font-semibold hover:bg-slate-50 transition-all text-center"
                >
                  Learn More
                </Link>
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl bg-primary-50 flex items-center justify-center">
                <img
                  src="https://images.unsplash.com/photo-1576091160550-2173bdd99802?auto=format&fit=crop&w=1200&q=80"
                  alt="Professional Physiotherapy Session"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl border border-slate-100 hidden sm:block">
                <div className="flex items-center space-x-4">
                  <div className="bg-primary-100 p-3 rounded-full">
                    <CheckCircle2 className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">100% Recovery Rate</p>
                    <p className="text-xs text-slate-500">Based on patient feedback</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        {/* Background Accents */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-primary-50 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-blue-50 rounded-full blur-3xl opacity-50"></div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">Why Choose Rewake Physio & Rehab?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">We provide professional care with a focus on long-term health and wellness.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Clock, title: 'Flexible Slots', desc: 'Book sessions at your convenience with our dynamic slot system.' },
              { icon: Users, title: 'Expert Team', desc: 'Our certified physios have years of experience in specialized care.' },
              { icon: Calendar, title: 'Easy Booking', desc: 'Simple 3-step booking process without any mandatory registration.' },
            ].map((feature, idx) => (
              <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className="bg-primary-50 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                  <feature.icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 tracking-tight">Ready to Start Your Recovery Journey?</h2>
          <Link
            to="/book"
            className="inline-block bg-white text-primary-600 px-10 py-4 rounded-full text-lg font-bold hover:bg-slate-50 transition-all shadow-lg"
          >
            Book Your First Session Now
          </Link>
        </div>
      </section>
    </div>
  );
}
