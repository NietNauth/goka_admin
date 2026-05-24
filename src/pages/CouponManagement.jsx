import React, { useState, useEffect } from 'react';
import couponService from '../services/couponService.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { toast } from 'react-toastify';
import { Search, Plus, Edit, Trash2, Tag, Calendar, Percent, X, AlertCircle } from 'lucide-react';

const formatCurrency = (val) => {
  if (val === null || val === undefined) return '0 ₫';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

const formatDate = (dateStr) => {
  if (!dateStr) return 'Không giới hạn';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 'Không giới hạn';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

const formatDateForInput = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const CouponManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  
  // Form values
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'fixed',
    discountValue: '',
    maxDiscountAmount: '',
    minBookingAmount: '',
    startDate: '',
    endDate: '',
    usageLimit: '',
    isActive: true
  });

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await couponService.getAllCoupons();
      if (res && res.success) {
        setCoupons(res.data || []);
      }
    } catch (error) {
      toast.error('Lỗi khi tải danh sách mã giảm giá.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const openCreateModal = () => {
    setFormData({
      code: '',
      discountType: 'fixed',
      discountValue: '',
      maxDiscountAmount: '',
      minBookingAmount: '',
      startDate: '',
      endDate: '',
      usageLimit: '',
      isActive: true
    });
    setIsCreateOpen(true);
  };

  const openEditModal = (coupon) => {
    setSelectedCoupon(coupon);
    setFormData({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue.toString(),
      maxDiscountAmount: coupon.maxDiscountAmount ? coupon.maxDiscountAmount.toString() : '',
      minBookingAmount: coupon.minBookingAmount ? coupon.minBookingAmount.toString() : '',
      startDate: coupon.startDate ? formatDateForInput(coupon.startDate) : '',
      endDate: coupon.endDate ? formatDateForInput(coupon.endDate) : '',
      usageLimit: coupon.usageLimit ? coupon.usageLimit.toString() : '',
      isActive: coupon.isActive
    });
    setIsEditOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.code || !formData.discountValue) {
      toast.warning('Vui lòng nhập đầy đủ Mã và Giá trị giảm.');
      return;
    }

    try {
      const payload = {
        ...formData,
        discountValue: parseFloat(formData.discountValue),
        maxDiscountAmount: formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : null,
        minBookingAmount: formData.minBookingAmount ? parseFloat(formData.minBookingAmount) : 0,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null
      };

      const res = await couponService.createCoupon(payload);
      if (res && res.success) {
        toast.success('Thêm mã giảm giá mới thành công!');
        setIsCreateOpen(false);
        fetchCoupons();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra khi tạo mã giảm giá.');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!formData.code || !formData.discountValue) {
      toast.warning('Vui lòng nhập đầy đủ Mã và Giá trị giảm.');
      return;
    }

    try {
      const payload = {
        ...formData,
        discountValue: parseFloat(formData.discountValue),
        maxDiscountAmount: formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : null,
        minBookingAmount: formData.minBookingAmount ? parseFloat(formData.minBookingAmount) : 0,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null
      };

      const res = await couponService.updateCoupon(selectedCoupon.id, payload);
      if (res && res.success) {
        toast.success('Cập nhật thông tin mã giảm giá thành công!');
        setIsEditOpen(false);
        fetchCoupons();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi cập nhật mã giảm giá.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa mã giảm giá này không? Khách hàng sẽ không thể sử dụng mã này nữa.')) {
      return;
    }

    try {
      const res = await couponService.deleteCoupon(id);
      if (res && res.success) {
        toast.success('Đã xóa mã giảm giá thành công!');
        fetchCoupons();
      }
    } catch (error) {
      toast.error('Lỗi khi xóa mã giảm giá.');
    }
  };

  // Filters logic
  const filteredCoupons = coupons.filter(item => {
    const matchesSearch = item.code.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === '' ||
      (statusFilter === 'active' && item.isActive) ||
      (statusFilter === 'inactive' && !item.isActive);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Quản lý mã giảm giá</h1>
          <p className="text-xs text-slate-400 mt-1">
            Thiết lập các chương trình khuyến mãi, ưu đãi giảm giá đặt phòng homestay.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-brand-500/10 transition-all cursor-pointer hover:scale-105 active:scale-95"
        >
          <Plus className="w-4 h-4" /> Thêm mã mới
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
            <Search className="w-4.5 h-4.5" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm mã giảm giá..."
            className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all placeholder-slate-400"
          />
        </div>

        {/* Filter status */}
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 transition-all font-semibold text-slate-600 cursor-pointer"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Đã tạm ngưng</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="py-20">
          <Loader size="lg" />
        </div>
      ) : filteredCoupons.length === 0 ? (
        <EmptyState title="Không tìm thấy mã giảm giá nào" description="Hiện tại chưa có mã giảm giá nào trùng khớp." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-3.5">Mã Code</th>
                  <th className="px-6 py-3.5">Mức giảm</th>
                  <th className="px-6 py-3.5">Giá trị tối thiểu</th>
                  <th className="px-6 py-3.5">Hạn áp dụng</th>
                  <th className="px-6 py-3.5">Lượt sử dụng</th>
                  <th className="px-6 py-3.5">Trạng thái</th>
                  <th className="px-6 py-3.5 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredCoupons.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-brand-500" />
                        <span className="font-mono font-bold text-sm bg-brand-50 text-brand-700 px-2.5 py-1 rounded-lg border border-brand-100 uppercase tracking-wide">
                          {item.code}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {item.discountType === 'percentage' ? (
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800 text-sm flex items-center gap-0.5">
                            {item.discountValue} <Percent className="w-3.5 h-3.5 text-brand-500 inline" />
                          </span>
                          {item.maxDiscountAmount && (
                            <span className="text-[10px] text-slate-400">Tối đa: {formatCurrency(item.maxDiscountAmount)}</span>
                          )}
                        </div>
                      ) : (
                        <span className="font-bold text-slate-800 text-sm">
                          - {formatCurrency(item.discountValue)}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-600">
                      {item.minBookingAmount > 0 ? formatCurrency(item.minBookingAmount) : 'Không yêu cầu'}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      <div className="flex flex-col">
                        <span>Từ: {formatDate(item.startDate)}</span>
                        <span>Đến: {formatDate(item.endDate)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-700">
                          {item.usedCount} Lượt
                        </span>
                        {item.usageLimit && (
                          <span className="text-[10px] text-slate-400">Giới hạn: {item.usageLimit}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={item.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
                          title="Sửa mã giảm giá"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg transition-colors cursor-pointer"
                          title="Xóa mã giảm giá"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE & EDIT MODALS */}
      {(isCreateOpen || isEditOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg max-h-[90vh] rounded-2xl border border-slate-100 shadow-xl overflow-hidden flex flex-col animate-scale-up">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 flex-shrink-0">
              <h3 className="font-bold text-slate-800 text-base">
                {isCreateOpen ? 'Thêm mã giảm giá mới' : `Sửa mã giảm giá ${formData.code}`}
              </h3>
              <button
                onClick={() => {
                  setIsCreateOpen(false);
                  setIsEditOpen(false);
                }}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={isCreateOpen ? handleCreateSubmit : handleEditSubmit} className="flex-grow overflow-y-auto flex flex-col">
              <div className="p-6 space-y-4 text-xs">
                {/* Coupon Code input */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    Mã giảm giá <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="code"
                    required
                    disabled={isEditOpen}
                    value={formData.code}
                    onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase().replace(/\s/g, '') }))}
                    placeholder="Ví GOKA50, SUMMER20..."
                    className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-mono uppercase font-bold disabled:opacity-50"
                  />
                </div>

                {/* Discount type selection */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Loại giảm giá <span className="text-rose-500">*</span>
                    </label>
                    <select
                      name="discountType"
                      value={formData.discountType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-semibold text-slate-600 cursor-pointer"
                    >
                      <option value="fixed">Số tiền cố định (VND)</option>
                      <option value="percentage">Phần trăm (%)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Giá trị giảm <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="discountValue"
                      required
                      min="1"
                      value={formData.discountValue}
                      onChange={handleInputChange}
                      placeholder={formData.discountType === 'percentage' ? '10 (tương đương 10%)' : '500000 (tương đương 500k)'}
                      className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-semibold"
                    />
                  </div>
                </div>

                {/* Percentage extra options */}
                {formData.discountType === 'percentage' && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Số tiền giảm tối đa (Tùy chọn)
                    </label>
                    <input
                      type="number"
                      name="maxDiscountAmount"
                      min="0"
                      value={formData.maxDiscountAmount}
                      onChange={handleInputChange}
                      placeholder="Không giới hạn"
                      className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-semibold"
                    />
                  </div>
                )}

                {/* Min Booking Subtotal & Limit */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Giá trị đơn tối thiểu
                    </label>
                    <input
                      type="number"
                      name="minBookingAmount"
                      min="0"
                      value={formData.minBookingAmount}
                      onChange={handleInputChange}
                      placeholder="0 (Không yêu cầu)"
                      className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Giới hạn lượt dùng
                    </label>
                    <input
                      type="number"
                      name="usageLimit"
                      min="1"
                      value={formData.usageLimit}
                      onChange={handleInputChange}
                      placeholder="Không giới hạn"
                      className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-semibold"
                    />
                  </div>
                </div>

                {/* Date options */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Ngày bắt đầu áp dụng
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-semibold cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                      Ngày kết thúc (Hết hạn)
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-semibold cursor-pointer"
                    />
                  </div>
                </div>

                {/* Status Switch Active */}
                <div className="flex items-center gap-3 p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                  <input
                    type="checkbox"
                    id="isActive"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                    className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-slate-300 cursor-pointer"
                  />
                  <label htmlFor="isActive" className="font-semibold text-slate-700 cursor-pointer select-none">
                    Kích hoạt trạng thái hoạt động của mã giảm giá
                  </label>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100 flex-shrink-0 mt-auto">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setIsEditOpen(false);
                  }}
                  className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl transition-all shadow-md shadow-brand-500/10 cursor-pointer hover:scale-105 active:scale-95"
                >
                  {isCreateOpen ? 'Thêm mã' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CouponManagement;
