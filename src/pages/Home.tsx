import { Link } from 'react-router-dom';
import {
  ArrowRight, Star, Clock, Users, CalendarCheck, Phone, Quote,
  Activity, HeartPulse, Bone, Baby, Accessibility, Dumbbell,
} from 'lucide-react';
import { motion } from 'motion/react';

const services = [
  { icon: Dumbbell, title: 'Sports Injury Rehab', desc: 'Get back in the game with targeted recovery programs for athletes.' },
  { icon: Bone, title: 'Post-Surgery Recovery', desc: 'Structured rehabilitation to rebuild strength and mobility safely.' },
  { icon: Activity, title: 'Chronic Pain Management', desc: 'Long-term relief for back, neck, and joint pain through guided therapy.' },
  { icon: Baby, title: 'Pediatric Physiotherapy', desc: 'Gentle, playful therapy supporting healthy development in children.' },
  { icon: Accessibility, title: 'Geriatric Care', desc: 'Keeping seniors mobile, independent, and confident in daily life.' },
  { icon: HeartPulse, title: 'Neuro Rehabilitation', desc: 'Specialized care for stroke recovery and neurological conditions.' },
];

// PLACEHOLDER testimonials — replace with real Google reviews from the
// clinic's business profile (name, rating, text).
const testimonials = [
  {
    name: 'Muhammed S.',
    rating: 5,
    text: 'Excellent treatment and very friendly staff. My back pain improved within a few sessions. Highly recommend Rewake to anyone in Pandikkad.',
    context: 'Back pain treatment',
  },
  {
    name: 'Fathima R.',
    rating: 5,
    text: 'Very professional physios who take time to explain everything. The exercises they gave me made a real difference after my knee surgery.',
    context: 'Post-surgery recovery',
  },
  {
    name: 'Anoop K.',
    rating: 5,
    text: 'Clean facility, easy booking, and genuine care. My father is walking comfortably again after his sessions here. Thank you Rewake team!',
    context: 'Geriatric care',
  },
];

