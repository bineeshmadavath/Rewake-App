import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Physio } from '../types';
import { Calendar, Clock, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export default function Physios() {
  const [physios, setPhysios] = useState<Physio[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPhysios = async () => {
      const q = query(collection(db, 'physios'), where('is_active', '==', true));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Physio));
      setPhysios(data);
      setLoading(false);
    };
    fetchPhysios();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
      <div className="text-center mb-14">
        <p className="text-xs font-bold text-primary-700 uppercase tracking-widest mb-3">Our team</p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold text-ink-900 mb-4">
          Meet your physios
        </h1>
        <p className="text-ink-500 max-w-2xl mx-auto">
          Certified professionals dedicated to your recovery and well-being.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-10 w-10 text-primary-600 animate-spin" />
        </div>
      ) : physios.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-2xl border border-ink-100">
          <p className="text-ink-400">No physios found. Please check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {physios.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="bg-white p-8 rounded-2xl border border-ink-100 hover:border-primary-300 hover:shadow-xl hover:shadow-primary-100/50 transition-all flex flex-col"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="h-16 w-16 rounded-2xl bg-primary-700 text-white flex items-center justify-center font-display text-xl font-semibold shrink-0">
                  {initials(p.name)}
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-ink-900">{p.name}</h3>
                  <p className="text-sm text-primary-700 font-bold">{p.specialization}</p>
                </div>
              </div>

              <div className="space-y-3 text-sm text-ink-600 mb-8">
                <div className="flex items-start gap-3">
                  <Calendar className="h-4.5 w-4.5 text-ink-300 shrink-0 mt-0.5" />
                  <span>{p.working_days.join(', ')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-4.5 w-4.5 text-ink-300 shrink-0" />
                  <span>{p.working_hours.start} – {p.working_hours.end}</span>
                </div>
              </div>

              <Link
                to="/book"
                className="mt-auto inline-flex items-center justify-center gap-2 bg-primary-50 text-primary-800 border border-primary-100 px-5 py-3 rounded-full text-sm font-bold hover:bg-primary-700 hover:text-white hover:border-primary-700 transition-all group"
              >
                Book a session
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
