import React from 'react';
import { Clock, Calendar, Compass, BookOpen, Settings } from 'lucide-react';
import { t } from '../services/i18n';

export default function Navigation({ activeTab, setActiveTab, language = 'en' }) {
  const navItems = [
    { id: 'dashboard', label: t('navToday', language), icon: Clock },
    { id: 'calendar', label: t('navCalendar', language), icon: Calendar },
    { id: 'qibla', label: t('navQibla', language), icon: Compass },
    { id: 'dhikr', label: t('navDhikr', language), icon: BookOpen },
    { id: 'settings', label: t('navSettings', language), icon: Settings }
  ];

  return (
    <nav className="flex items-center justify-start sm:justify-center gap-1.5 sm:gap-2 px-3 py-2 bg-emerald-950/90 border-b border-emerald-800/30 text-emerald-300 overflow-x-auto">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all ${
              isActive
                ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-lg shadow-emerald-950/60 ring-1 ring-amber-400/40'
                : 'hover:bg-emerald-900/50 hover:text-emerald-100 text-emerald-300/80'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isActive ? 'text-amber-300' : 'text-emerald-400'}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
