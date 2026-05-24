import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck,
  Users,
  CreditCard,
  MessageSquare,
  LogOut,
  Home,
  Tag
} from 'lucide-react';

const Sidebar = () => {
  const { logout, user } = useAuth();

  const menuItems = [
    { name: 'Tổng quan', path: '/', icon: LayoutDashboard },
    { name: 'Quản lý phòng', path: '/rooms', icon: BedDouble },
    { name: 'Lịch đặt phòng', path: '/bookings', icon: CalendarCheck },
    { name: 'Khách hàng', path: '/users', icon: Users, roles: ['admin'] },
    { name: 'Giao dịch', path: '/payments', icon: CreditCard, roles: ['admin'] },
    { name: 'Đánh giá', path: '/reviews', icon: MessageSquare },
    { name: 'Mã giảm giá', path: '/coupons', icon: Tag }
  ];

  const allowedMenuItems = menuItems.filter(
    (item) => !item.roles || item.roles.includes(user?.role)
  );

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-slate-400 flex flex-col justify-between border-r border-slate-800">
      <div>
        {/* Brand Logo */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-800">
          <div className="p-2 bg-brand-600 text-white rounded-xl shadow-lg shadow-brand-500/30">
            <Home className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-white tracking-wide text-lg leading-none">GOKA</h1>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold text-brand-500 tracking-widest uppercase">Homestay Admin</span>
              {user && (
                <span className="text-[9px] text-slate-500 font-bold capitalize mt-0.5">
                  Quyền: {user.role === 'admin' ? 'Quản trị viên' : 'Nhân viên'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Menu Links */}
        <nav className="mt-6 px-4 space-y-1">
          {allowedMenuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/10'
                    : 'hover:bg-slate-800/60 hover:text-slate-200'
                }`
              }
            >
              <item.icon className="w-5 h-5 transition-transform group-hover:scale-105" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Logout Action */}
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3.5 px-4 py-3 text-sm font-semibold hover:bg-rose-500/10 hover:text-rose-400 rounded-xl transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
