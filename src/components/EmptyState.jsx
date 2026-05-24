import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({ title = 'Không có dữ liệu', description = 'Không tìm thấy bất kỳ dữ liệu nào trùng khớp.', icon: Icon = Inbox }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-white rounded-2xl border border-dashed border-slate-200">
      <div className="p-4 bg-slate-50 text-slate-400 rounded-full mb-4">
        <Icon className="w-10 h-10" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm">{description}</p>
    </div>
  );
};

export default EmptyState;
