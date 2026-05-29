import React, { useState, useEffect } from 'react';
import userService from '../services/userService.js';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { toast } from 'react-toastify';
import { 
  Search, 
  ShieldAlert, 
  ShieldCheck, 
  Plus, 
  Edit2, 
  Trash2, 
  Lock, 
  Unlock, 
  X, 
  User, 
  Mail, 
  Phone, 
  Key, 
  UserCheck, 
  UserX 
} from 'lucide-react';

const UserManagement = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [selectedUser, setSelectedUser] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'customer',
    status: 'active'
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await userService.getAllUsers();
      if (res && res.success) {
        const userList = Array.isArray(res.data) ? res.data : [res.data];
        setUsers(userList);
      }
    } catch (error) {
      console.error(error);
      toast.error('Không thể tải danh sách tài khoản.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle Form Input Change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Open Modal for Creating
  const handleOpenCreateModal = () => {
    setModalMode('create');
    setFormData({
      fullName: '',
      email: '',
      password: '',
      phone: '',
      role: 'customer',
      status: 'active'
    });
    setIsModalOpen(true);
  };

  // Open Modal for Editing
  const handleOpenEditModal = (user) => {
    setModalMode('edit');
    setSelectedUser(user);
    setFormData({
      fullName: user.fullName || '',
      email: user.email || '',
      password: '', // blank by default when editing
      phone: user.phone || '',
      role: user.role || 'customer',
      status: user.status || 'active'
    });
    setIsModalOpen(true);
  };

  // Close Modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  // Form Validation
  const validateForm = () => {
    if (!formData.fullName.trim()) {
      toast.warning('Họ và tên không được để trống.');
      return false;
    }
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      toast.warning('Email không hợp lệ.');
      return false;
    }
    
    // Password checks
    if (modalMode === 'create') {
      if (!formData.password) {
        toast.warning('Mật khẩu không được để trống.');
        return false;
      }
      if (formData.password.length < 8) {
        toast.warning('Mật khẩu phải chứa ít nhất 8 ký tự.');
        return false;
      }
      const hasUpper = /[A-Z]/.test(formData.password);
      const hasLower = /[a-z]/.test(formData.password);
      const hasDigit = /\d/.test(formData.password);
      const hasSpecial = /[@$!%*?&]/.test(formData.password);
      if (!hasUpper || !hasLower || !hasDigit || !hasSpecial) {
        toast.warning('Mật khẩu bảo mật phải chứa ít nhất 1 chữ hoa, 1 chữ thường, 1 chữ số và 1 ký tự đặc biệt.');
        return false;
      }
    } else {
      // Optional password check in edit mode
      if (formData.password && formData.password.trim() !== '') {
        if (formData.password.length < 8) {
          toast.warning('Mật khẩu mới phải chứa ít nhất 8 ký tự.');
          return false;
        }
      }
    }

    // Phone checks
    if (!formData.phone.trim()) {
      toast.warning('Số điện thoại không được để trống.');
      return false;
    }
    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
    if (!phoneRegex.test(formData.phone)) {
      toast.warning('Số điện thoại không đúng định dạng Việt Nam.');
      return false;
    }

    return true;
  };

  // Handle Create or Update Submit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (modalMode === 'create') {
        const res = await userService.createUser(formData);
        if (res && res.success) {
          toast.success(res.message || 'Thêm tài khoản mới thành công!');
          handleCloseModal();
          fetchUsers();
        }
      } else {
        // Edit mode
        const updatePayload = {
          fullName: formData.fullName,
          phone: formData.phone,
          role: formData.role,
          status: formData.status
        };
        if (formData.password && formData.password.trim() !== '') {
          updatePayload.password = formData.password;
        }

        const res = await userService.updateUser(selectedUser.id, updatePayload);
        if (res && res.success) {
          toast.success(res.message || 'Cập nhật tài khoản thành công!');
          handleCloseModal();
          fetchUsers();
        }
      }
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.message || 'Có lỗi xảy ra khi thực hiện thao tác.';
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Toggle Block Status
  const handleBlockToggle = async (user) => {
    const isBlocked = user.status === 'blocked';
    const actionText = isBlocked ? 'Mở khóa' : 'Khóa';

    // Self lock prevention
    if (currentUser && user.id === currentUser.id) {
      toast.error('Bạn không thể tự khóa chính tài khoản của mình!');
      return;
    }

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
      const errMsg = error.response?.data?.message || 'Không thể thực thi lệnh khóa/mở khóa.';
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete User
  const handleDeleteUser = async (user) => {
    // Self delete prevention
    if (currentUser && user.id === currentUser.id) {
      toast.error('Bạn không thể tự xóa chính tài khoản của mình!');
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn XÓA VĨNH VIỄN tài khoản "${user.fullName}"? Hành động này không thể hoàn tác!`)) return;

    setSubmitting(true);
    try {
      const res = await userService.deleteUser(user.id);
      if (res && res.success) {
        toast.success(res.message || 'Xóa tài khoản thành công!');
        fetchUsers();
      }
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.message || 'Không thể xóa tài khoản này (Tài khoản có ràng buộc đơn đặt phòng hoặc nghiệp vụ chưa hoàn thành).';
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Client-side search and filters
  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.toLowerCase().includes(search.toLowerCase());

    const matchesRole = roleFilter ? u.role === roleFilter : true;
    const matchesStatus = statusFilter ? u.status === statusFilter : true;

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý tài khoản</h2>
          <p className="text-sm text-slate-500 mt-1">Quản lý toàn bộ danh sách, thông tin, phân quyền và trạng thái hoạt động của người dùng hệ thống GOKA</p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white text-sm font-semibold rounded-xl shadow-md shadow-brand-500/20 transition-all transform hover:-translate-y-0.5"
        >
          <Plus className="w-4.5 h-4.5" />
          <span>Thêm tài khoản</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="p-4 sm:p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Tìm theo tên, email, sđt..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          />
        </div>

        {/* Filters Grid */}
        <div className="flex flex-wrap gap-3 w-full md:w-auto justify-end">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-slate-600"
          >
            <option value="">Tất cả vai trò</option>
            <option value="admin">Quản trị viên</option>
            <option value="staff">Nhân viên</option>
            <option value="customer">Khách hàng</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-slate-600"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="blocked">Bị khóa</option>
          </select>
        </div>
      </div>

      {/* Main Table Content */}
      {loading ? (
        <div className="py-20">
          <Loader size="lg" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <EmptyState title="Không tìm thấy tài khoản nào" description="Không có người dùng nào khớp với các tiêu chí tìm kiếm và bộ lọc." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Họ và tên / Email</th>
                  <th className="px-6 py-4">Số điện thoại</th>
                  <th className="px-6 py-4">Vai trò</th>
                  <th className="px-6 py-4">Trạng thái hoạt động</th>
                  <th className="px-6 py-4">Ngày tạo</th>
                  <th className="px-6 py-4 text-center">Thao tác nghiệp vụ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredUsers.map((user) => {
                  const isSelf = currentUser && user.id === currentUser.id;
                  return (
                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <img
                          src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                          className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-100"
                          alt={user.fullName}
                        />
                        <div>
                          <h5 className="font-bold text-slate-800 flex items-center gap-1.5">
                            {user.fullName}
                            {isSelf && (
                              <span className="text-[10px] bg-brand-50 text-brand-700 px-1.5 py-0.5 rounded font-medium border border-brand-100">
                                Bạn
                              </span>
                            )}
                          </h5>
                          <span className="text-xs text-slate-400">{user.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700">{user.phone || 'Chưa cung cấp'}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            user.role === 'admin'
                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                              : user.role === 'staff'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}
                        >
                          {user.role === 'admin' ? 'Quản trị viên' : user.role === 'staff' ? 'Nhân viên' : 'Khách hàng'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border items-center gap-1 ${
                            user.status === 'blocked'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'blocked' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                          {user.status === 'blocked' ? 'Đã khóa' : 'Hoạt động'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        {new Date(user.createdAt).toLocaleDateString('vi-VN', {
                          year: 'numeric',
                          month: 'numeric',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          {/* Sửa */}
                          <button
                            onClick={() => handleOpenEditModal(user)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 border border-slate-100 hover:border-brand-100 transition-colors"
                            title="Chỉnh sửa thông tin"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {/* Khóa/Mở khóa */}
                          <button
                            onClick={() => handleBlockToggle(user)}
                            disabled={isSelf || submitting}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              isSelf
                                ? 'opacity-40 cursor-not-allowed bg-slate-50 text-slate-300 border-slate-100'
                                : user.status === 'blocked'
                                ? 'text-emerald-600 hover:bg-emerald-50 border-slate-100 hover:border-emerald-100'
                                : 'text-rose-600 hover:bg-rose-50 border-slate-100 hover:border-rose-100'
                            }`}
                            title={
                              isSelf
                                ? 'Không thể tự khóa tài khoản của bạn'
                                : user.status === 'blocked'
                                ? 'Mở khóa tài khoản'
                                : 'Khóa tài khoản'
                            }
                          >
                            {user.status === 'blocked' ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                          </button>

                          {/* Xóa */}
                          <button
                            onClick={() => handleDeleteUser(user)}
                            disabled={isSelf || submitting}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              isSelf
                                ? 'opacity-40 cursor-not-allowed bg-slate-50 text-slate-300 border-slate-100'
                                : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 border-slate-100 hover:border-rose-100'
                            }`}
                            title={isSelf ? 'Không thể tự xóa tài khoản của bạn' : 'Xóa vĩnh viễn tài khoản'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CRUD Modal (Glassmorphism overlay & elegant design) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden transform transition-all duration-300 scale-100 animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  {modalMode === 'create' ? 'Thêm tài khoản mới' : 'Cập nhật thông tin tài khoản'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {modalMode === 'create' 
                    ? 'Tạo tài khoản quản trị, nhân viên hoặc khách hàng.' 
                    : `Đang chỉnh sửa tài khoản: ${selectedUser?.fullName}`}
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="p-1.5 rounded-xl hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {/* Họ tên */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Họ và tên</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Nguyễn Văn A"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-slate-800"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Địa chỉ Email</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    name="email"
                    required
                    disabled={modalMode === 'edit'}
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="example@goka.vn"
                    className={`w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:bg-white transition-all text-slate-800 ${
                      modalMode === 'edit'
                        ? 'bg-slate-100 border-slate-200 cursor-not-allowed text-slate-400'
                        : 'bg-slate-50 border-slate-200 focus:border-brand-500'
                    }`}
                  />
                </div>
              </div>

              {/* Số điện thoại */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Số điện thoại</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="09XXXXXXXX"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-slate-800"
                  />
                </div>
              </div>

              {/* Mật khẩu */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Mật khẩu {modalMode === 'edit' && <span className="text-[10px] text-slate-400 lowercase font-medium">(bỏ trống nếu giữ nguyên)</span>}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Key className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    name="password"
                    required={modalMode === 'create'}
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-slate-800"
                  />
                </div>
                {modalMode === 'create' && (
                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                    Mật khẩu phải dài ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, chữ số và kí tự đặc biệt (@$!%*?&).
                  </p>
                )}
              </div>

              {/* Vai trò & Trạng thái (Side-by-side) */}
              <div className="grid grid-cols-2 gap-4">
                {/* Vai trò */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Vai trò người dùng</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-slate-700"
                  >
                    <option value="customer">Khách hàng</option>
                    <option value="staff">Nhân viên</option>
                    <option value="admin">Quản trị viên</option>
                  </select>
                </div>

                {/* Trạng thái hoạt động (chỉ hiển thị ở Edit mode) */}
                {modalMode === 'edit' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Trạng thái</label>
                    <select
                      name="status"
                      disabled={currentUser && selectedUser?.id === currentUser.id}
                      value={formData.status}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:bg-white transition-all text-slate-700 ${
                        currentUser && selectedUser?.id === currentUser.id
                          ? 'bg-slate-100 border-slate-200 cursor-not-allowed text-slate-400'
                          : 'bg-slate-50 border-slate-200 focus:border-brand-500'
                      }`}
                    >
                      <option value="active">Hoạt động</option>
                      <option value="blocked">Khóa</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex gap-3 pt-4 border-t border-slate-100 justify-end">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-xl shadow-lg shadow-brand-500/10 transition-all disabled:opacity-50"
                >
                  {submitting ? 'Đang lưu...' : 'Xác nhận'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
