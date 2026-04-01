export interface Physio {
  id: string;
  name: string;
  specialization: string;
  phone: string;
  working_days: string[];
  working_hours: {
    start: string;
    end: string;
  };
  is_active: boolean;
}

export interface Slot {
  id: string;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  slot_capacity: number;
  available_capacity: number;
  is_blocked: boolean;
}

export interface Booking {
  id: string;
  patient_name: string;
  patient_phone: string;
  ailment: string;
  notes?: string;
  physio_id: string; // ID or 'any'
  slot_id: string;
  status: 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
}

export interface ClinicSettings {
  working_hours: {
    start: string;
    end: string;
  };
  slot_duration: number; // in minutes
}
