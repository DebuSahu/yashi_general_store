import React from 'react';
import { Truck } from 'lucide-react';
import { getUserFirstName } from '../utils/userHelper';

export default function AnnouncementTicker({ user, offers = [] }) {
  const firstName = user ? getUserFirstName(user) : '';
  const activeOffer = (offers || []).find((o) => o.isActive && o.showInAnnouncement);

  const message = activeOffer
    ? `${activeOffer.badgeText || activeOffer.title}${activeOffer.code ? ` · Use code ${activeOffer.code}` : ''}`
    : firstName
    ? `Welcome back, ${firstName} — free doorstep delivery within 5 km`
    : 'Free local delivery within 5 km of Mirpur Cantt, Kanpur · Min order ₹100';

  return (
    <div className="bg-pine-800 text-linen-50 text-xs font-medium py-2 px-4 text-center border-b border-pine-900/40">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 truncate">
        <Truck className="w-3.5 h-3.5 text-harvest-400 shrink-0" />
        <span className="truncate">{message}</span>
      </div>
    </div>
  );
}
