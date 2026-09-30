import { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Physio } from '../types';
import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Card, SectionHeader } from '../components/ui';
import PhysioCard from '../components/PhysioCard';
import { motionTokens } from '../lib/motion';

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
      <SectionHeader
        as="h1"
        size="page"
        eyebrow="Our team"
        title="Meet your physios"
        subtitle="Certified professionals dedicated to your recovery and well-being."
      />

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-10 w-10 text-primary-600 animate-spin" />
        </div>
      ) : physios.length === 0 ? (
        <Card className="text-center py-24">
          <p className="text-ink-400">No physios found. Please check back later.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {physios.map((p, idx) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...motionTokens.enter, delay: idx * motionTokens.stagger }}
            >
              <PhysioCard physio={p} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
