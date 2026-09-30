import { Link, useLocation } from 'react-router-dom';
import { Home, Info, Users, CalendarPlus, Phone } from 'lucide-react';
import { cn } from '../lib/utils';

export default function BottomNav() {
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'About', path: '/about', icon: Info },
    { name: 'Book', path: '/book', icon: CalendarPlus, primary: true },
    { name: 'Physios', path: '/physios', icon: Users },
    { name: 'Contact', path: '/contact', icon: Phone },
  ];

  const isActive = (path: string) => location.pathname === path;

  // Hide on admin screens — they have their own navigation
  if (location.pathname.startsWith('/admin')) return null;

  return (
    <nav aria-label="Main" className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-ink-100 z-50 pb-safe shadow-[0_-4px_16px_rgba(10,30,41,0.06)]">
      <div className="flex justify-around items-center h-16">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.path);

          if (link.primary) {
            return (
              <Link
                key={link.path}
                to={link.path}
                className="flex flex-col items-center justify-center -mt-5"
              >
                <span
                  className={cn(
                    'flex items-center justify-center h-13 w-13 rounded-full shadow-lg shadow-primary-300/50 transition-colors',
                    active ? 'bg-primary-800 text-white' : 'bg-primary-700 text-white'
                  )}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-[10px] font-bold text-primary-800 mt-1">{link.name}</span>
              </Link>
            );
          }

          return (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                'flex flex-col items-center justify-center w-full h-full gap-1 transition-colors',
                active ? 'text-primary-800' : 'text-ink-400 hover:text-ink-700'
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-semibold">{link.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
