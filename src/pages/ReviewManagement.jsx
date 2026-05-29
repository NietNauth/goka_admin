import React, { useState, useEffect } from 'react';
import reviewService from '../services/reviewService.js';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { toast } from 'react-toastify';
import { 
  Trash2, 
  Star, 
  Search, 
  MessageSquare, 
  CheckCircle, 
  XCircle, 
  EyeOff, 
  Clock, 
  Trophy, 
  Filter, 
  Send,
  User,
  ShieldCheck,
  AlertTriangle,
  X
} from 'lucide-react';

const ReviewManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    starCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    highestRatedRoom: null,
    pendingCount: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');

  // Modals state
  const [isCensorOpen, setIsCensorOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [censorStatus, setCensorStatus] = useState('');

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteReviewId, setDeleteReviewId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reviewsRes, statsRes] = await Promise.all([
        reviewService.getAllReviews(),
        reviewService.getReviewStats()
      ]);

      if (reviewsRes && reviewsRes.success) {
        setReviews(Array.isArray(reviewsRes.data) ? reviewsRes.data : []);
      }
      if (statsRes && statsRes.success) {
        setStats(statsRes.data);
      }
    } catch (error) {
      console.error(error);
      toast.error('Không thể tải dữ liệu đánh giá hệ thống.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Open Censor & Reply Modal
  const handleOpenCensor = (review) => {
    setSelectedReview(review);
    setCensorStatus(review.status || 'pending');
    setReplyText(review.reply || '');
    setIsCensorOpen(true);
  };

  // Close Censor Modal
  const handleCloseCensor = () => {
    setIsCensorOpen(false);
    setSelectedReview(null);
    setReplyText('');
    setCensorStatus('');
  };

  // Open Delete Modal
  const handleOpenDelete = (id) => {
    setDeleteReviewId(id);
    setIsDeleteOpen(true);
  };

  // Submit Censor and/or Reply
  const handleCensorSubmit = async (e) => {
    e.preventDefault();
    if (!selectedReview) return;
    setSubmitting(true);
    
    try {
      const id = selectedReview.id;
      let statusChanged = censorStatus !== selectedReview.status;
      let replyChanged = replyText.trim() !== (selectedReview.reply || '');

      if (!statusChanged && !replyChanged) {
        toast.info('Không có thay đổi nào được thực hiện.');
        handleCloseCensor();
        return;
      }

      // 1. Submit Reply if changed
      if (replyChanged) {
        if (replyText.trim() && replyText.trim().length < 5) {
          toast.warning('Nội dung phản hồi phải chứa ít nhất 5 ký tự.');
          setSubmitting(false);
          return;
        }
        await reviewService.replyReview(id, replyText);
      }

      // 2. Submit Status if changed
      if (statusChanged) {
        await reviewService.updateReviewStatus(id, censorStatus);
      }

      toast.success('Cập nhật trạng thái duyệt và phản hồi đánh giá thành công!');
      handleCloseCensor();
      fetchData(); // Reload all data and stats
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.message || 'Có lỗi xảy ra trong quá trình cập nhật kiểm duyệt.';
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Delete Review
  const handleDeleteReview = async () => {
    if (!deleteReviewId) return;
    setSubmitting(true);
    try {
      const res = await reviewService.deleteReview(deleteReviewId);
      if (res && res.success) {
        toast.success('Xóa đánh giá khỏi cơ sở dữ liệu thành công!');
        setIsDeleteOpen(false);
        setDeleteReviewId(null);
        fetchData(); // Reload both reviews and stats
      }
    } catch (error) {
      console.error(error);
      const errMsg = error.response?.data?.message || 'Có lỗi xảy ra khi xóa đánh giá.';
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Filters & Search logic
  const filteredReviews = reviews.filter((r) => {
    const matchesSearch = 
      (r.user?.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.room?.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.comment || '').toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter ? r.status === statusFilter : true;
    const matchesRating = ratingFilter ? r.rating === parseInt(ratingFilter) : true;

    return matchesSearch && matchesStatus && matchesRating;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý đánh giá</h2>
        <p className="text-sm text-slate-500 mt-1">
          Theo dõi mức độ hài lòng, kiểm duyệt bình luận và phản hồi đánh giá của khách hàng về dịch vụ lưu trú GOKA Homestay
        </p>
      </div>

      {/* Statistics Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-slate-100 rounded-2xl border border-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Card 1: Avg Rating */}
          <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Điểm đánh giá TB</span>
              <h3 className="text-2xl font-extrabold text-slate-800 flex items-baseline gap-1">
                {stats.averageRating || 0}
                <span className="text-sm font-semibold text-slate-400">/ 5.0</span>
              </h3>
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-3 h-3 ${i < Math.round(stats.averageRating || 0) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
                  />
                ))}
              </div>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl text-amber-500 border border-amber-100">
              <Star className="w-6 h-6 fill-amber-500 text-amber-500" />
            </div>
          </div>

          {/* Card 2: Total Reviews */}
          <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tổng số đánh giá</span>
              <h3 className="text-2xl font-extrabold text-slate-800">{stats.totalReviews || 0}</h3>
              <p className="text-xs text-slate-400">Đã lưu trữ trong hệ thống</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl text-blue-500 border border-blue-100">
              <MessageSquare className="w-6 h-6" />
            </div>
          </div>

          {/* Card 3: Highest Rated Room */}
          <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="space-y-1 max-w-[70%]">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phòng cao sao nhất</span>
              <h3 className="text-sm font-bold text-slate-800 truncate" title={stats.highestRatedRoom?.title || 'N/A'}>
                {stats.highestRatedRoom?.title || 'Chưa xác định'}
              </h3>
              <p className="text-xs text-emerald-600 font-semibold flex items-center gap-0.5">
                Chất lượng xuất sắc nhất GOKA
              </p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-500 border border-emerald-100">
              <Trophy className="w-6 h-6" />
            </div>
          </div>

          {/* Card 4: Pending Approvals */}
          <div className="p-5 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Chờ kiểm duyệt</span>
              <h3 className="text-2xl font-extrabold text-amber-500 flex items-center gap-1.5">
                {stats.pendingCount || 0}
                {stats.pendingCount > 0 && (
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400">Đang chờ Admin/Nhân viên duyệt</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl text-amber-500 border border-amber-100">
              <Clock className="w-6 h-6" />
            </div>
          </div>
        </div>
      )}

      {/* Filters & Search bar */}
      <div className="p-4 sm:p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Tìm theo khách hàng, phòng, nhận xét..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-slate-800"
          />
        </div>

        {/* Filters Grid */}
        <div className="flex flex-wrap gap-3 w-full md:w-auto justify-end">
          {/* Lọc Trạng Thái */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400 mr-2" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-semibold bg-transparent border-none focus:outline-none text-slate-600 cursor-pointer"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="pending">Chờ duyệt</option>
              <option value="approved">Đã duyệt</option>
              <option value="rejected">Bị từ chối</option>
              <option value="hidden">Đã ẩn</option>
            </select>
          </div>

          {/* Lọc Điểm Số */}
          <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <Star className="w-3.5 h-3.5 text-amber-400 mr-2 fill-amber-400" />
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="text-xs font-semibold bg-transparent border-none focus:outline-none text-slate-600 cursor-pointer"
            >
              <option value="">Tất cả số sao</option>
              <option value="5">5 sao</option>
              <option value="4">4 sao</option>
              <option value="3">3 sao</option>
              <option value="2">2 sao</option>
              <option value="1">1 sao</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table Content */}
      {loading ? (
        <div className="py-20">
          <Loader size="lg" />
        </div>
      ) : filteredReviews.length === 0 ? (
        <EmptyState 
          title={reviews.length === 0 ? "Chưa có dữ liệu đánh giá" : "Không tìm thấy đánh giá nào"} 
          description={reviews.length === 0 ? "Hiện tại hệ thống homestay GOKA chưa nhận được đánh giá nào từ khách hàng lưu trú." : "Không có đánh giá nào khớp với các bộ lọc của bạn."} 
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4">Khách hàng</th>
                  <th className="px-6 py-4">Phòng homestay</th>
                  <th className="px-6 py-4">Số sao</th>
                  <th className="px-6 py-4">Nội dung nhận xét & Phản hồi</th>
                  <th className="px-6 py-4">Trạng thái</th>
                  <th className="px-6 py-4">Thời gian</th>
                  <th className="px-6 py-4 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredReviews.map((review) => {
                  return (
                    <tr key={review.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Khách hàng */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-slate-50 border border-slate-100 text-slate-400 rounded-xl">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 block text-xs">{review.user?.fullName}</span>
                            <span className="text-[10px] text-slate-400">ID Khách: #{review.userId}</span>
                          </div>
                        </div>
                      </td>

                      {/* Phòng */}
                      <td className="px-6 py-4 font-semibold text-slate-700 max-w-[150px] truncate" title={review.room?.title}>
                        {review.room?.title}
                      </td>

                      {/* Điểm sao */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
                            />
                          ))}
                        </div>
                      </td>

                      {/* Nội dung nhận xét & Phản hồi */}
                      <td className="px-6 py-4 max-w-sm">
                        <div className="space-y-1.5">
                          <p className="text-slate-700 leading-relaxed text-xs break-words">{review.comment}</p>
                          {review.reply && (
                            <div className="p-2 bg-slate-50 border border-slate-150 rounded-xl flex gap-1.5 items-start">
                              <span className="inline-block mt-0.5"><Send className="w-3 h-3 text-brand-500" /></span>
                              <div className="text-[10px] leading-normal text-slate-500">
                                <span className="font-bold text-brand-600 block mb-0.5">Phản hồi của Homestay:</span>
                                {review.reply}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Trạng thái duyệt */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border items-center gap-1 ${
                            review.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : review.status === 'rejected'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : review.status === 'hidden'
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200' // Pending
                          }`}
                        >
                          <span className={`w-1 h-1 rounded-full ${
                            review.status === 'approved'
                              ? 'bg-emerald-500'
                              : review.status === 'rejected'
                              ? 'bg-rose-500'
                              : review.status === 'hidden'
                              ? 'bg-slate-500'
                              : 'bg-amber-500'
                          }`} />
                          {review.status === 'approved' 
                            ? 'Đã duyệt' 
                            : review.status === 'rejected' 
                            ? 'Bị từ chối' 
                            : review.status === 'hidden'
                            ? 'Đã ẩn'
                            : 'Chờ duyệt'}
                        </span>
                      </td>

                      {/* Thời gian */}
                      <td className="px-6 py-4 text-xs text-slate-400 whitespace-nowrap">
                        {new Date(review.createdAt).toLocaleDateString('vi-VN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>

                      {/* Thao tác */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          {/* Kiểm duyệt & Phản hồi */}
                          <button
                            onClick={() => handleOpenCensor(review)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-600 hover:text-white bg-brand-50 hover:bg-brand-600 border border-brand-100 hover:border-brand-600 transition-all"
                            title="Kiểm duyệt & Phản hồi"
                          >
                            Kiểm duyệt
                          </button>

                          {/* Xóa vĩnh viễn */}
                          <button
                            onClick={() => handleOpenDelete(review.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-150 hover:border-rose-100 transition-colors"
                            title="Xóa đánh giá này"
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

      {/* CENSORED & REPLY MODAL */}
      {isCensorOpen && selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden transform transition-all duration-300 scale-100 animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5 text-brand-500" />
                  Kiểm duyệt & Phản hồi đánh giá
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Mã đánh giá: #{selectedReview.id} - bởi Khách hàng {selectedReview.user?.fullName}
                </p>
              </div>
              <button
                onClick={handleCloseCensor}
                className="p-1.5 rounded-xl hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleCensorSubmit} className="p-6 space-y-4">
              {/* Customer Review Summary Info */}
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800">{selectedReview.room?.title}</span>
                  <div className="flex gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-3.5 h-3.5 ${i < selectedReview.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
                      />
                    ))}
                  </div>
                </div>
                <p className="text-slate-600 leading-relaxed text-xs italic">
                  "{selectedReview.comment}"
                </p>
              </div>

              {/* Status Censorship Buttons */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Trạng thái kiểm duyệt</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { val: 'pending', label: 'Chờ duyệt', icon: Clock, color: 'border-amber-200 text-amber-600 hover:bg-amber-50 active:bg-amber-100', activeColor: 'bg-amber-500 border-amber-500 text-white' },
                    { val: 'approved', label: 'Duyệt hiển thị', icon: CheckCircle, color: 'border-emerald-200 text-emerald-600 hover:bg-emerald-50 active:bg-emerald-100', activeColor: 'bg-emerald-500 border-emerald-500 text-white' },
                    { val: 'rejected', label: 'Từ chối', icon: XCircle, color: 'border-rose-200 text-rose-600 hover:bg-rose-50 active:bg-rose-100', activeColor: 'bg-rose-500 border-rose-500 text-white' },
                    { val: 'hidden', label: 'Ẩn đánh giá', icon: EyeOff, color: 'border-slate-300 text-slate-600 hover:bg-slate-50 active:bg-slate-100', activeColor: 'bg-slate-600 border-slate-600 text-white' }
                  ].map((btn) => {
                    const Icon = btn.icon;
                    const isActive = censorStatus === btn.val;
                    return (
                      <button
                        key={btn.val}
                        type="button"
                        onClick={() => setCensorStatus(btn.val)}
                        className={`px-3 py-2 border rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                          isActive ? btn.activeColor : `bg-white ${btn.color}`
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{btn.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reply Textarea */}
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Phản hồi của Homestay</label>
                  <span className="text-[10px] text-slate-400">(Tối thiểu 5 ký tự để phản hồi)</span>
                </div>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Nhập nội dung phản hồi chính thức từ GOKA Homestay đến khách hàng..."
                  rows={4}
                  className="w-full p-4 text-xs bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400 leading-relaxed"
                />
              </div>

              {/* Modal Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-slate-100 justify-end">
                <button
                  type="button"
                  onClick={handleCloseCensor}
                  className="px-5 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-xl shadow-lg shadow-brand-500/10 transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  {submitting ? (
                    'Đang lưu...'
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Xác nhận lưu</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        isOpen={isDeleteOpen}
        title="Xác nhận xóa đánh giá"
        message="Hành động này sẽ xóa vĩnh viễn đánh giá cùng các bình luận phản hồi liên quan khỏi cơ sở dữ liệu của hệ thống. Bạn có chắc chắn muốn thực hiện?"
        onConfirm={handleDeleteReview}
        onClose={() => {
          setIsDeleteOpen(false);
          setDeleteReviewId(null);
        }}
        isLoading={submitting}
      />
    </div>
  );
};

export default ReviewManagement;
