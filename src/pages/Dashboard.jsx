import React, { useState, useEffect } from 'react';
import dashboardService from '../services/dashboardService.js';
import StatsCard from '../components/StatsCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Loader from '../components/Loader.jsx';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { DollarSign, CalendarCheck, BedDouble, Users, ArrowUpRight } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await dashboardService.getDashboardStats();
        if (res && res.success) {
          setStats(res.data);
        }
      } catch (error) {
        console.error('Failed to load dashboard metrics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
        <Loader size="lg" />
      </div>
    );
  }

  // Fallback charts mock data in case backend returns empty array
  const revenueChartData = stats?.revenueChartData || [
    { name: 'Tháng 1', doanhThu: 8500000 },
    { name: 'Tháng 2', doanhThu: 12000000 },
    { name: 'Tháng 3', doanhThu: 9800000 },
    { name: 'Tháng 4', doanhThu: 18500000 },
    { name: 'Tháng 5', doanhThu: 15000000 },
    { name: 'Tháng 6', doanhThu: stats?.overview?.totalRevenue || 22000000 }
  ];

  const bookingChartData = [
    { name: 'Chờ duyệt', count: stats?.statusStats?.pending || 0 },
    { name: 'Đã xác nhận', count: stats?.statusStats?.confirmed || 1 },
    { name: 'Đã hủy', count: stats?.statusStats?.cancelled || 0 }
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Tổng quan hệ thống</h2>
        <p className="text-sm text-slate-500 mt-1">Số liệu thống kê hoạt động kinh doanh GOKA Homestay</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Tổng doanh thu"
          value={formatCurrency(stats?.overview?.totalRevenue || 0)}
          icon={DollarSign}
          trend="+15%"
          trendType="up"
        />
        <StatsCard
          title="Tổng đặt phòng"
          value={stats?.overview?.totalBookings || 0}
          icon={CalendarCheck}
          trend="+8%"
          trendType="up"
        />
        <StatsCard
          title="Tổng phòng"
          value={stats?.overview?.totalRooms || 0}
          icon={BedDouble}
          trend="Giữ nguyên"
          trendType="up"
        />
        <StatsCard
          title="Khách hàng"
          value={stats?.overview?.totalCustomers || 0}
          icon={Users}
          trend="+24%"
          trendType="up"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Line Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 mb-6">Biểu đồ doanh thu (VNĐ)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Line
                  type="monotone"
                  dataKey="doanhThu"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4, stroke: '#2563eb', strokeWidth: 2, fill: '#fff' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Booking Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 mb-6">Trạng thái đặt phòng</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bookingChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-800">Đặt phòng gần đây</h3>
          <button className="flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700">
            Xem tất cả <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-3.5">Khách hàng</th>
                <th className="px-6 py-3.5">Phòng</th>
                <th className="px-6 py-3.5">Nhận phòng</th>
                <th className="px-6 py-3.5">Trả phòng</th>
                <th className="px-6 py-3.5">Tổng tiền</th>
                <th className="px-6 py-3.5 text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
              {stats?.recentBookings?.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <h5 className="font-bold text-slate-800">{item.user?.fullName}</h5>
                      <span className="text-xs text-slate-400">{item.user?.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700">{item.room?.title}</td>
                  <td className="px-6 py-4">{new Date(item.checkIn).toLocaleDateString('vi-VN')}</td>
                  <td className="px-6 py-4">{new Date(item.checkOut).toLocaleDateString('vi-VN')}</td>
                  <td className="px-6 py-4 font-bold text-slate-800">{formatCurrency(item.totalPrice)}</td>
                  <td className="px-6 py-4 text-right">
                    <StatusBadge status={item.bookingStatus} />
                  </td>
                </tr>
              ))}
              {(!stats?.recentBookings || stats.recentBookings.length === 0) && (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-400">
                    Chưa có đặt phòng gần đây.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
