import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, updateDoc, doc, deleteDoc, where, getDoc, addDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Booking, Physio, Slot } from '../types';
import { format } from 'date-fns';
import { 
  Search, Filter, Download, MessageCircle, CheckCircle, XCircle, 
  Calendar, User, Phone, ClipboardList, Clock, MoreVertical, 
  Loader2, Trash2, Edit2, LogOut, LayoutDashboard, Users, Settings, AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { motion, AnimatePresence } from 'motion/react';

interface AdminDashboardProps {
  user: any;
}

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

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'bookings' | 'physios' | 'slots'>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [physios, setPhysios] = useState<Physio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isAddPhysioModalOpen, setIsAddPhysioModalOpen] = useState(false);
  const [newPhysio, setNewPhysio] = useState({
    name: '',
    specialization: '',
    phone: '',
    working_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    working_hours: { start: '09:00', end: '17:00' },
    scheduleType: 'daily' as 'daily' | 'weekly'
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isEditBookingModalOpen, setIsEditBookingModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleAddPhysio = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const physioData = {
        name: newPhysio.name,
        specialization: newPhysio.specialization,
        phone: newPhysio.phone,
        working_days: newPhysio.scheduleType === 'daily' 
          ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] 
          : newPhysio.working_days,
        working_hours: newPhysio.working_hours,
        is_active: true
      };

      await addDoc(collection(db, 'physios'), physioData);
      setIsAddPhysioModalOpen(false);
      setNewPhysio({
        name: '',
        specialization: '',
        phone: '',
        working_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        working_hours: { start: '09:00', end: '17:00' },
        scheduleType: 'daily'
      });
    } catch (err) {
      console.error("Error adding physio:", err);
      alert("Failed to add physiotherapist. Please try again.");
      try {
        handleFirestoreError(err, OperationType.WRITE, 'physios');
      } catch (e) {}
    } finally {
      setIsSaving(false);
    }
  };

  const toggleDay = (day: string) => {
    setNewPhysio(prev => ({
      ...prev,
      working_days: prev.working_days.includes(day)
        ? prev.working_days.filter(d => d !== day)
        : [...prev.working_days, day]
    }));
  };

  useEffect(() => {
    setLoading(true);
    setError(null);

    const q = query(collection(db, 'bookings'), orderBy('created_at', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      setBookings(data);
      setLoading(false);
    }, (err) => {
      console.error("Firestore error (bookings):", err);
      if (err.message.includes('insufficient permissions')) {
        setError("You do not have permission to view bookings. Please ensure you are logged in with an admin account.");
      } else {
        setError(`Error loading bookings: ${err.message}`);
      }
      setLoading(false);
      try {
        handleFirestoreError(err, OperationType.LIST, 'bookings');
      } catch (e) {}
    });

    const tQ = query(collection(db, 'physios'));
    const tUnsubscribe = onSnapshot(tQ, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Physio));
      setPhysios(data);
    }, (err) => {
      console.error("Firestore error (physios):", err);
      try {
        handleFirestoreError(err, OperationType.LIST, 'physios');
      } catch (e) {}
    });

    return () => {
      unsubscribe();
      tUnsubscribe();
    };
  }, []);

  const handleLogout = () => auth.signOut();

  const isDuplicateBooking = (booking: Booking) => {
    return bookings.some(b => 
      b.id !== booking.id && 
      b.patient_phone === booking.patient_phone && 
      (b as any).date === (booking as any).date &&
      b.status !== 'cancelled'
    );
  };

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = b.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         b.patient_phone.includes(searchTerm) ||
                         b.ailment.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = !filterDate || (b as any).date === filterDate;
    return matchesSearch && matchesDate;
  });

  const updateBookingStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'bookings', id), { status });
      toast.success(`Booking ${status} successfully!`);
    } catch (error) {
      console.error("Update error:", error);
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const handleEditBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;
    setIsSaving(true);
    try {
      const { id, ...data } = editingBooking;
      await updateDoc(doc(db, 'bookings', id), data);
      setIsEditBookingModalOpen(false);
      setEditingBooking(null);
      toast.success('Booking updated successfully!');
    } catch (error) {
      console.error("Edit booking error:", error);
      alert("Failed to update booking. Please try again.");
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${editingBooking.id}`);
    } finally {
      setIsSaving(false);
    }
  };

  const deleteBooking = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this booking?")) {
      try {
        await deleteDoc(doc(db, 'bookings', id));
        toast.success('Booking deleted successfully!');
      } catch (error) {
        console.error("Delete error:", error);
        handleFirestoreError(error, OperationType.DELETE, `bookings/${id}`);
      }
    }
  };

  const exportToExcel = () => {
    const data = filteredBookings.map(b => ({
      Date: (b as any).date,
      Time: `${(b as any).start_time} - ${(b as any).end_time}`,
      Patient: b.patient_name,
      Phone: b.patient_phone,
      Physio: b.physio_id === 'any' ? 'Any' : physios.find(p => p.id === b.physio_id)?.name || 'Unknown',
      Ailment: b.ailment,
      Status: b.status,
      Notes: b.notes || ''
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Bookings");
    XLSX.writeFile(wb, `RewakePhysio_Bookings_${filterDate || 'All'}.xlsx`);
  };

  const sendWhatsApp = (booking: Booking) => {
    const physioName = booking.physio_id === 'any' ? 'Any Available Physio' : physios.find(p => p.id === booking.physio_id)?.name || 'Unknown';
    const message = `Hello ${booking.patient_name},\n\nYour physiotherapy appointment is confirmed.\n\nDate: ${(booking as any).date}\nTime: ${(booking as any).start_time}\nPhysio: ${physioName}\n\nPlease reply if any change is needed.`;
    const phone = booking.patient_phone.replace(/\D/g, '');
    // Ensure phone has country code if missing (assuming India +91 if not specified)
    const formattedPhone = phone.length === 10 ? `91${phone}` : phone;
    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    toast.info(`Opening WhatsApp for ${booking.patient_name}...`);
  };

  const sendAllConfirmations = async () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const todayBookings = bookings.filter(b => (b as any).date === today && b.status === 'confirmed');
    
    if (todayBookings.length === 0) {
      toast.error("No confirmed bookings found for today.");
      return;
    }

    if (window.confirm(`This will open ${todayBookings.length} WhatsApp tabs. Your browser might block popups. Continue?`)) {
      for (let i = 0; i < todayBookings.length; i++) {
        sendWhatsApp(todayBookings[i]);
        // Small delay to prevent browser from blocking multiple popups
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      toast.success(`Sent ${todayBookings.length} WhatsApp confirmations!`);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-400 p-6 space-y-8">
        <div className="flex items-center space-x-3 text-white mb-10">
          <div className="bg-primary-500 p-2 rounded-lg">
            <LayoutDashboard className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-lg">Admin Panel</span>
        </div>

        <nav className="space-y-2">
          <button
            onClick={() => setActiveTab('bookings')}
            className={cn(
              "w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
              activeTab === 'bookings' ? "bg-primary-600 text-white shadow-lg" : "hover:bg-slate-800 hover:text-white"
            )}
          >
            <ClipboardList className="h-5 w-5" />
            <span>Bookings</span>
          </button>
          <button
            onClick={() => setActiveTab('physios')}
            className={cn(
              "w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
              activeTab === 'physios' ? "bg-primary-600 text-white shadow-lg" : "hover:bg-slate-800 hover:text-white"
            )}
          >
            <Users className="h-5 w-5" />
            <span>Physios</span>
          </button>
          <button
            onClick={() => setActiveTab('slots')}
            className={cn(
              "w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
              activeTab === 'slots' ? "bg-primary-600 text-white shadow-lg" : "hover:bg-slate-800 hover:text-white"
            )}
          >
            <Settings className="h-5 w-5" />
            <span>Slot Management</span>
          </button>
        </nav>

        <div className="pt-10 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-red-500/10 hover:text-red-500 transition-all"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-6 md:p-10 bg-slate-50 overflow-auto">
        {error && (
          <div className="mb-8 bg-red-50 border border-red-100 p-6 rounded-2xl flex items-start space-x-4">
            <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
            <div className="flex-grow">
              <h3 className="font-bold text-red-900">Access Denied</h3>
              <p className="text-red-700 text-sm">{error}</p>
              <p className="text-red-600 text-xs mt-2">Logged in as: {user.email}</p>
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-700 transition-all"
            >
              Retry
            </button>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Booking Management</h2>
                <p className="text-slate-500">View and manage all patient appointments.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={sendAllConfirmations}
                  className="bg-primary-50 text-primary-700 border border-primary-100 px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary-100 transition-all flex items-center"
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Send All Today's Confirmations
                </button>
                <button
                  onClick={exportToExcel}
                  className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export Excel
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="relative">
                <Search className="absolute left-4 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search patient, ailment..."
                  className="w-full pl-12 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="relative">
                <Calendar className="absolute left-4 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="date"
                  className="w-full pl-12 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                />
              </div>
              <div className="flex items-center space-x-3">
                <Filter className="h-5 w-5 text-slate-400" />
                <span className="text-sm text-slate-500">Showing {filteredBookings.length} results</span>
              </div>
            </div>

            {/* Bookings Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Patient</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Physio</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Ailment</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center">
                          <Loader2 className="h-8 w-8 text-primary-600 animate-spin mx-auto" />
                        </td>
                      </tr>
                    ) : filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                          No bookings found for the selected criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((booking) => (
                        <tr key={booking.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="h-10 w-10 rounded-full overflow-hidden mr-3 bg-slate-100 flex items-center justify-center">
                                <img
                                  src="/avatar-placeholder.svg"
                                  alt={booking.patient_name}
                                  className="w-6 h-6 text-slate-400"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <p className="font-bold text-slate-900">{booking.patient_name}</p>
                                  {isDuplicateBooking(booking) && (
                                    <span className="bg-amber-100 text-amber-700 text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter flex items-center border border-amber-200">
                                      <AlertCircle className="h-2.5 w-2.5 mr-0.5" />
                                      Duplicate
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-500">{booking.patient_phone}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm font-medium text-slate-900">{(booking as any).date}</p>
                            <p className="text-xs text-slate-500">{(booking as any).start_time} - {(booking as any).end_time}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-slate-700">
                              {booking.physio_id === 'any' ? 'Any' : physios.find(p => p.id === booking.physio_id)?.name || 'Unknown'}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-slate-600">{booking.ailment}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                              booking.status === 'confirmed' ? "bg-blue-50 text-blue-600" :
                              booking.status === 'completed' ? "bg-primary-50 text-primary-600" :
                              "bg-red-50 text-red-600"
                            )}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end space-x-2 transition-opacity">
                              <button
                                onClick={() => {
                                  setEditingBooking(booking);
                                  setIsEditBookingModalOpen(true);
                                }}
                                className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                title="Edit Booking"
                              >
                                <Edit2 className="h-5 w-5" />
                              </button>
                              <button
                                onClick={() => sendWhatsApp(booking)}
                                className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                title="Send WhatsApp"
                              >
                                <MessageCircle className="h-5 w-5" />
                              </button>
                              {booking.status === 'confirmed' && (
                                <button
                                  onClick={() => updateBookingStatus(booking.id, 'completed')}
                                  className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                  title="Mark Completed"
                                >
                                  <CheckCircle className="h-5 w-5" />
                                </button>
                              )}
                              <button
                                onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Cancel"
                              >
                                <XCircle className="h-5 w-5" />
                              </button>
                              <button
                                onClick={() => deleteBooking(booking.id)}
                                className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'physios' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Physios</h2>
                <p className="text-slate-500">Manage your clinical staff and their schedules.</p>
              </div>
              <button
                onClick={() => setIsAddPhysioModalOpen(true)}
                className="bg-primary-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-700 transition-all flex items-center"
              >
                <Users className="mr-2 h-5 w-5" />
                Add Physio
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {physios.map(p => (
                <div key={p.id} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-6">
                    <div className="h-16 w-16 rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center">
                      <img
                        src="/avatar-placeholder.svg"
                        alt={p.name}
                        className="w-10 h-10 text-slate-400"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      p.is_active ? "bg-primary-50 text-primary-600" : "bg-slate-100 text-slate-400"
                    )}>
                      {p.is_active ? 'Active' : 'Inactive'}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-1">{p.name}</h3>
                  <p className="text-sm text-primary-600 font-medium mb-6">{p.specialization}</p>
                  
                  <div className="space-y-4 text-sm text-slate-600">
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 mr-3 text-slate-400" />
                      {p.phone}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-3 text-slate-400" />
                      {p.working_days.join(', ')}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-3 text-slate-400" />
                      {p.working_hours.start} - {p.working_hours.end}
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-50 flex justify-end space-x-3">
                    <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors"><Edit2 className="h-5 w-5" /></button>
                    <button className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="h-5 w-5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'slots' && (
          <div className="space-y-8">
             <div>
                <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Slot Management</h2>
                <p className="text-slate-500">Configure clinic hours and manage appointment slots.</p>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-slate-600">Slot management features are integrated into the booking flow. Admin specific overrides (blocking slots, manual slots) will be available in the next update.</p>
              </div>
          </div>
        )}

        {/* Add Physio Modal */}
        <AnimatePresence>
          {isAddPhysioModalOpen && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsAddPhysioModalOpen(false)}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden"
              >
                <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-slate-900">Add New Physiotherapist</h3>
                  <button 
                    onClick={() => setIsAddPhysioModalOpen(false)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <XCircle className="h-6 w-6 text-slate-400" />
                  </button>
                </div>

                <form onSubmit={handleAddPhysio} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Full Name</label>
                    <input
                      required
                      type="text"
                      value={newPhysio.name}
                      onChange={e => setNewPhysio(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                      placeholder="Dr. John Doe"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Specialization</label>
                      <input
                        required
                        type="text"
                        value={newPhysio.specialization}
                        onChange={e => setNewPhysio(prev => ({ ...prev, specialization: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        placeholder="Sports Medicine"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Phone Number</label>
                      <input
                        required
                        type="tel"
                        value={newPhysio.phone}
                        onChange={e => setNewPhysio(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-sm font-semibold text-slate-700 block">Service Time</label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <Clock className="h-5 w-5 text-slate-400" />
                        <input
                          type="time"
                          value={newPhysio.working_hours.start}
                          onChange={e => setNewPhysio(prev => ({ 
                            ...prev, 
                            working_hours: { ...prev.working_hours, start: e.target.value } 
                          }))}
                          className="bg-transparent outline-none text-slate-900 font-medium"
                        />
                      </div>
                      <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <Clock className="h-5 w-5 text-slate-400" />
                        <input
                          type="time"
                          value={newPhysio.working_hours.end}
                          onChange={e => setNewPhysio(prev => ({ 
                            ...prev, 
                            working_hours: { ...prev.working_hours, end: e.target.value } 
                          }))}
                          className="bg-transparent outline-none text-slate-900 font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-sm font-semibold text-slate-700 block">Schedule Basis</label>
                    <div className="flex space-x-4">
                      <button
                        type="button"
                        onClick={() => setNewPhysio(prev => ({ ...prev, scheduleType: 'daily' }))}
                        className={cn(
                          "flex-1 py-3 px-4 rounded-xl font-semibold transition-all border",
                          newPhysio.scheduleType === 'daily'
                            ? "bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-200"
                            : "bg-white text-slate-600 border-slate-200 hover:border-primary-300"
                        )}
                      >
                        Daily
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewPhysio(prev => ({ ...prev, scheduleType: 'weekly' }))}
                        className={cn(
                          "flex-1 py-3 px-4 rounded-xl font-semibold transition-all border",
                          newPhysio.scheduleType === 'weekly'
                            ? "bg-primary-600 text-white border-primary-600 shadow-lg shadow-primary-200"
                            : "bg-white text-slate-600 border-slate-200 hover:border-primary-300"
                        )}
                      >
                        Weekly
                      </button>
                    </div>

                    {newPhysio.scheduleType === 'weekly' && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {daysOfWeek.map(day => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleDay(day)}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                              newPhysio.working_days.includes(day)
                                ? "bg-primary-50 text-primary-600 border-primary-200"
                                : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                            )}
                          >
                            {day.substring(0, 3)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 flex space-x-4">
                    <button
                      type="button"
                      onClick={() => setIsAddPhysioModalOpen(false)}
                      className="flex-1 py-4 px-6 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex-1 py-4 px-6 rounded-xl font-bold bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center"
                    >
                      {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Physio'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Edit Booking Modal */}
        <AnimatePresence>
          {isEditBookingModalOpen && editingBooking && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsEditBookingModalOpen(false)}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden"
              >
                <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-slate-900">Edit Patient Details</h3>
                  <button 
                    onClick={() => setIsEditBookingModalOpen(false)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <XCircle className="h-6 w-6 text-slate-400" />
                  </button>
                </div>

                <form onSubmit={handleEditBooking} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Patient Name</label>
                    <input
                      required
                      type="text"
                      value={editingBooking.patient_name}
                      onChange={e => setEditingBooking(prev => prev ? ({ ...prev, patient_name: e.target.value }) : null)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Phone Number</label>
                    <input
                      required
                      type="tel"
                      value={editingBooking.patient_phone}
                      onChange={e => setEditingBooking(prev => prev ? ({ ...prev, patient_phone: e.target.value }) : null)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Ailment / Condition</label>
                    <input
                      required
                      type="text"
                      value={editingBooking.ailment}
                      onChange={e => setEditingBooking(prev => prev ? ({ ...prev, ailment: e.target.value }) : null)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700">Notes</label>
                    <textarea
                      rows={3}
                      value={editingBooking.notes || ''}
                      onChange={e => setEditingBooking(prev => prev ? ({ ...prev, notes: e.target.value }) : null)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>

                  <div className="pt-4 flex space-x-4">
                    <button
                      type="button"
                      onClick={() => setIsEditBookingModalOpen(false)}
                      className="flex-1 py-4 px-6 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex-1 py-4 px-6 rounded-xl font-bold bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-xl disabled:opacity-50 flex items-center justify-center"
                    >
                      {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Update Details'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
