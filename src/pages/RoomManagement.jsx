import React, { useState, useEffect } from 'react';
import roomService from '../services/roomService.js';
import StatusBadge from '../components/StatusBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { toast } from 'react-toastify';
import { Plus, Search, Edit3, Trash2, X, Upload } from 'lucide-react';

const slugify = (text) => {
  if (!text) return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[đĐ]/g, 'd')
    .replace(/([^a-z0-9\s-]|_)+/g, '') // Remove special chars
    .trim()
    .replace(/\s+/g, '-') // Replace space with hyphen
    .replace(/-+/g, '-'); // Collapse multiple hyphens
};

const RoomManagement = () => {
  const [rooms, setRooms] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [capacity, setCapacity] = useState('');

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // File Upload Previews
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [multipleImageFiles, setMultipleImageFiles] = useState([]);
  const [multipleImagePreviews, setMultipleImagePreviews] = useState([]);

  // Form Inputs
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [roomCapacity, setRoomCapacity] = useState('');
  const [status, setStatus] = useState('available');
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [area, setArea] = useState('');
  const [bedCount, setBedCount] = useState('');
  const [quantity, setQuantity] = useState(1);

  const AMENITIES_OPTIONS = [
    { id: 'wifi', name: 'Wifi tốc độ cao' },
    { id: 'wind', name: 'Điều hòa nhiệt độ' },
    { id: 'tv', name: 'Smart TV / Netflix' },
    { id: 'coffee', name: 'Ấm đun / Cafe' },
    { id: 'breakfast', name: 'Bữa sáng miễn phí' },
    { id: 'parking', name: 'Bãi đỗ xe miễn phí' },
    { id: 'pool', name: 'Hồ bơi vô cực' },
    { id: 'kitchen', name: 'Bếp nấu đầy đủ' },
    { id: 'microwave', name: 'Lò vi sóng' },
    { id: 'fridge', name: 'Tủ lạnh mini' },
    { id: 'balcony', name: 'Ban công view đẹp' },
    { id: 'hairdryer', name: 'Máy sấy tóc' },
    { id: 'toiletries', name: 'Khăn tắm & dầu gội' },
    { id: 'bathtub', name: 'Bồn tắm nước nóng' },
    { id: 'washer', name: 'Máy giặt quần áo' },
    { id: 'iron', name: 'Bàn ủi / bàn là' },
    { id: 'housekeeping', name: 'Dịch vụ dọn phòng' },
    { id: 'bbq', name: 'Tiệc nướng BBQ' },
    { id: 'water', name: 'Nước khoáng free' },
    { id: 'safe', name: 'Két sắt an toàn' }
  ];

  const fetchRooms = async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        search: search || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        capacity: capacity || undefined
      };
      const res = await roomService.getAllRooms(params);
      if (res && res.success) {
        setRooms(res.data.rooms);
        setPagination(res.data.pagination);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [search, minPrice, maxPrice, capacity]);

  const handleOpenAddModal = () => {
    setSelectedRoom(null);
    setTitle('');
    setSlug('');
    setDescription('');
    setPrice('');
    setRoomCapacity('');
    setStatus('available');
    setThumbnailFile(null);
    setThumbnailPreview('');
    setMultipleImageFiles([]);
    setMultipleImagePreviews([]);
    setSelectedAmenities([]);
    setArea('');
    setBedCount('');
    setQuantity(1);
    setIsFormOpen(true);
  };

  const formatImageUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `http://localhost:5000${url}`;
  };

  const handleOpenEditModal = (room) => {
    setSelectedRoom(room);
    setTitle(room.title);
    setSlug(room.slug || '');
    setDescription(room.description);
    setPrice(room.price);
    setRoomCapacity(room.capacity);
    setStatus(room.status);
    setThumbnailFile(null);
    setThumbnailPreview(formatImageUrl(room.thumbnail));
    setMultipleImageFiles([]);
    setMultipleImagePreviews(room.images?.map(img => formatImageUrl(img.imageUrl)) || []);
    setSelectedAmenities(room.amenities ? room.amenities.split(',') : []);
    setArea(room.area || '');
    setBedCount(room.bedCount || '');
    setQuantity(room.quantity || 1);
    setIsFormOpen(true);
  };

  const handleOpenDeleteModal = (room) => {
    setSelectedRoom(room);
    setIsDeleteOpen(true);
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleMultipleImagesChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      setMultipleImageFiles(prev => [...prev, ...files]);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setMultipleImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeSelectedImage = (index) => {
    setMultipleImageFiles(prev => prev.filter((_, i) => i !== index));
    setMultipleImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    if (!title || !description || !price || !roomCapacity) {
      toast.warn('Vui lòng điền đầy đủ các thông tin bắt buộc.');
      return;
    }

    setSubmitting(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('slug', slug.trim() ? slug : slugify(title));
    formData.append('description', description);
    formData.append('price', price);
    formData.append('capacity', roomCapacity);
    formData.append('status', status);
    formData.append('amenities', selectedAmenities.join(','));
    formData.append('area', area);
    formData.append('bedCount', bedCount);
    formData.append('quantity', quantity);

    if (thumbnailFile) {
      formData.append('thumbnail', thumbnailFile);
    }
    multipleImageFiles.forEach((file) => {
      formData.append('images', file);
    });

    try {
      let res;
      if (selectedRoom) {
        res = await roomService.updateRoom(selectedRoom.id, formData);
        if (res && res.success) {
          toast.success('Cập nhật phòng homestay thành công!');
          setIsFormOpen(false);
          fetchRooms(pagination.page);
        }
      } else {
        res = await roomService.createRoom(formData);
        if (res && res.success) {
          toast.success('Tạo phòng homestay mới thành công!');
          setIsFormOpen(false);
          fetchRooms(1);
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRoom = async () => {
    if (!selectedRoom) return;
    setSubmitting(true);
    try {
      const res = await roomService.deleteRoom(selectedRoom.id);
      if (res && res.success) {
        toast.success('Xóa phòng thành công!');
        setIsDeleteOpen(false);
        fetchRooms(pagination.page);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý danh sách phòng</h2>
          <p className="text-sm text-slate-500 mt-1">Quản lý thông tin, giá phòng và các tiện nghi homestay</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-2xl shadow-lg shadow-brand-600/20 transition-all"
        >
          <Plus className="w-4 h-4" /> Thêm phòng mới
        </button>
      </div>

      {/* Filter Options */}
      <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-wrap gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-72">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm phòng..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          />
        </div>

        {/* Capacity & Price filters */}
        <div className="flex gap-3 flex-wrap">
          <input
            type="number"
            placeholder="Giá tối thiểu"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-32 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          />
          <input
            type="number"
            placeholder="Giá tối đa"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-32 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          />
          <select
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
          >
            <option value="">Sức chứa</option>
            <option value="1">1 người</option>
            <option value="2">2 người</option>
            <option value="4">4 người</option>
            <option value="6">6 người trở lên</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="py-20">
          <Loader size="lg" />
        </div>
      ) : rooms.length === 0 ? (
        <EmptyState title="Không tìm thấy phòng nào" description="Hãy thêm phòng mới hoặc thay đổi các bộ lọc tìm kiếm." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-3.5">Ảnh đại diện</th>
                  <th className="px-6 py-3.5">Tiêu đề phòng</th>
                  <th className="px-6 py-3.5">Giá / Đêm</th>
                  <th className="px-6 py-3.5">Sức chứa</th>
                  <th className="px-6 py-3.5">Số lượng</th>
                  <th className="px-6 py-3.5">Trạng thái</th>
                  <th className="px-6 py-3.5 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {rooms.map((room) => (
                  <tr key={room.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <img
                        src={formatImageUrl(room.thumbnail) || 'https://images.unsplash.com/photo-1611891405120-449e29a99793'}
                        alt={room.title}
                        className="w-16 h-12 rounded-lg object-cover ring-1 ring-slate-100"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <h4 className="font-bold text-slate-800">{room.title}</h4>
                        <span className="text-xs text-slate-400">/{room.slug}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(room.price)}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{room.capacity} người</td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{room.quantity || 1} phòng</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={room.status} />
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEditModal(room)}
                        className="p-2 hover:bg-brand-50 text-slate-400 hover:text-brand-600 rounded-xl transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenDeleteModal(room)}
                        className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex justify-between items-center px-6 py-4 border-t border-slate-100 bg-slate-50/50">
            <span className="text-xs text-slate-500">
              Trang {pagination.page} trên {pagination.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => fetchRooms(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg shadow-sm hover:bg-slate-50 transition-all disabled:opacity-50"
              >
                Trước đó
              </button>
              <button
                onClick={() => fetchRooms(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg shadow-sm hover:bg-slate-50 transition-all disabled:opacity-50"
              >
                Tiếp theo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE & EDIT FORM MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-2xl border border-slate-100 shadow-xl overflow-hidden my-8 animate-scale-up">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-base">
                {selectedRoom ? 'Cập nhật phòng homestay' : 'Thêm phòng homestay mới'}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveRoom} className="p-6 space-y-5 max-h-[calc(100vh-12rem)] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Title */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                    Tiêu đề phòng <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (!selectedRoom) {
                        setSlug(slugify(e.target.value));
                      }
                    }}
                    placeholder="VD: Deluxe Suite Ocean View"
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
                  />
                </div>

                {/* Slug (Mã phòng) */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                    Mã phòng (Slug / Room Code)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(slugify(e.target.value))}
                    placeholder="Để trống để tự động tạo từ tiêu đề hoặc nhập mã riêng (ví dụ: gk-deluxe-01)"
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Mã phòng duy nhất đại diện cho homestay trên đường dẫn SEO. Nếu để trống, hệ thống sẽ tự động tạo từ tiêu đề phòng.
                  </p>
                </div>

                {/* Price */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                    Giá một đêm (VNĐ) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="VD: 1500000"
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
                  />
                </div>

                {/* Capacity */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                    Sức chứa tối đa (người) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={roomCapacity}
                    onChange={(e) => setRoomCapacity(e.target.value)}
                    placeholder="VD: 2"
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
                  />
                </div>

                {/* Area (m²) */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                    Diện tích phòng (m²)
                  </label>
                  <input
                    type="number"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="VD: 35"
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
                  />
                </div>

                {/* Bed Count */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                    Số lượng giường
                  </label>
                  <input
                    type="number"
                    value={bedCount}
                    onChange={(e) => setBedCount(e.target.value)}
                    placeholder="VD: 2"
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
                  />
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                    Số lượng phòng <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="VD: 5"
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all font-semibold"
                  />
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                    Mô tả chi tiết <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Nhập thông tin mô tả chi tiết căn phòng homestay..."
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all resize-none"
                  ></textarea>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                    Trạng thái ban đầu
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500 focus:bg-white transition-all"
                  >
                    <option value="available">Sẵn sàng đón khách</option>
                    <option value="maintenance">Đang bảo trì / Sửa chữa</option>
                    <option value="booked">Đang có phòng (booked)</option>
                  </select>
                </div>

                {/* Amenities checklist selection */}
                <div className="md:col-span-2 space-y-2">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">
                    Tiện nghi có sẵn
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {AMENITIES_OPTIONS.map((item) => {
                      const isChecked = selectedAmenities.includes(item.id);
                      return (
                        <label key={item.id} className="flex items-center gap-2.5 p-3 border border-slate-100 rounded-xl bg-slate-50/50 hover:bg-slate-50 cursor-pointer text-xs font-semibold text-slate-700">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              if (isChecked) {
                                setSelectedAmenities(selectedAmenities.filter(id => id !== item.id));
                              } else {
                                setSelectedAmenities([...selectedAmenities, item.id]);
                              }
                            }}
                            className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-slate-300"
                          />
                          {item.name}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Single Thumbnail Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">
                  Ảnh đại diện (Thumbnail)
                </label>
                <div className="flex gap-4 items-center">
                  <label className="flex flex-col items-center justify-center w-24 h-20 border border-dashed border-slate-300 rounded-xl cursor-pointer hover:bg-slate-50 hover:border-brand-500 transition-all">
                    <Upload className="w-5 h-5 text-slate-400" />
                    <span className="text-[10px] text-slate-500 font-bold mt-1">Chọn ảnh</span>
                    <input type="file" onChange={handleThumbnailChange} className="hidden" accept="image/*" />
                  </label>
                  {thumbnailPreview && (
                    <div className="relative">
                      <img src={thumbnailPreview} className="w-24 h-20 rounded-xl object-cover" alt="preview" />
                      <button
                        type="button"
                        onClick={() => {
                          setThumbnailFile(null);
                          setThumbnailPreview('');
                        }}
                        className="absolute -top-1.5 -right-1.5 p-0.5 bg-rose-500 text-white rounded-full hover:bg-rose-600 shadow-md"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Multiple Room Images Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide">
                  Danh sách ảnh phòng (Gallery)
                </label>
                <div className="flex flex-wrap gap-3 items-center">
                  <label className="flex flex-col items-center justify-center w-24 h-20 border border-dashed border-slate-300 rounded-xl cursor-pointer hover:bg-slate-50 hover:border-brand-500 transition-all">
                    <Upload className="w-5 h-5 text-slate-400" />
                    <span className="text-[10px] text-slate-500 font-bold mt-1">Chọn ảnh</span>
                    <input type="file" multiple onChange={handleMultipleImagesChange} className="hidden" accept="image/*" />
                  </label>
                  {multipleImagePreviews.map((preview, idx) => (
                    <div className="relative" key={idx}>
                      <img src={preview} className="w-24 h-20 rounded-xl object-cover" alt={`gallery-${idx}`} />
                      <button
                        type="button"
                        onClick={() => removeSelectedImage(idx)}
                        className="absolute -top-1.5 -right-1.5 p-0.5 bg-rose-500 text-white rounded-full hover:bg-rose-600 shadow-md"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all"
                >
                  Đóng lại
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-xl shadow-lg shadow-brand-600/20 transition-all disabled:opacity-50"
                >
                  {submitting ? <Loader size="sm" className="!border-white border-t-transparent" /> : 'Lưu lại'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        isOpen={isDeleteOpen}
        title="Xác nhận xóa phòng"
        message={`Bạn có chắc chắn muốn xóa phòng "${selectedRoom?.title}"? Hành động này sẽ không thể khôi phục dữ liệu phòng này.`}
        onConfirm={handleDeleteRoom}
        onClose={() => setIsDeleteOpen(false)}
        isLoading={submitting}
      />
    </div>
  );
};

export default RoomManagement;
