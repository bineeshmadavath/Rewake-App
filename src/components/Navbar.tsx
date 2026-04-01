import { Link, useLocation } from 'react-router-dom';
import { User as FirebaseUser } from 'firebase/auth';
import { User, ChevronDown, Shield, UserCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { cn } from '../lib/utils';
import Logo from './Logo';

interface NavbarProps {
  user: FirebaseUser | null;
}

export default function Navbar({ user }: NavbarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Physios', path: '/physios' },
    { name: 'Book Appointment', path: '/book' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path: string) => location.pathname === path;
  const isAdminPath = location.pathname.startsWith('/admin');

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Logo className="h-8 w-8 text-primary-600" />
              <span className="text-xl font-bold text-slate-900 tracking-tight hidden sm:inline">Rewake Physio & Rehab</span>
              <span className="text-xl font-bold text-slate-900 tracking-tight sm:hidden">Rewake</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8 mr-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary-600",
                    isActive(link.path) ? "text-primary-600" : "text-slate-600"
                  )}
                >
                  {link.name}
                </Link>
              ))}
            </div>

            {/* Role Switcher Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={cn(
                  "flex items-center space-x-2 px-3 py-2 rounded-xl transition-all border",
                  isAdminPath 
                    ? "bg-primary-50 border-primary-200 text-primary-700" 
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                )}
              >
                <div className="bg-white p-1 rounded-full shadow-sm">
                  {isAdminPath ? <Shield className="h-4 w-4 text-primary-600" /> : <User className="h-4 w-4 text-slate-600" />}
                </div>
                <span className="text-xs font-bold uppercase tracking-wider hidden xs:inline">
                  {isAdminPath ? 'Admin' : 'User'}
                </span>
                <ChevronDown className={cn("h-4 w-4 transition-transform", isDropdownOpen && "rotate-180")} />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-[70] animate-in fade-in zoom-in-95 duration-200">
                  <div className="px-4 py-2 border-b border-slate-50 mb-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Switch Role</p>
                  </div>
                  
                  <Link
                    to="/"
                    onClick={() => setIsDropdownOpen(false)}
                    className={cn(
                      "flex items-center px-4 py-3 text-sm transition-colors",
                      !isAdminPath ? "bg-primary-50 text-primary-700 font-bold" : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <UserCircle className="h-4 w-4 mr-3" />
                    User View
                  </Link>

                  <Link
                    to={user ? "/admin" : "/admin/login"}
                    onClick={() => setIsDropdownOpen(false)}
                    className={cn(
                      "flex items-center px-4 py-3 text-sm transition-colors",
                      isAdminPath ? "bg-primary-50 text-primary-700 font-bold" : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <Shield className="h-4 w-4 mr-3" />
                    Admin Portal
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
