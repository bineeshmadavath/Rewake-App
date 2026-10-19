import type { Physio } from '../types';
import { clinic } from './content';

export const defaultPhysio: Physio = {
  id: 'default-ambili-kp',
  name: 'Dr. Ambili KP',
  specialization: 'Physiotherapy & Rehabilitation',
  phone: clinic.phoneDisplay,
  working_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  working_hours: { start: '09:00', end: '17:00' },
  is_active: true,
};