import React from 'react';
import { useAppState, useAppDispatch } from '../context/AppContext';
import { logout } from '../services/api';
import {
  BioSetuLogoMark,
  FarmerBadge,
  TruckBadge,
  FactoryBadge,
  LogoutBadge,
} from './ui/Icons';

export default function TopBar() {
  const { role, currentUser } = useAppState();
  const dispatch = useAppDispatch();

  async function handleLogout() {
    await logout();
    dispatch({ type: 'LOGOUT' });
  }

  const rolePills = {
    farmer: {
      label: 'Farmer',
      badgeClass: 'bg-emerald-950/80 text-emerald-200 border-emerald-600/40',
      icon: <FarmerBadge className="w-3.5 h-3.5 text-emerald-300" />,
    },
    driver: {
      label: 'Driver',
      badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-600/40',
      icon: <TruckBadge className="w-3.5 h-3.5 text-amber-300" />,
    },
    admin: {
      label: 'Admin / Plant',
      badgeClass: 'bg-stone-900/80 text-stone-200 border-stone-600/40',
      icon: <FactoryBadge className="w-3.5 h-3.5 text-stone-300" />,
    },
  };

  const activePill = role ? rolePills[role] : null;

  return (
    <header className="bg-[#183D24] text-[#FAF8F5] select-none border-b border-[#D6CFC2]/25 shadow-sm max-w-full">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand & Authentic Cooperative Identity */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <BioSetuLogoMark className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-base sm:text-xl font-extrabold tracking-tight text-[#FAF8F5] font-sans leading-none">
                BioSetu
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded border border-amber-400/30 leading-none">
                AI
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-[#D6CFC2] font-medium tracking-wide leading-none mt-1 truncate max-w-[160px] sm:max-w-none">
              Vadodara–Anand Agri-Circular Network
            </p>
          </div>
        </div>

        {/* Right Controls: Regional Badge when on Login, or Active User + Role Pill + Logout */}
        {currentUser && role ? (
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {/* Identity Info */}
            <div className="hidden md:flex flex-col items-end leading-tight text-right">
              <span className="text-xs font-bold text-[#FAF8F5] truncate max-w-[160px]">
                {currentUser.name}
              </span>
              <span className="text-[11px] text-[#D6CFC2]/80">
                {currentUser.village || currentUser.vehicleType || 'Vitthal Udyognagar'}
              </span>
            </div>

            {/* Role Pill */}
            {activePill && (
              <span
                className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold border ${activePill.badgeClass}`}
              >
                {activePill.icon}
                <span>{activePill.label}</span>
              </span>
            )}

            {/* Crisp Logout Button */}
            <button
              onClick={handleLogout}
              className="min-h-[40px] bg-white/10 hover:bg-white/20 active:bg-white/30 text-[#FAF8F5] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border border-white/20 hover:border-white/40 shadow-sm"
              title="Return to Unified Login Portal"
            >
              <LogoutBadge className="w-3.5 h-3.5 text-[#FAF8F5]" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        ) : (
          /* When on Login Screen: Regional Reassuring Cluster Badge */
          <div className="flex items-center gap-1.5 sm:gap-2 bg-[#122D1B] border border-[#D6CFC2]/20 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs text-[#FAF8F5] flex-shrink-0 shadow-inner">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse flex-shrink-0" />
            <span className="font-semibold text-amber-300">GOBARdhan Cluster</span>
            <span className="text-[#D6CFC2]/70 hidden sm:inline">· 18–20 km Radius</span>
          </div>
        )}
      </div>
    </header>
  );
}
