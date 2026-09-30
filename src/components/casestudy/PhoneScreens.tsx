import React from 'react';
import {
  ArrowRight, Check, CheckCircle2, Users, Calendar, Clock, User, Phone as PhoneIcon,
  Dumbbell, Bone, Activity, Baby, ChevronLeft, CheckCheck,
} from 'lucide-react';
import { cn, asset } from '../../lib/utils';
import Logo from '../Logo';
import Phone, { MiniBadge, MiniBtn, MiniCard, MiniLabel, MiniPill } from './Phone';

/* Sample data mirrors the real flow: seeded physios, the generated
   09:00–17:00 grid of 90-minute slots, and the admin WhatsApp template. */
const sample = {
  patient: 'Shameera K.',
  phone: '98765 43210',
  ailment: 'Knee pain after a fall',
  date: 'Thu, Oct 1st',
  dateIso: '2026-10-01',
  time: '15:00 – 16:30',
  physio: 'Any available physio',
};

function MiniStepper({ step }: { step: 1 | 2 | 3 }) {
  const labels = ['Date & Physio', 'Time Slot', 'Your Details'];
  return (
    <div className="flex items-start justify-center gap-1 my-2">
      {labels.map((l, i) => {
        const n = i + 1;
        const done = step > n;
        const active = step === n;
        return (
          <React.Fragment key={l}>
            <span className="flex flex-col items-center w-12">
              <span
                className={cn(
                  'h-5 w-5 rounded-full border flex items-center justify-center text-[8px] font-bold',
                  done ? 'bg-primary-700 border-primary-700 text-white'
                    : active ? 'bg-white border-primary-700 text-primary-800'
                    : 'bg-white border-ink-200 text-ink-400'
                )}
              >
                {done ? <Check className="h-2.5 w-2.5" /> : n}
              </span>
              <span className={cn('text-[6px] font-bold mt-0.5 text-center leading-tight', active || done ? 'text-ink-900' : 'text-ink-400')}>{l}</span>
            </span>
            {n < 3 && <span className={cn('h-px w-3 mt-2.5', step > n ? 'bg-primary-600' : 'bg-ink-200')} />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function MiniHeading({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-extrabold text-ink-900 mb-2">{children}</p>;
}

export function HomeScreen() {
  const services = [
    { icon: Dumbbell, title: 'Sports Injury' },
    { icon: Bone, title: 'Post-Surgery' },
    { icon: Activity, title: 'Chronic Pain' },
    { icon: Baby, title: 'Pediatric' },
  ];
  return (
    <div className="pt-2">
      <MiniPill className="mb-1.5">Now accepting new patients</MiniPill>
      <p className="font-display text-[19px] font-semibold text-ink-900 leading-[1.1] mb-1">
        Move better.<br />Live <span className="text-primary-700 italic">pain-free</span>.
      </p>
      <p className="text-[8px] text-ink-500 leading-snug mb-2">Book a session with our certified physios in under a minute.</p>
      <MiniBtn block icon={undefined} className="mb-2">Book an Appointment <ArrowRight className="h-2.5 w-2.5" /></MiniBtn>
      <div className="relative h-24 rounded-xl overflow-hidden mb-2">
        <img src={asset('hero-physio.jpg')} alt="" className="h-full w-full object-cover" />
        <span className="absolute bottom-1 left-1 bg-white rounded-xl px-1.5 py-1 shadow-xl text-[7px] font-extrabold text-ink-900 flex items-center gap-1">
          <Calendar className="h-2.5 w-2.5 text-primary-700" /> Same-week slots
        </span>
      </div>
      <MiniLabel>What we treat</MiniLabel>
      <div className="grid grid-cols-2 gap-1.5">
        {services.map((s) => (
          <MiniCard key={s.title} tone="soft" className="flex items-center gap-1.5 p-1.5">
            <MiniBadge icon={s.icon} />
            <span className="text-[7px] font-extrabold text-ink-900">{s.title}</span>
          </MiniCard>
        ))}
      </div>
    </div>
  );
}

export function DateScreen() {
  const days = [
    { d: 'Wed', n: '30', sub: 'Today' },
    { d: 'Thu', n: '1', sub: 'Oct', selected: true },
    { d: 'Fri', n: '2', sub: 'Oct' },
    { d: 'Sat', n: '3', sub: 'Oct' },
    { d: 'Mon', n: '5', sub: 'Oct' },
    { d: 'Tue', n: '6', sub: 'Oct' },
    { d: 'Wed', n: '7', sub: 'Oct' },
  ];
  const physios = [
    { name: 'Dr. Sarah Johnson', spec: 'Sports Injury Specialist', ini: 'SJ' },
    { name: 'Dr. Michael Chen', spec: 'Neurological Rehabilitation', ini: 'MC' },
  ];
  return (
    <div>
      <MiniStepper step={1} />
      <MiniHeading>When would you like to come in?</MiniHeading>
      <p className="text-[8px] font-bold text-ink-700 mb-1">Choose a date</p>
      <div className="grid grid-cols-4 gap-1 mb-2.5">
        {days.map((day) => (
          <span
            key={day.d + day.n}
            className={cn(
              'rounded-xl border py-1 text-center',
              day.selected ? 'bg-primary-700 border-primary-700 text-white' : 'bg-white border-ink-100 text-ink-600'
            )}
          >
            <span className="block text-[6px] font-bold uppercase opacity-80">{day.d}</span>
            <span className="block text-[11px] font-extrabold leading-tight">{day.n}</span>
            <span className="block text-[6px] opacity-70">{day.sub}</span>
          </span>
        ))}
      </div>
      <p className="text-[8px] font-bold text-ink-700 mb-1">Choose a physio</p>
      <div className="space-y-1">
        <MiniCard tone="selected" className="flex items-center gap-1.5 p-1.5">
          <MiniBadge icon={Users} className="rounded-full" />
          <span className="flex-1">
            <span className="block text-[8px] font-bold text-primary-900">Any available physio</span>
            <span className="block text-[6px] text-ink-500">We’ll match you with the best fit</span>
          </span>
          <Check className="h-3 w-3 text-primary-700" />
        </MiniCard>
        {physios.map((p) => (
          <MiniCard key={p.name} className="flex items-center gap-1.5 p-1.5">
            <span className="h-5 w-5 rounded-full bg-ink-800 text-white text-[6px] font-bold flex items-center justify-center">{p.ini}</span>
            <span>
              <span className="block text-[8px] font-bold text-ink-700">{p.name}</span>
              <span className="block text-[6px] text-ink-500">{p.spec}</span>
            </span>
          </MiniCard>
        ))}
      </div>
      <div className="flex justify-end mt-2.5">
        <MiniBtn>Choose a Time <ArrowRight className="h-2.5 w-2.5" /></MiniBtn>
      </div>
    </div>
  );
}

export function SlotScreen() {
  const slots = [
    { t: '09:00', end: '10:30', left: 3 },
    { t: '10:30', end: '12:00', left: 0 },
    { t: '12:00', end: '13:30', left: 2 },
    { t: '13:30', end: '15:00', left: 3 },
    { t: '15:00', end: '16:30', left: 1, selected: true },
  ];
  return (
    <div>
      <MiniStepper step={2} />
      <MiniHeading>Pick a time slot</MiniHeading>
      <p className="text-[7px] text-ink-400 mb-2">Showing availability for <span className="font-bold text-ink-700">Thursday, October 1st</span></p>
      <div className="grid grid-cols-2 gap-1.5">
        {slots.map((s) => {
          const full = s.left === 0;
          return (
            <span
              key={s.t}
              className={cn(
                'rounded-2xl border p-2 text-center',
                s.selected ? 'bg-primary-700 border-primary-700 text-white shadow-lg shadow-primary-200'
                  : full ? 'bg-ink-50 border-ink-50 text-ink-300'
                  : 'bg-white border-ink-100 text-ink-700'
              )}
            >
              <span className="block text-[12px] font-extrabold">{s.t}</span>
              <span className="block text-[6px] opacity-70 mb-1">until {s.end}</span>
              <MiniPill tone={s.selected ? 'inverse' : full ? 'neutral' : 'brand'}>
                {full ? 'Fully booked' : `${s.left} left`}
              </MiniPill>
            </span>
          );
        })}
      </div>
      <div className="flex justify-between items-center mt-3">
        <MiniBtn variant="ghost"><ChevronLeft className="h-2.5 w-2.5" /> Back</MiniBtn>
        <MiniBtn>Your Details <ArrowRight className="h-2.5 w-2.5" /></MiniBtn>
      </div>
    </div>
  );
}

function MiniField({ label, value, icon: Icon }: { label: string; value: string; icon?: typeof User }) {
  return (
    <div className="mb-1.5">
      <p className="text-[7px] font-bold text-ink-700 mb-0.5">{label}</p>
      <span className="flex items-center gap-1 rounded-xl border border-ink-200 bg-white px-2 py-1.5 text-[8px] text-ink-900">
        {Icon && <Icon className="h-2.5 w-2.5 text-ink-300" />}
        {value}
      </span>
    </div>
  );
}

export function DetailsScreen() {
  return (
    <div>
      <MiniStepper step={3} />
      <MiniHeading>Almost done — your details</MiniHeading>
      <MiniCard tone="tint" className="flex flex-wrap gap-x-2 gap-y-0.5 text-[7px] font-bold text-ink-900 mb-2">
        <span className="flex items-center gap-0.5"><Calendar className="h-2.5 w-2.5 text-primary-700" />{sample.date}</span>
        <span className="flex items-center gap-0.5"><Clock className="h-2.5 w-2.5 text-primary-700" />{sample.time}</span>
        <span className="flex items-center gap-0.5"><User className="h-2.5 w-2.5 text-primary-700" />{sample.physio}</span>
      </MiniCard>
      <MiniField label="Full Name" value={sample.patient} icon={User} />
      <MiniField label="Phone Number" value={sample.phone} icon={PhoneIcon} />
      <p className="text-[6px] text-ink-400 -mt-1 mb-1.5">We’ll send your confirmation on WhatsApp.</p>
      <MiniField label="Ailment / Condition" value={sample.ailment} />
      <div className="flex justify-between items-center mt-2">
        <MiniBtn variant="ghost"><ChevronLeft className="h-2.5 w-2.5" /> Back</MiniBtn>
        <MiniBtn icon={CheckCircle2}>Confirm Booking</MiniBtn>
      </div>
    </div>
  );
}

export function ConfirmedScreen() {
  const rows = [
    ['Patient', sample.patient],
    ['Date', 'Thursday, October 1st, 2026'],
    ['Time', sample.time],
    ['Physiotherapist', 'Any Available Physio'],
    ['Condition', sample.ailment],
  ];
  return (
    <div className="pt-4 text-center">
      <span className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
        <CheckCircle2 className="h-5 w-5 text-primary-700" />
      </span>
      <p className="font-display text-[16px] font-semibold text-ink-900">You’re booked!</p>
      <p className="text-[8px] text-ink-500 mb-3">See you soon.</p>
      <MiniCard tone="soft" className="text-left p-2.5 space-y-1.5 mb-3">
        <MiniLabel className="text-ink-400">Appointment details</MiniLabel>
        {rows.map(([k, v]) => (
          <div key={k}>
            <p className="text-[6px] font-bold uppercase tracking-wider text-ink-400">{k}</p>
            <p className="text-[8px] font-bold text-ink-900">{v}</p>
          </div>
        ))}
      </MiniCard>
      <div className="flex flex-col gap-1">
        <MiniBtn variant="secondary" block>Print Details</MiniBtn>
        <MiniBtn block>Return Home</MiniBtn>
      </div>
    </div>
  );
}

export function WhatsAppScreen() {
  return (
    <div className="flex flex-col h-full -mx-3 -mb-2">
      <div className="flex items-center gap-2 px-3 py-2 bg-ink-900 text-white">
        <ChevronLeft className="h-3 w-3" />
        <span className="h-6 w-6 rounded-full bg-white flex items-center justify-center"><Logo className="h-4 w-4" /></span>
        <span>
          <span className="block text-[9px] font-bold">Rewake Physio &amp; Rehab</span>
          <span className="block text-[6px] text-ink-300">+91 90746 34870</span>
        </span>
      </div>
      <div className="flex-1 bg-ink-50 px-3 py-3 space-y-2">
        <p className="text-center"><MiniPill tone="neutral">Today</MiniPill></p>
        <div className="max-w-[85%] rounded-2xl rounded-tl-none bg-white border border-ink-100 p-2 shadow-sm">
          <p className="text-[8px] text-ink-900 leading-snug whitespace-pre-line">
            {`Hello ${sample.patient},\n\nYour physiotherapy appointment is confirmed.\n\nDate: ${sample.dateIso}\nTime: 15:00\nPhysio: Any Available Physio\n\nPlease reply if any change is needed.`}
          </p>
          <p className="text-right text-[6px] text-ink-400 mt-1">18:04</p>
        </div>
        <div className="ml-auto max-w-[70%] rounded-2xl rounded-tr-none bg-primary-50 border border-primary-100 p-2">
          <p className="text-[8px] text-ink-900">Thank you! See you Thursday 🙏</p>
          <p className="text-right text-[6px] text-ink-400 mt-1 flex items-center justify-end gap-0.5">18:06 <CheckCheck className="h-2.5 w-2.5 text-primary-600" /></p>
        </div>
      </div>
    </div>
  );
}

export interface FlowScreen {
  id: string;
  label: string;
  caption: string;
  node: React.ReactNode;
}

/** Primary booking journey, then the two screens where the booking pays off. */
export const mobileFlow: FlowScreen[] = [
  { id: 'home', label: 'Home', caption: 'Services and a single primary call to action, above the fold.', node: <Phone nav="home" label="Home screen"><HomeScreen /></Phone> },
  { id: 'date', label: '1 · Date & physio', caption: 'Seven bookable days, Sundays skipped; “Any available” is the default.', node: <Phone nav="book" label="Choose a date and physio"><DateScreen /></Phone> },
  { id: 'slot', label: '2 · Time slot', caption: 'Remaining capacity on every slot; full slots stay visible but disabled.', node: <Phone nav="book" label="Pick a time slot"><SlotScreen /></Phone> },
  { id: 'details', label: '3 · Your details', caption: 'A summary strip restates the choice before the only form in the flow.', node: <Phone nav="book" label="Enter patient details"><DetailsScreen /></Phone> },
  { id: 'confirmed', label: 'Booked', caption: 'Everything the patient needs to remember, with a print option.', node: <Phone label="Booking confirmed"><ConfirmedScreen /></Phone> },
  { id: 'whatsapp', label: 'WhatsApp confirmation', caption: 'The clinic’s prefilled template, sent from the admin dashboard.', node: <Phone bare label="WhatsApp confirmation message"><WhatsAppScreen /></Phone> },
];
