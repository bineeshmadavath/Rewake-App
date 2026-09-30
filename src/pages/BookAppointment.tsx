import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, updateDoc, doc, serverTimestamp, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Physio, Slot } from '../types';
import { getNext7Days, generateSlots } from '../lib/slotUtils';
import { format } from 'date-fns';
import { CheckCircle2, Calendar, User, Phone, ClipboardList, Clock, ArrowRight, ArrowLeft, Loader2, Users, Check, Printer } from 'lucide-react';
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

const stepLabels = [
  { label: 'Date & Physio', icon: Calendar },
  { label: 'Time Slot', icon: Clock },
  { label: 'Your Details', icon: ClipboardList },
];

const inputStyles =
  'w-full px-4 py-3 rounded-xl border border-ink-200 bg-white text-ink-900 placeholder:text-ink-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all';

function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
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
        const existingSlots = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Slot));

        // Always build the full day grid, then overlay any stored slot records
        // so partially-booked days still show every time option. Capacity falls
        // back to 1 so booking keeps working even before physios are seeded.
        const capacity = Math.max(physios.length, 1);
        const generated = generateSlots(selectedDate, '09:00', '17:00', 90, capacity);
        const merged = generated.map(
          gen => existingSlots.find(s => s.start_time === gen.start_time) ?? gen
        );
        // Keep any admin-created slots that fall outside the standard grid
        const extras = existingSlots.filter(
          s => !generated.some(g => g.start_time === s.start_time)
        );
        let all = [...merged, ...extras].sort((a, b) => a.start_time.localeCompare(b.start_time));

        // Hide times that have already passed today
        if (selectedDate === format(new Date(), 'yyyy-MM-dd')) {
          const now = format(new Date(), 'HH:mm');
          all = all.filter(s => s.start_time > now);
        }

        setSlots(all as Slot[]);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'slots');
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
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

  const selectedPhysioName = selectedPhysio === 'any'
    ? 'Any Available Physio'
    : physios.find(p => p.id === selectedPhysio)?.name;

  if (bookingSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20">
        <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl border border-ink-100 text-center">
          <div className="bg-primary-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="h-10 w-10 text-primary-700" />
          </div>
          <h2 className="font-display text-3xl font-semibold text-ink-900 mb-2">You're booked!</h2>
          <p className="text-ink-500 mb-10">Your appointment has been successfully scheduled. See you soon.</p>

          <div className="bg-paper rounded-2xl p-8 text-left mb-10 border border-ink-100">
            <h3 className="text-xs font-bold text-ink-400 uppercase tracking-widest mb-6">Appointment Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
              {[
                { label: 'Patient', value: formData.patient_name },
                { label: 'Phone', value: formData.patient_phone },
                { label: 'Date', value: format(new Date(selectedDate), 'EEEE, MMMM do, yyyy') },
                { label: 'Time', value: `${selectedSlot?.start_time} – ${selectedSlot?.end_time}` },
                { label: 'Physiotherapist', value: selectedPhysioName },
                { label: 'Condition', value: formData.ailment },
              ].map(item => (
                <div key={item.label}>
                  <p className="text-[11px] text-ink-400 font-bold uppercase tracking-wider mb-1">{item.label}</p>
                  <p className="text-ink-900 font-bold">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto bg-white border border-ink-200 text-ink-800 px-8 py-3 rounded-full font-bold hover:bg-ink-50 transition-all flex items-center justify-center gap-2"
            >
              <Printer className="h-4 w-4" />
              Print Details
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="w-full sm:w-auto bg-primary-700 text-white px-8 py-3 rounded-full font-bold hover:bg-primary-800 transition-all"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-14 lg:py-20">
      <div className="mb-10 text-center">
        <p className="text-xs font-bold text-primary-700 uppercase tracking-widest mb-3">Online booking</p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold text-ink-900 mb-4">Book your session</h1>
        <p className="text-ink-500">Three quick steps — no account needed.</p>
      </div>

      {/* Labeled Progress Stepper */}
      <div className="flex items-start justify-center mb-12">
        {stepLabels.map((s, idx) => {
          const stepNum = idx + 1;
          const done = step > stepNum;
          const active = step === stepNum;
          return (
            <div key={s.label} className="flex items-start">
              <div className="flex flex-col items-center w-24 sm:w-28">
                <div className={cn(
                  'w-11 h-11 rounded-full flex items-center justify-center font-bold transition-all border-2',
                  done ? 'bg-primary-700 border-primary-700 text-white'
                    : active ? 'bg-white border-primary-700 text-primary-800 shadow-md shadow-primary-100'
                    : 'bg-white border-ink-200 text-ink-300'
                )}>
                  {done ? <Check className="h-5 w-5" /> : stepNum}
                </div>
                <span className={cn(
                  'mt-2 text-[11px] sm:text-xs font-bold text-center leading-tight',
                  active || done ? 'text-ink-900' : 'text-ink-300'
                )}>
                  {s.label}
                </span>
              </div>
              {stepNum < 3 && (
                <div className={cn(
                  'w-10 sm:w-20 h-0.5 mt-5 rounded-full transition-colors',
                  step > stepNum ? 'bg-primary-600' : 'bg-ink-200'
                )} />
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-[2rem] shadow-xl shadow-ink-100/60 border border-ink-100 overflow-hidden">
        {/* Step 1: Date & Therapist */}
        {step === 1 && (
          <div className="p-6 sm:p-8 md:p-12">
            <h3 className="text-xl md:text-2xl font-extrabold text-ink-900 mb-8 flex items-center">
              <Calendar className="mr-3 h-6 w-6 text-primary-700" />
              When would you like to come in?
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div>
                <label className="block text-sm font-bold text-ink-700 mb-4">Choose a date</label>
                <div className="grid grid-cols-4 gap-2.5">
                  {next7Days.map((day) => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const isToday = dateStr === format(new Date(), 'yyyy-MM-dd');
                    return (
                      <button
                        key={dateStr}
                        onClick={() => { setSelectedDate(dateStr); setSelectedSlot(null); }}
                        className={cn(
                          'py-3 px-1 rounded-xl border-2 text-center transition-all',
                          selectedDate === dateStr
                            ? 'bg-primary-700 border-primary-700 text-white shadow-md shadow-primary-200'
                            : 'border-ink-100 bg-white text-ink-600 hover:border-primary-300'
                        )}
                      >
                        <p className="text-[10px] font-bold uppercase tracking-wide opacity-80">{format(day, 'EEE')}</p>
                        <p className="text-lg font-extrabold leading-tight">{format(day, 'd')}</p>
                        <p className="text-[10px] font-semibold opacity-70">{isToday ? 'Today' : format(day, 'MMM')}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-ink-700 mb-4">Choose a physio</label>
                <div className="space-y-2.5">
                  <button
                    onClick={() => setSelectedPhysio('any')}
                    className={cn(
                      'w-full p-4 rounded-xl border-2 text-left flex items-center transition-all',
                      selectedPhysio === 'any'
                        ? 'bg-primary-50 border-primary-600 text-primary-900'
                        : 'border-ink-100 bg-white text-ink-600 hover:border-primary-300'
                    )}
                  >
                    <span className="h-10 w-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center mr-3 shrink-0">
                      <Users className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-bold">Any available physio</p>
                      <p className="text-xs opacity-70">We'll match you with the best fit</p>
                    </div>
                    {selectedPhysio === 'any' && <Check className="h-5 w-5 text-primary-700 ml-auto" />}
                  </button>
                  {physios.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPhysio(p.id)}
                      className={cn(
                        'w-full p-4 rounded-xl border-2 text-left flex items-center transition-all',
                        selectedPhysio === p.id
                          ? 'bg-primary-50 border-primary-600 text-primary-900'
                          : 'border-ink-100 bg-white text-ink-600 hover:border-primary-300'
                      )}
                    >
                      <span className="h-10 w-10 rounded-full bg-ink-800 text-white flex items-center justify-center mr-3 text-sm font-bold shrink-0">
                        {initials(p.name)}
                      </span>
                      <div>
                        <p className="font-bold">{p.name}</p>
                        <p className="text-xs opacity-70">{p.specialization}</p>
                      </div>
                      {selectedPhysio === p.id && <Check className="h-5 w-5 text-primary-700 ml-auto" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-10 flex justify-end">
              <button
                onClick={() => setStep(2)}
                className="bg-primary-700 text-white px-9 py-3.5 rounded-full font-bold hover:bg-primary-800 active:scale-[0.98] transition-all flex items-center group shadow-lg shadow-primary-200"
              >
                Choose a Time
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Time Slots */}
        {step === 2 && (
          <div className="p-6 sm:p-8 md:p-12">
            <h3 className="text-xl md:text-2xl font-extrabold text-ink-900 mb-2 flex items-center">
              <Clock className="mr-3 h-6 w-6 text-primary-700" />
              Pick a time slot
            </h3>
            <p className="text-sm text-ink-400 mb-8">
              Showing availability for <span className="font-bold text-ink-700">{format(new Date(selectedDate), 'EEEE, MMMM do')}</span>
            </p>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 text-primary-600 animate-spin" />
              </div>
            ) : slots.length === 0 ? (
              <div className="text-center py-12 bg-paper rounded-2xl border border-ink-100">
                <Calendar className="h-10 w-10 text-ink-300 mx-auto mb-4" />
                <p className="font-bold text-ink-700 mb-1">No slots left for this date</p>
                <p className="text-sm text-ink-400 mb-6">Please pick another day, or call us at +91 90746 34870.</p>
                <button
                  onClick={() => setStep(1)}
                  className="bg-primary-700 text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-primary-800 transition-all"
                >
                  Choose Another Date
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {slots.map((slot, idx) => {
                  const unavailable = slot.available_capacity === 0 || slot.is_blocked;
                  const selected = selectedSlot?.start_time === slot.start_time;
                  return (
                    <button
                      key={idx}
                      disabled={unavailable}
                      onClick={() => setSelectedSlot(slot)}
                      className={cn(
                        'p-5 rounded-2xl border-2 text-center transition-all',
                        selected
                          ? 'bg-primary-700 border-primary-700 text-white shadow-lg shadow-primary-200'
                          : unavailable
                            ? 'bg-ink-50 border-ink-50 text-ink-300 cursor-not-allowed'
                            : 'border-ink-100 bg-white text-ink-700 hover:border-primary-400'
                      )}
                    >
                      <p className="text-lg font-extrabold mb-0.5">{slot.start_time}</p>
                      <p className="text-xs opacity-70 mb-2">until {slot.end_time}</p>
                      <span className={cn(
                        'inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full',
                        selected ? 'bg-white/20 text-white'
                          : unavailable ? 'bg-ink-100 text-ink-400'
                          : 'bg-primary-50 text-primary-800'
                      )}>
                        {unavailable ? 'Fully booked' : `${slot.available_capacity} left`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-10 flex justify-between items-center">
              <button
                onClick={() => setStep(1)}
                className="text-ink-500 font-bold hover:text-ink-900 px-4 py-3 flex items-center gap-2 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <button
                disabled={!selectedSlot}
                onClick={() => setStep(3)}
                className="bg-primary-700 text-white px-9 py-3.5 rounded-full font-bold hover:bg-primary-800 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center group shadow-lg shadow-primary-200"
              >
                Your Details
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Patient Details */}
        {step === 3 && (
          <div className="p-6 sm:p-8 md:p-12">
            <h3 className="text-xl md:text-2xl font-extrabold text-ink-900 mb-8 flex items-center">
              <ClipboardList className="mr-3 h-6 w-6 text-primary-700" />
              Almost done — your details
            </h3>

            {/* Booking Summary — shown up front so users confirm what they picked */}
            <div className="bg-primary-50 border border-primary-100 p-5 rounded-2xl mb-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary-700" />
                <span className="font-bold text-ink-900">{format(new Date(selectedDate), 'EEE, MMM do')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary-700" />
                <span className="font-bold text-ink-900">{selectedSlot?.start_time} – {selectedSlot?.end_time}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-primary-700" />
                <span className="font-bold text-ink-900">{selectedPhysioName}</span>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="ml-auto text-primary-800 font-bold underline underline-offset-2 hover:text-primary-600 transition-colors"
              >
                Change
              </button>
            </div>

            <form onSubmit={handleBooking} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="patient-name" className="block text-sm font-bold text-ink-700 mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 h-5 w-5 text-ink-300" />
                    <input
                      id="patient-name"
                      required
                      type="text"
                      placeholder="Your full name"
                      className={cn(inputStyles, 'pl-12')}
                      value={formData.patient_name}
                      onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="patient-phone" className="block text-sm font-bold text-ink-700 mb-2">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-3.5 h-5 w-5 text-ink-300" />
                    <input
                      id="patient-phone"
                      required
                      type="tel"
                      placeholder="+91 98765 43210"
                      className={cn(inputStyles, 'pl-12')}
                      value={formData.patient_phone}
                      onChange={(e) => setFormData({ ...formData, patient_phone: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="patient-ailment" className="block text-sm font-bold text-ink-700 mb-2">Ailment / Condition</label>
                <input
                  id="patient-ailment"
                  required
                  type="text"
                  placeholder="e.g., Lower Back Pain, Sports Injury"
                  className={inputStyles}
                  value={formData.ailment}
                  onChange={(e) => setFormData({ ...formData, ailment: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="patient-notes" className="block text-sm font-bold text-ink-700 mb-2">
                  Additional Notes <span className="font-normal text-ink-400">(optional)</span>
                </label>
                <textarea
                  id="patient-notes"
                  rows={3}
                  placeholder="Any specific details you'd like to share..."
                  className={inputStyles}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div className="pt-2 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-ink-500 font-bold hover:text-ink-900 px-4 py-3 flex items-center gap-2 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-primary-700 text-white px-10 py-4 rounded-full font-bold hover:bg-primary-800 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-primary-200"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
