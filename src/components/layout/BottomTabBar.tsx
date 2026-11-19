import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Heart, User, LayoutDashboard, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const BottomTabBar: React.FC = () => {
  const { savedBusinessIds, savedProductIds, currentUser, openAuthModal } = useApp();
  const totalSaved = savedBusinessIds.length + savedProductIds.length;

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-surface-border py-1.5 px-3 flex items-center justify-around shadow-soft-lg"
    >
      <NavLink
        to="/"
        className={({ isActive }) =>
          `flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-semibold transition-colors ${isActive ? 'text-plum-700' : 'text-slate-500 hover:text-slate-900'
          }`
        }
      >
        <Home className="w-5 h-5 mb-0.5" />
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/explore"
        className={({ isActive }) =>
          `flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-semibold transition-colors ${isActive ? 'text-plum-700' : 'text-slate-500 hover:text-slate-900'
          }`
        }
      >
        <Compass className="w-5 h-5 mb-0.5" />
        <span>Explore</span>
      </NavLink>

      <NavLink
        to="/saved"
        className={({ isActive }) =>
          `relative flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-semibold transition-colors ${isActive ? 'text-plum-700' : 'text-slate-500 hover:text-slate-900'
          }`
        }
      >
        <Heart className="w-5 h-5 mb-0.5" />
        <span>Saved</span>
        {totalSaved > 0 && (
          <span className="absolute top-1 right-3 w-4 h-4 rounded-full bg-marigold-500 text-slate-950 text-[9px] font-bold flex items-center justify-center">
            {totalSaved}
          </span>
        )}
      </NavLink>

      {currentUser?.role === 'owner' ? (
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-semibold transition-colors ${isActive ? 'text-plum-700' : 'text-slate-500 hover:text-slate-900'
            }`
          }
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>Dashboard</span>
        </NavLink>
      ) : currentUser?.role === 'admin' ? (
        <NavLink
          to="/admin"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-semibold transition-colors ${isActive ? 'text-marigold-600' : 'text-slate-500 hover:text-slate-900'
            }`
          }
        >
          <ShieldAlert className="w-5 h-5 mb-0.5" />
          <span>Admin</span>
        </NavLink>
      ) : currentUser?.role === 'customer' ? (
        <NavLink
          to="/customer/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-semibold transition-colors ${isActive ? 'text-plum-700' : 'text-slate-500 hover:text-slate-900'
            }`
          }
        >
          <User className="w-5 h-5 mb-0.5" />
          <span>My Orders</span>
        </NavLink>
      ) : (
        <button
          onClick={openAuthModal}
          className="flex flex-col items-center py-1 px-3 rounded-xl text-[10px] font-semibold text-slate-500 hover:text-plum-700 cursor-pointer"
        >
          <User className="w-5 h-5 mb-0.5" />
          <span>Sign In</span>
        </button>
      )}
    </nav>
  );
};
