import React from 'react';
import { BookOpen, CalendarCheck2, Layers, LineChart, Swords, type LucideIcon } from 'lucide-react';
import type { AppTab } from '../lib/types';

export interface BottomNavProps {
  activeTab: AppTab;
  onSelect: (tab: AppTab) => void;
  dueCount?: number;
}

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  Icon: LucideIcon;
}> = [
  { id: 'today', label: 'Today', Icon: CalendarCheck2 },
  { id: 'train', label: 'Train', Icon: Swords },
  { id: 'openings', label: 'Openings', Icon: Layers },
  { id: 'analyze', label: 'Analyze', Icon: LineChart },
  { id: 'book', label: 'Book', Icon: BookOpen },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelect,
  dueCount = 0,
}) => {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const active = activeTab === id;
        const showBadge = id === 'train' && dueCount > 0;
        return (
          <button
            key={id}
            type="button"
            className={`nav-item ${active ? 'active' : ''}`}
            onClick={() => onSelect(id)}
            aria-current={active ? 'page' : undefined}
          >
            <span className="nav-icon-wrap">
              <Icon size={20} strokeWidth={active ? 2.3 : 1.85} />
              {showBadge && (
                <span className="nav-badge" aria-label={`${dueCount} reviews due`}>
                  {dueCount > 99 ? '99+' : dueCount}
                </span>
              )}
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;