const steps = [
  { num: '1', title: 'Pick a date & physio', desc: 'Choose a day that suits you and your preferred therapist — or let us assign one.' },
  { num: '2', title: 'Choose a time slot', desc: 'See real-time availability and grab a slot that fits your schedule.' },
  { num: '3', title: 'Confirm your details', desc: 'Just your name and phone number — no account or registration needed.' },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative py-16 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 bg-primary-50 text-primary-800 border border-primary-100 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
                <span className="h-2 w-2 rounded-full bg-primary-500 animate-pulse" />
                Now accepting new patients
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-ink-900 leading-[1.1] mb-6">
                Move better. <br />
                Live <span className="text-primary-700 italic">pain-free</span>.
              </h1>
              <p className="text-lg text-ink-500 mb-8 leading-relaxed max-w-lg">
                Personalized physiotherapy in Pandikkad, Kerala. Book a session with our
                certified physios in under a minute — no registration required.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mb-10">
                <Link
                  to="/book"
                  className="bg-primary-700 text-white px-8 py-4 rounded-full text-base font-bold hover:bg-primary-800 active:scale-[0.98] transition-all flex items-center justify-center group shadow-lg shadow-primary-200"
                >
                  Book an Appointment
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href="tel:+919074634870"
                  className="bg-white border border-ink-200 text-ink-800 px-8 py-4 rounded-full text-base font-bold hover:border-primary-400 hover:text-primary-800 transition-all flex items-center justify-center gap-2"
                >
                  <Phone className="h-4 w-4" />
                  Call the Clinic
                </a>
              </div>

              {/* Trust row */}
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                  </div>
                  <span className="font-bold text-ink-800">Loved by patients</span>
                </div>
                <div className="text-ink-500"><span className="font-bold text-ink-800">2,000+</span> sessions delivered</div>
                <div className="text-ink-500">Open <span className="font-bold text-ink-800">Mon–Sat, 9am–5pm</span></div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="relative"
            >
              <div className="aspect-[4/3] lg:aspect-square rounded-[2rem] overflow-hidden shadow-2xl shadow-ink-200/60">
                <img
                  src="/hero-physio.jpg"
                  alt="Physiotherapist guiding a patient through recovery exercises"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-5 -left-5 bg-white p-5 rounded-2xl shadow-xl border border-ink-50 hidden sm:flex items-center gap-4">
                <div className="bg-primary-100 p-3 rounded-full">
                  <CalendarCheck className="h-6 w-6 text-primary-700" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-ink-900">Same-week slots</p>
                  <p className="text-xs text-ink-400">Book up to 7 days ahead</p>
                </div>
              </div>
              <div className="absolute -top-4 -right-4 bg-white px-5 py-3 rounded-2xl shadow-xl border border-ink-50 hidden lg:flex items-center gap-3">
                <Users className="h-5 w-5 text-primary-700" />
                <p className="text-sm font-bold text-ink-900">10+ certified physios</p>
              </div>
            </motion.div>
          </div>
        </div>
        {/* Background accents */}
        <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/3 w-[32rem] h-[32rem] bg-primary-100/60 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-primary-200/40 rounded-full blur-3xl pointer-events-none" />
      </section>

      {/* Services */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-xs font-bold text-primary-700 uppercase tracking-widest mb-3">What we treat</p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-ink-900 mb-4">
              Care for every kind of recovery
            </h2>
            <p className="text-ink-500 max-w-2xl mx-auto">
              From sports injuries to chronic pain, our physios build a treatment plan around you.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => (
              <div
                key={s.title}
                className="bg-paper p-7 rounded-2xl border border-ink-100 hover:border-primary-300 hover:shadow-lg hover:shadow-primary-100/50 transition-all group"
              >
                <div className="bg-white border border-ink-100 group-hover:bg-primary-700 group-hover:border-primary-700 w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-colors">
                  <s.icon className="h-6 w-6 text-primary-700 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-lg font-extrabold text-ink-900 mb-2">{s.title}</h3>
                <p className="text-sm text-ink-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-xs font-bold text-primary-700 uppercase tracking-widest mb-3">How it works</p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-ink-900 mb-4">
              Booked in three simple steps
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {steps.map((step, idx) => (
              <div key={step.num} className="relative bg-white p-8 rounded-2xl border border-ink-100 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <span className="flex items-center justify-center h-11 w-11 rounded-full bg-primary-700 text-white font-display font-bold text-lg shrink-0">
                    {step.num}
                  </span>
                  {idx < steps.length - 1 && (
                    <ArrowRight className="h-5 w-5 text-ink-200 hidden md:block absolute -right-5 top-1/2 -translate-y-1/2 z-10" />
                  )}
                  <h3 className="font-extrabold text-ink-900">{step.title}</h3>
                </div>
                <p className="text-sm text-ink-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 text-primary-800 font-bold hover:text-primary-600 transition-colors"
            >
              Start your booking <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why us — stats band */}
      <section className="py-20 bg-ink-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-xs font-bold text-primary-300 uppercase tracking-widest mb-3">Why Rewake</p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mb-5">
                Trusted care, close to home
              </h2>
              <p className="text-ink-200 leading-relaxed mb-8 max-w-lg">
                Our certified team combines evidence-based treatment with genuine, personal
                attention — so every session moves you closer to full recovery.
              </p>
              <ul className="space-y-4">
                {[
                  { icon: Users, text: 'Certified, experienced physiotherapists' },
                  { icon: Clock, text: 'Flexible 90-minute sessions, Mon–Sat' },
                  { icon: CalendarCheck, text: 'Instant online booking — no sign-up needed' },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 text-white">
                    <span className="bg-primary-700/40 border border-primary-600/40 p-2 rounded-lg">
                      <Icon className="h-4 w-4 text-primary-300" />
                    </span>
                    <span className="text-sm font-semibold">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-5">
              {[
                { label: 'Years of Experience', value: '3+' },
                { label: 'Happy Patients', value: '2k+' },
                { label: 'Expert Physios', value: '10+' },
                { label: 'Recovery Programs', value: '15+' },
              ].map((stat) => (
                <div key={stat.label} className="bg-ink-800/70 border border-ink-700 rounded-2xl p-7 text-center">
                  <p className="font-display text-4xl lg:text-5xl font-semibold text-primary-300 mb-2">{stat.value}</p>
                  <p className="text-xs text-ink-300 font-semibold uppercase tracking-wider">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-xs font-bold text-primary-700 uppercase tracking-widest mb-3">Testimonials</p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-ink-900 mb-4">
              What our patients say
            </h2>
            <div className="flex items-center justify-center gap-2">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-5 w-5 fill-current" />)}
              </div>
              <span className="text-sm font-bold text-ink-700">Rated 5.0 on Google Reviews</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <figure
                key={t.name}
                className="bg-paper p-8 rounded-2xl border border-ink-100 flex flex-col"
              >
                <Quote className="h-8 w-8 text-primary-200 mb-4" aria-hidden="true" />
                <blockquote className="text-ink-700 leading-relaxed mb-6 flex-grow">
                  "{t.text}"
                </blockquote>
                <figcaption className="flex items-center gap-3 pt-5 border-t border-ink-100">
                  <span className="h-11 w-11 rounded-full bg-primary-700 text-white flex items-center justify-center text-sm font-bold shrink-0">
                    {t.name.split(' ').map(w => w[0]).join('')}
                  </span>
                  <div>
                    <p className="font-extrabold text-ink-900 text-sm">{t.name}</p>
                    <p className="text-xs text-ink-400">{t.context}</p>
                  </div>
                  <div className="flex text-amber-400 ml-auto">
                    {[...Array(t.rating)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-primary-700 rounded-[2rem] px-8 py-14 md:p-16 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/30 rounded-full blur-3xl pointer-events-none" />
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-white mb-4 relative">
              Ready to start feeling better?
            </h2>
            <p className="text-primary-100 mb-8 max-w-md mx-auto relative">
              Your first session is one minute away. Pick a slot that works for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center relative">
              <Link
                to="/book"
                className="bg-white text-primary-800 px-9 py-4 rounded-full text-base font-bold hover:bg-primary-50 active:scale-[0.98] transition-all shadow-lg"
              >
                Book Your Session
              </Link>
              <a
                href="tel:+919074634870"
                className="border border-primary-400 text-white px-9 py-4 rounded-full text-base font-bold hover:bg-primary-600 transition-all flex items-center justify-center gap-2"
              >
                <Phone className="h-4 w-4" /> +91 90746 34870
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
