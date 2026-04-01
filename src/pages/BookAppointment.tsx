import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, updateDoc, doc, serverTimestamp, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Physio, Slot } from '../types';
import { getNext7Days, generateSlots } from '../lib/slotUtils';
import { format } from 'date-fns';
import { CheckCircle2, Calendar, User, Phone, ClipboardList, Clock, ArrowRight, Loader2, Users } from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function BookAppointment() {
  const [step, setStep] = useState(1);
  const [physios, setPhysios] = useState<Physio[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [selectedPhysio, setSelectedPhysio] = useState<string>('any');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [loading, setLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const [formData, setFormData] = useState({
    patient_name: '',
    patient_phone: '',
    ailment: '',
    notes: '',
  });

  const next7Days = getNext7Days();

  useEffect(() => {
    const fetchPhysios = async () => {
      try {
        const q = query(collection(db, 'physios'), where('is_active', '==', true));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Physio));
        setPhysios(data);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'physios');
      }
    };
    fetchPhysios();
  }, []);

  useEffect(() => {
    const fetchSlots = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'slots'), where('date', '==', selectedDate));
        const snapshot = await getDocs(q);
        let existingSlots = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Slot));

        if (existingSlots.length === 0) {
          // Auto-generate slots if none exist for this date
          const activeCount = physios.length;
          if (activeCount > 0) {
            const generated = generateSlots(selectedDate, '09:00', '17:00', 90, activeCount);
            setSlots(generated as Slot[]);
          }
        } else {
          setSlots(existingSlots);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'slots');
      } finally {
        setLoading(false);
      }
    };

    if (physios.length > 0) {
      fetchSlots();
    }
  }, [selectedDate, physios]);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;

    setLoading(true);
    try {
      // 1. Save Booking
      const bookingData = {
        ...formData,
        physio_id: selectedPhysio,
        slot_id: selectedSlot.id || 'generated',
        date: selectedDate,
        start_time: selectedSlot.start_time,
        end_time: selectedSlot.end_time,
        status: 'confirmed',
        created_at: new Date().toISOString(),
      };

      await addDoc(collection(db, 'bookings'), bookingData);
      toast.success('Booking confirmed successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'bookings');
    }

    try {
      // 2. Update Slot Capacity (if slot exists in DB)
      if (selectedSlot.id) {
        const slotRef = doc(db, 'slots', selectedSlot.id);
        const slotSnap = await getDoc(slotRef);
        if (slotSnap.exists()) {
          const currentData = slotSnap.data();
          await updateDoc(slotRef, {
            available_capacity: Math.max(0, currentData.available_capacity - 1)
          });
        }
      } else {
        // If it was a generated slot, create it in DB with reduced capacity
        await addDoc(collection(db, 'slots'), {
          date: selectedDate,
          start_time: selectedSlot.start_time,
          end_time: selectedSlot.end_time,
          slot_capacity: selectedSlot.slot_capacity,
          available_capacity: selectedSlot.slot_capacity - 1,
          is_blocked: false,
        });
      }

      setBookingSuccess(true);
    } catch (error) {
      console.error("Booking error:", error);
      if (error instanceof Error && error.message.includes('insufficient permissions')) {
        handleFirestoreError(error, OperationType.WRITE, 'slots');
      }
      alert("Failed to book appointment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (bookingSuccess) {
    const selectedPhysioName = selectedPhysio === 'any' 
      ? 'Any Available Physio' 
      : physios.find(p => p.id === selectedPhysio)?.name;

    return (
      <div className="max-w-2xl mx-auto px-4 py-24">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-100 text-center">
          <div className="bg-primary-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="h-10 w-10 text-primary-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Booking Confirmed!</h2>
          <p className="text-slate-500 mb-10">Your appointment has been successfully scheduled.</p>
          
          <div className="bg-slate-50 rounded-2xl p-8 text-left mb-10 border border-slate-100">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Appointment Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase mb-1">Patient</p>
                <p className="text-slate-900 font-bold">{formData.patient_name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase mb-1">Phone</p>
                <p className="text-slate-900 font-bold">{formData.patient_phone}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase mb-1">Date</p>
                <p className="text-slate-900 font-bold">{format(new Date(selectedDate), 'EEEE, MMMM do, yyyy')}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase mb-1">Time</p>
                <p className="text-slate-900 font-bold">{selectedSlot?.start_time} - {selectedSlot?.end_time}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase mb-1">Physiotherapist</p>
                <p className="text-slate-900 font-bold">{selectedPhysioName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-semibold uppercase mb-1">Condition</p>
                <p className="text-slate-900 font-bold">{formData.ailment}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto bg-slate-100 text-slate-900 px-8 py-3 rounded-full font-semibold hover:bg-slate-200 transition-all flex items-center justify-center"
            >
              Print Details
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="w-full sm:w-auto bg-primary-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-primary-700 transition-all flex items-center justify-center"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">Book Your Session</h1>
        <p className="text-slate-600">Complete the steps below to schedule your physiotherapy appointment.</p>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center justify-center mb-12">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all",
              step >= s ? "bg-primary-600 text-white" : "bg-slate-200 text-slate-500"
            )}>
              {s}
            </div>
            {s < 3 && <div className={cn("w-16 h-1 bg-slate-200 mx-2", step > s && "bg-primary-600")} />}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Step 1: Date & Therapist */}
        {step === 1 && (
          <div className="p-8 md:p-12">
            <h3 className="text-2xl font-bold text-slate-900 mb-8 flex items-center">
              <Calendar className="mr-3 h-6 w-6 text-primary-600" />
              Select Date & Physio
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-4">Choose Date</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {next7Days.map((day) => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    return (
                      <button
                        key={dateStr}
                        onClick={() => setSelectedDate(dateStr)}
                        className={cn(
                          "p-3 rounded-xl border text-center transition-all",
                          selectedDate === dateStr 
                            ? "bg-primary-600 border-primary-600 text-white shadow-lg" 
                            : "border-slate-200 text-slate-600 hover:border-primary-300"
                        )}
                      >
                        <p className="text-xs font-medium uppercase">{format(day, 'EEE')}</p>
                        <p className="text-lg font-bold">{format(day, 'd')}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-4">Choose Physio</label>
                <div className="space-y-3">
                  <button
                    onClick={() => setSelectedPhysio('any')}
                    className={cn(
                      "w-full p-4 rounded-xl border text-left flex items-center transition-all",
                      selectedPhysio === 'any' 
                        ? "bg-primary-50 border-primary-600 text-primary-900 ring-1 ring-primary-600" 
                        : "border-slate-200 text-slate-600 hover:border-primary-300"
                    )}
                  >
                    <Users className="h-5 w-5 mr-3" />
                    <span className="font-medium">Any Available Physio</span>
                  </button>
                  {physios.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPhysio(p.id)}
                      className={cn(
                        "w-full p-4 rounded-xl border text-left flex items-center transition-all",
                        selectedPhysio === p.id 
                          ? "bg-primary-50 border-primary-600 text-primary-900 ring-1 ring-primary-600" 
                          : "border-slate-200 text-slate-600 hover:border-primary-300"
                      )}
                    >
                      <User className="h-5 w-5 mr-3" />
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.specialization}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-12 flex justify-end">
              <button
                onClick={() => setStep(2)}
                className="bg-primary-600 text-white px-10 py-3 rounded-full font-bold hover:bg-primary-700 transition-all flex items-center group"
              >
                Next Step
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Time Slots */}
        {step === 2 && (
          <div className="p-8 md:p-12">
            <h3 className="text-2xl font-bold text-slate-900 mb-8 flex items-center">
              <Clock className="mr-3 h-6 w-6 text-primary-600" />
              Available Time Slots
            </h3>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 text-primary-600 animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {slots.map((slot, idx) => (
                  <button
                    key={idx}
                    disabled={slot.available_capacity === 0 || slot.is_blocked}
                    onClick={() => setSelectedSlot(slot)}
                    className={cn(
                      "p-6 rounded-2xl border text-center transition-all relative overflow-hidden",
                      selectedSlot?.start_time === slot.start_time 
                        ? "bg-primary-600 border-primary-600 text-white shadow-lg" 
                        : slot.available_capacity === 0 || slot.is_blocked
                          ? "bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed"
                          : "border-slate-200 text-slate-600 hover:border-primary-300"
                    )}
                  >
                    <p className="text-xl font-bold mb-1">{slot.start_time}</p>
                    <p className="text-xs opacity-80">{slot.end_time}</p>
                    <div className="mt-3 text-[10px] font-bold uppercase tracking-wider">
                      {slot.available_capacity > 0 ? `${slot.available_capacity} Slot Left` : 'Fully Booked'}
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="mt-12 flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="text-slate-600 font-bold hover:text-slate-900 px-6 py-3"
              >
                Back
              </button>
              <button
                disabled={!selectedSlot}
                onClick={() => setStep(3)}
                className="bg-primary-600 text-white px-10 py-3 rounded-full font-bold hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center group"
              >
                Next Step
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Patient Details */}
        {step === 3 && (
          <div className="p-8 md:p-12">
            <h3 className="text-2xl font-bold text-slate-900 mb-8 flex items-center">
              <ClipboardList className="mr-3 h-6 w-6 text-primary-600" />
              Patient Details
            </h3>

            <form onSubmit={handleBooking} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                    <input
                      required
                      type="text"
                      placeholder="John Doe"
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                      value={formData.patient_name}
                      onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
                    <input
                      required
                      type="tel"
                      placeholder="+91 9074634870"
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                      value={formData.patient_phone}
                      onChange={(e) => setFormData({ ...formData, patient_phone: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Ailment / Condition</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Lower Back Pain, Sports Injury"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                  value={formData.ailment}
                  onChange={(e) => setFormData({ ...formData, ailment: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Additional Notes (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Any specific details you'd like to share..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mt-8">
                <h4 className="font-bold text-slate-900 mb-3">Booking Summary</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Date</p>
                    <p className="font-semibold text-slate-900">{format(new Date(selectedDate), 'MMMM do, yyyy')}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Time</p>
                    <p className="font-semibold text-slate-900">{selectedSlot?.start_time} - {selectedSlot?.end_time}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Physio</p>
                    <p className="font-semibold text-slate-900">
                      {selectedPhysio === 'any' ? 'Any Available Physio' : physios.find(p => p.id === selectedPhysio)?.name}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-12 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-slate-600 font-bold hover:text-slate-900 px-6 py-3"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-primary-600 text-white px-12 py-4 rounded-full font-bold hover:bg-primary-700 transition-all disabled:opacity-50 flex items-center"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
