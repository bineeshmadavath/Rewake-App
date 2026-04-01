import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Physio } from '../types';
import { User, Phone, Calendar, Clock, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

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
    <div className="max-w-7xl mx-auto px-4 py-24">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">Our Expert Physios</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">Meet our certified professionals dedicated to your recovery and well-being.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-12 w-12 text-primary-600 animate-spin" />
        </div>
      ) : physios.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-slate-400">No physios found. Please check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {physios.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all group"
            >
              <div className="h-24 w-24 rounded-3xl overflow-hidden mb-8 group-hover:scale-105 transition-transform bg-slate-100 flex items-center justify-center">
                <img
                  src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=256&q=80"
                  alt={p.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">{p.name}</h3>
              <p className="text-primary-600 font-semibold mb-8">{p.specialization}</p>
              
              <div className="space-y-4 text-sm text-slate-600">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 mr-4 text-slate-400" />
                  <span>{p.working_days.join(', ')}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-5 w-5 mr-4 text-slate-400" />
                  <span>{p.working_hours.start} - {p.working_hours.end}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
