import { Phone, Mail, MapPin, Send, Loader2 } from 'lucide-react';
import React, { useState } from 'react';

const inputStyles =
  'w-full px-4 py-3 rounded-xl border border-ink-200 bg-white text-ink-900 placeholder:text-ink-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all';

export default function Contact() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className="bg-white p-12 rounded-[2rem] shadow-xl border border-ink-100">
          <div className="bg-primary-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
            <Send className="h-9 w-9 text-primary-700" />
          </div>
          <h2 className="font-display text-3xl font-semibold text-ink-900 mb-4">Message sent!</h2>
          <p className="text-ink-500 mb-8 leading-relaxed">
            Thank you for reaching out. Our team will get back to you within 24 hours.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            className="bg-primary-700 text-white px-8 py-3 rounded-full font-bold hover:bg-primary-800 transition-all"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <div className="text-center mb-14">
        <p className="text-xs font-bold text-primary-700 uppercase tracking-widest mb-3">Contact</p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold text-ink-900 mb-4">Get in touch</h1>
        <p className="text-ink-500 max-w-2xl mx-auto">
          Have questions? We're here to help you on your recovery journey.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Info */}
        <div className="lg:col-span-1 space-y-5">
          {[
            { icon: Phone, title: 'Call Us', value: '+91 90746 34870', href: 'tel:+919074634870', desc: 'Mon–Sat from 9am to 5pm' },
            { icon: Mail, title: 'Email Us', value: 'rewakephysiotherapy@gmail.com', href: 'mailto:rewakephysiotherapy@gmail.com', desc: 'We reply within 24 hours' },
            { icon: MapPin, title: 'Visit Us', value: 'Highschool Padi, Melattur Road', href: undefined, desc: 'Pandikkad, PIN 676521, Kerala' },
          ].map((item) => (
            <div key={item.title} className="bg-white p-7 rounded-2xl border border-ink-100 hover:border-primary-300 transition-all flex items-start gap-4">
              <div className="bg-primary-50 w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
                <item.icon className="h-6 w-6 text-primary-700" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-ink-900 mb-0.5">{item.title}</h3>
                {item.href ? (
                  <a href={item.href} className="text-primary-700 font-bold hover:text-primary-600 transition-colors break-words block">
                    {item.value}
                  </a>
                ) : (
                  <p className="text-primary-700 font-bold break-words">{item.value}</p>
                )}
                <p className="text-ink-400 text-sm mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white p-8 md:p-10 rounded-2xl border border-ink-100 shadow-sm space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-bold text-ink-700 mb-2">Full Name</label>
                <input id="contact-name" required type="text" placeholder="Your name" className={inputStyles} />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-sm font-bold text-ink-700 mb-2">Email Address</label>
                <input id="contact-email" required type="email" placeholder="you@example.com" className={inputStyles} />
              </div>
            </div>
            <div>
              <label htmlFor="contact-subject" className="block text-sm font-bold text-ink-700 mb-2">Subject</label>
              <input id="contact-subject" required type="text" placeholder="How can we help?" className={inputStyles} />
            </div>
            <div>
              <label htmlFor="contact-message" className="block text-sm font-bold text-ink-700 mb-2">Message</label>
              <textarea id="contact-message" required rows={5} placeholder="Write your message here..." className={inputStyles} />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-700 text-white px-10 py-4 rounded-full font-bold hover:bg-primary-800 active:scale-[0.99] transition-all shadow-lg shadow-primary-200 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (<><Send className="h-4 w-4" /> Send Message</>)}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
