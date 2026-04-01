import { collection, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../firebase';

const initialPhysios = [
  {
    name: "Dr. Sarah Johnson",
    specialization: "Sports Injury Specialist",
    phone: "+1 (555) 111-2222",
    working_days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    working_hours: { start: "09:00", end: "17:00" },
    is_active: true
  },
  {
    name: "Dr. Michael Chen",
    specialization: "Neurological Rehabilitation",
    phone: "+1 (555) 333-4444",
    working_days: ["Monday", "Wednesday", "Friday"],
    working_hours: { start: "10:00", end: "18:00" },
    is_active: true
  },
  {
    name: "Dr. Emily Davis",
    specialization: "Pediatric Physiotherapy",
    phone: "+1 (555) 555-6666",
    working_days: ["Tuesday", "Thursday", "Saturday"],
    working_hours: { start: "09:00", end: "15:00" },
    is_active: true
  }
];

export async function seedPhysios() {
  const snapshot = await getDocs(collection(db, 'physios'));
  if (snapshot.empty) {
    console.log("Seeding initial physios...");
    for (const p of initialPhysios) {
      await addDoc(collection(db, 'physios'), p);
    }
  }
}
