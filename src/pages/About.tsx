import { CheckCircle2, Award, Heart, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import Logo from '../components/Logo';

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-24">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center mb-32">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl lg:text-6xl font-bold text-slate-900 mb-8 tracking-tight">Dedicated to Your <span className="text-primary-600 italic">Well-being</span></h1>
          <p className="text-lg text-slate-600 mb-8 leading-relaxed">
            Founded in 2023, Rewake Physio & Rehab has been at the forefront of providing exceptional physiotherapy services. Our mission is to empower individuals to achieve their physical potential through evidence-based practices and compassionate care.
          </p>
          <div className="space-y-6">
            {[
              { icon: Award, title: 'Certified Professionals', desc: 'Our team consists of highly trained and certified physios.' },
              { icon: Heart, title: 'Patient-Centered Care', desc: 'We tailor every treatment plan to meet your specific needs and goals.' },
              { icon: ShieldCheck, title: 'Safe Environment', desc: 'We maintain the highest standards of hygiene and safety in our clinic.' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-start space-x-4">
                <div className="bg-primary-50 p-3 rounded-xl">
                  <item.icon className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">{item.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative"
        >
          <div className="aspect-video rounded-3xl overflow-hidden shadow-2xl bg-primary-50 flex items-center justify-center">
            <img
              src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80"
              alt="Our Welcoming Clinic"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -bottom-10 -right-10 bg-white p-10 rounded-3xl shadow-xl border border-slate-100 hidden sm:block max-w-xs">
            <div className="flex items-center space-x-4 mb-4">
              <div className="bg-primary-100 p-3 rounded-full">
                <Logo className="h-6 w-6 text-primary-600" />
              </div>
              <h4 className="font-bold text-slate-900">Our Vision</h4>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed italic">
              "To be the leading provider of innovative physiotherapy services, helping our community live pain-free and active lives."
            </p>
          </div>
        </motion.div>
      </div>

      {/* Stats Section */}
      <section className="bg-slate-900 text-white p-16 rounded-[3rem] shadow-2xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          {[
            { label: 'Years Experience', value: '3+' },
            { label: 'Happy Patients', value: '2k+' },
            { label: 'Expert Physios', value: '10+' },
            { label: 'Awards Won', value: '5+' },
          ].map((stat, idx) => (
            <div key={idx}>
              <p className="text-4xl lg:text-6xl font-bold text-primary-400 mb-2">{stat.value}</p>
              <p className="text-sm text-slate-400 font-medium uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
