import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Navigation,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { translateStatus } from '../../i18n/translations';

export const StatusLabel = ({ status }) => {
  const { language } = useApp();
  const label = translateStatus(status, language);

  let classes = 'text-[#1B2935] bg-slate-100 border-slate-200';
  let Icon = CheckCircle2;

  switch (status) {
    case 'On Time':
    case 'Active':
    case 'Confirmed':
    case 'Approved':
    case 'Open':
    case 'Published':
    case 'Resolved':
      classes = 'text-[#16865C] bg-[#16865C]/10 border-[#16865C]/25';
      Icon = CheckCircle2;
      break;
    case 'Boarding':
    case 'Checked In':
    case 'Departed':
    case 'In Review':
      classes = 'text-[#164E73] bg-[#2684B8]/10 border-[#2684B8]/30';
      Icon = Navigation;
      break;
    case 'Arrived':
    case 'Completed':
    case 'Docked':
      classes = 'text-[#12304A] bg-slate-100 border-slate-300';
      Icon = CheckCircle2;
      break;
    case 'Delayed':
    case 'Reduced':
    case 'Pending':
    case 'Waitlist':
    case 'Moderate':
    case 'Low':
      classes = 'text-[#9A6700] bg-[#D99A28]/15 border-[#D99A28]/35';
      Icon = Clock;
      break;
    case 'Cancelled':
    case 'Suspended':
    case 'Rejected':
    case 'Critical':
    case 'High':
    case 'Maintenance':
      classes = 'text-[#B42318] bg-[#D94848]/10 border-[#D94848]/30';
      Icon = status === 'High' || status === 'Critical' ? ShieldAlert : XCircle;
      break;
    case 'Draft':
    case 'Expired':
    case 'Closed':
      classes = 'text-[#657483] bg-slate-100 border-slate-200';
      Icon = AlertTriangle;
      break;
    default:
      break;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded border whitespace-nowrap shrink-0 ${classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
