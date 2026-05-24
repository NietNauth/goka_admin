import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      {/* Visual illustration of access denied */}
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-rose-500/10 rounded-full blur-xl scale-125 animate-pulse"></div>
        <div className="relative p-6 bg-rose-50 border border-rose-100 text-rose-500 rounded-3xl shadow-md">
          <ShieldAlert className="w-16 h-16 stroke-[1.5]" />
        </div>
      </div>

      {/* Information text */}
      <div className="max-w-md space-y-3">
        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Truy cập bị từ chối (403)</h2>
        <p className="text-slate-500 text-sm leading-relaxed">
          Tài khoản của bạn không có đủ đặc quyền để truy cập trang quản lý này. Vui lòng liên hệ với Quản trị viên hệ thống (Admin) nếu bạn tin đây là một sự nhầm lẫn.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 mt-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl shadow-sm transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </button>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md shadow-brand-500/10 transition-all"
        >
          <Home className="w-4 h-4" /> Về trang tổng quan
        </button>
      </div>
    </div>
  );
};

export default Unauthorized;
