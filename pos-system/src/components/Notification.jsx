import React from 'react';
import { CheckCircle, XCircle, Info } from 'lucide-react';

export default function Notification({ notification }) {
  if (!notification) return null;
  const icons = { success: CheckCircle, error: XCircle, info: Info };
  const colors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
  };
  const Icon = icons[notification.type] || CheckCircle;
  return (
    <div className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl text-white shadow-xl animate-slideIn ${colors[notification.type] || 'bg-teal-500'}`}>
      <Icon className="w-4 h-4 flex-shrink-0" />
      <span className="text-sm font-medium">{notification.message}</span>
    </div>
  );
}

