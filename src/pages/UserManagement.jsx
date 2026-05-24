import React, { useState, useEffect } from 'react';
import userService from '../services/userService.js';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { toast } from 'react-toastify';
import { Search, ShieldAlert, ShieldCheck } from 'lucide-react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await userService.getAllUsers();
      if (res && res.success) {
        // Fallback: If user list is empty or returns a single profile, wrap in array
        const userList = Array.isArray(res.data) ? res.data : [res.data];
        setUsers(userList);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleBlockToggle = async (user) => {
    const isBlocked = user.role === 'blocked';
    const actionText = isBlocked ? 'Mở khóa' : 'Khóa';
    if (!window.confirm(`Bạn có chắc chắn muốn ${actionText.toLowerCase()} tài khoản "${user.fullName}"?`)) return;

    setSubmitting(true);
    try {
      const res = await userService.blockUser(user.id, !isBlocked);
      if (res && res.success) {
        toast.success(res.message || `${actionText} tài khoản thành công!`);
        fetchUsers();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    return (
      u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý khách hàng</h2>
        <p className="text-sm text-slate-500 mt-1">Quản lý danh sách, phân quyền và khóa tài khoản người dùng</p>
      </div>

      {/* Filters */}
      <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
        {/* Search */}
        <div className="relative w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Tìm theo tên hoặc email khách..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Main content */}
      {loading ? (
        <div className="py-20">
          <Loader size="lg" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <EmptyState title="Không tìm thấy người dùng" description="Không có tài khoản nào trùng khớp với từ khóa tìm kiếm." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-3.5">Khách hàng</th>
                  <th className="px-6 py-3.5">Số điện thoại</th>
                  <th className="px-6 py-3.5">Phân quyền</th>
                  <th className="px-6 py-3.5">Ngày tham gia</th>
                  <th className="px-6 py-3.5 text-right">Khóa tài khoản</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img
                        src={user.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'}
                        className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-100"
                        alt={user.fullName}
                      />
                      <div>
                        <h5 className="font-bold text-slate-800">{user.fullName}</h5>
                        <span className="text-xs text-slate-400">{user.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{user.phone || 'Chưa cung cấp'}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          user.role === 'admin'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : user.role === 'blocked'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {user.role === 'admin' ? 'Quản trị' : user.role === 'blocked' ? 'Đã khóa' : 'Khách hàng'}
                      </span>
                    </td>
                    <td className="px-6 py-4">{new Date(user.createdAt).toLocaleDateString('vi-VN')}</td>
                    <td className="px-6 py-4 text-right">
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => handleBlockToggle(user)}
                          disabled={submitting}
                          className={`p-2 rounded-xl border transition-colors ${
                            user.role === 'blocked'
                              ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-100'
                          }`}
                          title={user.role === 'blocked' ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                        >
                          {user.role === 'blocked' ? (
                            <ShieldCheck className="w-4 h-4" />
                          ) : (
                            <ShieldAlert className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
