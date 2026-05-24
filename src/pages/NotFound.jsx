import React from 'react';
import { Link } from 'react-router-dom';
import { Home, AlertCircle } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[calc(100vh-10rem)] flex flex-col items-center justify-center text-center px-4">
      <div className="p-4 bg-slate-100 text-slate-400 rounded-full mb-4">
        <AlertCircle className="w-16 h-16 text-rose-500" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight mb-2">404 - Không tìm thấy trang</h1>
      <p className="text-slate-500 max-w-sm mb-6 leading-relaxed">
        Đường dẫn bạn yêu cầu không tồn tại hoặc đã bị thay đổi địa chỉ truy cập trên hệ thống GOKA Homestay.
      </p>
      <Link
        to="/"
        className="flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-2xl shadow-lg shadow-brand-600/20 transition-all"
      >
        <Home className="w-4 h-4" /> Quay về Tổng quan
      </Link>
    </div>
  );
};

export default NotFound;
