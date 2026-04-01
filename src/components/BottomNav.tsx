import { Link, useLocation } from 'react-router-dom';
import { Home, Info, Users, Calendar, Phone } from 'lucide-react';
import { cn } from '../lib/utils';

export default function BottomNav() {
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'About', path: '/about', icon: Info },
    { name: 'Physios', path: '/physios', icon: Users },
    { name: 'Book', path: '/book', icon: Calendar },
    { name: 'Contact', path: '/contact', icon: Phone },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 pb-safe">
      <div className="flex justify-around items-center h-16">
        {navLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full transition-colors",
                isActive(link.path) ? "text-primary-600" : "text-slate-500 hover:text-primary-600"
              )}
            >
              <Icon className={cn("h-5 w-5 mb-1", isActive(link.path) && "animate-pulse")} />
              <span className="text-[10px] font-medium uppercase tracking-wider">{link.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
