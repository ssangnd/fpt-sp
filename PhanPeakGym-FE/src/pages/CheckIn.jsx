import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Weight, Ruler, Image as ImageIcon, X, Calendar, Loader2, Plus, Upload, Trash2 } from 'lucide-react';
import CheckInService from '../services/api/CheckInService';
import ClientService from '../services/api/ClientService';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import './CheckIn.css';

const CheckIn = () => {
  useDocumentTitle('Check in');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('all');
  const [selectedCheckIn, setSelectedCheckIn] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [checkIns, setCheckIns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { error: showErrorToast, success: showSuccessToast } = useToast();
  
  // Form dialog states
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    client_id: '',
    weight: '',
    body_fat: '',
    neck: '',
    chest: '',
    waist: '',
    hip: '',
    thigh: '',
    note: '',
    images: [],
  });

  useEffect(() => {
    fetchCheckIns();
  }, []);

  const fetchCheckIns = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await CheckInService.getCheckIns();
      if (response.success) {
        setCheckIns(response.data);
      } else {
        throw new Error(response.message || 'Không thể tải danh sách check-in');
      }
    } catch (err) {
      const errorMessage = err.message || 'Không thể tải danh sách check-in';
      setError(errorMessage);
      showErrorToast(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const filteredCheckIns = checkIns.filter(checkIn => {
    const matchesSearch = checkIn.memberName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = filterDate === 'all' || checkIn.date === filterDate;
    return matchesSearch && matchesDate;
  });

  const uniqueDates = [...new Set(checkIns.map(ci => ci.date))].sort().reverse();

  const handleRowClick = (checkIn) => {
    // Only open modal if there are images
    if (checkIn.images && checkIn.images.length > 0) {
      setSelectedCheckIn(checkIn);
      setSelectedImageIndex(0);
      setShowImageModal(true);
    }
  };

  const handleThumbnailClick = (index) => {
    setSelectedImageIndex(index);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      return 'N/A';
    }
  };

  const getBMICategory = (bmi) => {
    if (!bmi || bmi === 0) return { label: 'N/A', color: '#6b7280' };
    if (bmi < 18.5) return { label: 'Thiếu cân', color: '#3b82f6' };
    if (bmi < 23) return { label: 'Bình thường', color: '#22c55e' };
    if (bmi < 25) return { label: 'Thừa cân', color: '#f59e0b' };
    return { label: 'Béo phì', color: '#ef4444' };
  };

  const loadClients = async () => {
    try {
      setLoadingClients(true);
      const response = await ClientService.getClients();
      if (response.success) {
        setClients(response.data);
      }
    } catch (err) {
      showErrorToast('Không thể tải danh sách khách hàng');
    } finally {
      setLoadingClients(false);
    }
  };

  const handleOpenFormDialog = () => {
    setShowFormDialog(true);
    loadClients();
  };

  const handleCloseFormDialog = () => {
    setShowFormDialog(false);
    setFormData({
      client_id: '',
      weight: '',
      body_fat: '',
      neck: '',
      chest: '',
      waist: '',
      hip: '',
      thigh: '',
      note: '',
      images: [],
    });
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...files],
    }));
  };

  const handleRemoveImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.client_id) {
      showErrorToast('Vui lòng chọn khách hàng');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await CheckInService.createCheckIn({
        client_id: parseInt(formData.client_id),
        weight: parseFloat(formData.weight) || 0,
        body_fat: parseFloat(formData.body_fat) || 0,
        neck: parseFloat(formData.neck) || 0,
        chest: parseFloat(formData.chest) || 0,
        waist: parseFloat(formData.waist) || 0,
        hip: parseFloat(formData.hip) || 0,
        thigh: parseFloat(formData.thigh) || 0,
        note: formData.note || '',
        images: formData.images,
      });

      if (response.success) {
        showSuccessToast('Tạo check-in thành công!');
        handleCloseFormDialog();
        fetchCheckIns(); // Refresh list
      }
    } catch (err) {
      showErrorToast(err.message || 'Không thể tạo check-in');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="checkin-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div>
          <h1 className="page-title">Quản lý check in</h1>
          <p className="page-subtitle">Theo dõi số kg, chiều cao và ảnh check in của khách hàng</p>
        </div>
        <button className="create-checkin-btn" onClick={handleOpenFormDialog}>
          <Plus size={20} />
          Tạo check-in
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="checkin-filters"
      >
        <div className="search-box">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Tìm kiếm khách hàng..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-group">
          <Filter size={18} />
          <select
            className="filter-select"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          >
            <option value="all">Tất cả ngày</option>
            {uniqueDates.map(date => (
              <option key={date} value={date}>{formatDate(date)}</option>
            ))}
          </select>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="checkin-table-container"
      >
        {loading ? (
          <div className="checkin-loading">
            <Loader2 size={32} className="spinner" />
            <p>Đang tải dữ liệu...</p>
          </div>
        ) : error ? (
          <div className="checkin-error">
            <p>{error}</p>
            <button onClick={fetchCheckIns} className="retry-button">
              Thử lại
            </button>
          </div>
        ) : (
          <table className="checkin-table">
            <thead>
              <tr>
                <th>Khách hàng</th>
                <th>Ngày check in</th>
                <th>Cân nặng (kg)</th>
                <th>Chiều cao (cm)</th>
                <th>BMI</th>
                <th>Số ảnh</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {filteredCheckIns.length > 0 ? (
                filteredCheckIns.map((checkIn, index) => {
                  const bmiCategory = getBMICategory(checkIn.bmi);
                  return (
                    <motion.tr
                      key={checkIn.id}
                      className="checkin-table-row"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handleRowClick(checkIn)}
                      style={{ cursor: checkIn.images && checkIn.images.length > 0 ? 'pointer' : 'default' }}
                    >
                      <td>
                        <div className="checkin-member-cell">
                          <div className="checkin-member-avatar">
                            {checkIn.client?.avatar ? (
                              <img 
                                src={checkIn.client.avatar} 
                                alt={checkIn.memberName}
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  const fallback = e.target.nextElementSibling;
                                  if (fallback) fallback.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <span style={{ display: checkIn.client?.avatar ? 'none' : 'flex' }}>
                              {checkIn.memberName && checkIn.memberName.length > 0
                                ? checkIn.memberName.charAt(checkIn.memberName.length - 1)
                                : '?'}
                            </span>
                            {checkIn.client?.avatar && (
                              <div className="avatar-zoom-overlay">
                                <img src={checkIn.client.avatar} alt={checkIn.memberName} />
                              </div>
                            )}
                          </div>
                          <span className="checkin-member-name">{checkIn.memberName || 'Unknown'}</span>
                        </div>
                      </td>
                      <td>
                        <div className="checkin-date-cell">
                          <Calendar size={14} />
                          <span>{formatDate(checkIn.date)}</span>
                        </div>
                      </td>
                      <td>
                        <div className="checkin-weight-cell">
                          <Weight size={14} />
                          <span className="weight-value">{checkIn.weight || 'N/A'} kg</span>
                        </div>
                      </td>
                      <td>
                        <div className="checkin-height-cell">
                          <Ruler size={14} />
                          <span className="height-value">{checkIn.height || 'N/A'} cm</span>
                        </div>
                      </td>
                      <td>
                        <div className="checkin-bmi-cell">
                          <span className="bmi-value">{checkIn.bmi ? checkIn.bmi.toFixed(1) : 'N/A'}</span>
                          <span className="bmi-category" style={{ color: bmiCategory.color }}>
                            {bmiCategory.label}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="checkin-images-count">
                          <ImageIcon size={16} />
                          <span>{checkIn.images?.length || 0} ảnh</span>
                        </div>
                      </td>
                      <td>
                        <span className="checkin-notes">{checkIn.notes || '-'}</span>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="no-checkins">
                    <p>Không tìm thấy check in nào</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </motion.div>

      {/* Image Modal */}
      <AnimatePresence>
        {showImageModal && selectedCheckIn && (
          <motion.div
            className="checkin-image-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowImageModal(false)}
          >
            <motion.div
              className="checkin-image-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="image-modal-header">
                <div>
                  <h2>Check in của {selectedCheckIn.memberName}</h2>
                  <div className="image-modal-date">
                    <Calendar size={16} />
                    <span>{formatDate(selectedCheckIn.date)}</span>
                  </div>
                </div>
                <button className="modal-close-btn" onClick={() => setShowImageModal(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="image-modal-body">
                {/* Left Side - Images */}
                <div className="image-modal-left">
                  {selectedCheckIn.images && selectedCheckIn.images.length > 0 ? (
                    <>
                      {/* Main Image */}
                      <div className="image-modal-main">
                        <motion.img
                          key={selectedImageIndex}
                          src={selectedCheckIn.images[selectedImageIndex]}
                          alt={`Check in ${selectedImageIndex + 1}`}
                          className="main-image"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3 }}
                        />
                        <div className="main-image-number">
                          Ảnh {selectedImageIndex + 1} / {selectedCheckIn.images.length}
                        </div>
                      </div>

                      {/* Thumbnail Gallery */}
                      {selectedCheckIn.images.length > 1 && (
                        <div className="image-thumbnail-gallery">
                          {selectedCheckIn.images.map((image, index) => (
                            <motion.div
                              key={index}
                              className={`thumbnail-item ${index === selectedImageIndex ? 'active' : ''}`}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.05 }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleThumbnailClick(index)}
                            >
                              <img src={image} alt={`Thumbnail ${index + 1}`} />
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="no-images-message">
                      <ImageIcon size={48} />
                      <p>Không có ảnh check-in</p>
                    </div>
                  )}
                </div>

                {/* Right Side - Stats */}
                <div className="image-modal-right">
                  {/* Stats Cards */}
                  <div className="image-modal-stats">
                    <motion.div
                      className="stat-card weight-card"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <div className="stat-icon">
                        <Weight size={24} />
                      </div>
                      <div className="stat-content">
                        <div className="stat-label">Cân nặng</div>
                        <div className="stat-value">{selectedCheckIn.weight} <span className="stat-unit">kg</span></div>
                      </div>
                    </motion.div>

                    <motion.div
                      className="stat-card height-card"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <div className="stat-icon">
                        <Ruler size={24} />
                      </div>
                      <div className="stat-content">
                        <div className="stat-label">Chiều cao</div>
                        <div className="stat-value">{selectedCheckIn.height || 'N/A'} <span className="stat-unit">cm</span></div>
                      </div>
                    </motion.div>

                    <motion.div
                      className="stat-card bmi-card"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <div className="stat-icon" style={{ color: getBMICategory(selectedCheckIn.bmi).color }}>
                        <span className="bmi-icon-text">BMI</span>
                      </div>
                      <div className="stat-content">
                        <div className="stat-label">Chỉ số BMI</div>
                        <div className="stat-value" style={{ color: getBMICategory(selectedCheckIn.bmi).color }}>
                          {selectedCheckIn.bmi ? selectedCheckIn.bmi.toFixed(1) : 'N/A'}
                        </div>
                        <div className="stat-category" style={{ color: getBMICategory(selectedCheckIn.bmi).color }}>
                          {getBMICategory(selectedCheckIn.bmi).label}
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {selectedCheckIn.notes && (
                    <div className="image-modal-notes">
                      <h4>Ghi chú</h4>
                      <p>{selectedCheckIn.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Check-in Form Dialog */}
      <AnimatePresence>
        {showFormDialog && (
          <motion.div
            className="checkin-form-dialog-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseFormDialog}
          >
            <motion.div
              className="checkin-form-dialog-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="checkin-form-dialog-header">
                <h2>Tạo check-in mới</h2>
                <button className="dialog-close-btn" onClick={handleCloseFormDialog}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="checkin-form-dialog-form">
                <div className="form-group-checkin">
                  <label>Khách hàng *</label>
                  <select
                    value={formData.client_id}
                    onChange={(e) => handleInputChange('client_id', e.target.value)}
                    required
                    className="form-input-checkin"
                    disabled={loadingClients}
                  >
                    <option value="">Chọn khách hàng</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.fullName || 'Unknown'} - {client.phone || 'N/A'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row-checkin">
                  <div className="form-group-checkin">
                    <label>Cân nặng (kg) *</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.weight}
                      onChange={(e) => handleInputChange('weight', e.target.value)}
                      required
                      placeholder="0"
                      className="form-input-checkin"
                    />
                  </div>

                  <div className="form-group-checkin">
                    <label>Tỷ lệ mỡ (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.body_fat}
                      onChange={(e) => handleInputChange('body_fat', e.target.value)}
                      placeholder="0"
                      className="form-input-checkin"
                    />
                  </div>
                </div>

                <div className="form-row-checkin">
                  <div className="form-group-checkin">
                    <label>Vòng cổ (cm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.neck}
                      onChange={(e) => handleInputChange('neck', e.target.value)}
                      placeholder="0"
                      className="form-input-checkin"
                    />
                  </div>

                  <div className="form-group-checkin">
                    <label>Vòng ngực (cm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.chest}
                      onChange={(e) => handleInputChange('chest', e.target.value)}
                      placeholder="0"
                      className="form-input-checkin"
                    />
                  </div>
                </div>

                <div className="form-row-checkin">
                  <div className="form-group-checkin">
                    <label>Vòng eo (cm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.waist}
                      onChange={(e) => handleInputChange('waist', e.target.value)}
                      placeholder="0"
                      className="form-input-checkin"
                    />
                  </div>

                  <div className="form-group-checkin">
                    <label>Vòng hông (cm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.hip}
                      onChange={(e) => handleInputChange('hip', e.target.value)}
                      placeholder="0"
                      className="form-input-checkin"
                    />
                  </div>
                </div>

                <div className="form-row-checkin">
                  <div className="form-group-checkin">
                    <label>Vòng đùi (cm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.thigh}
                      onChange={(e) => handleInputChange('thigh', e.target.value)}
                      placeholder="0"
                      className="form-input-checkin"
                    />
                  </div>
                </div>

                <div className="form-group-checkin">
                  <label>Ghi chú</label>
                  <textarea
                    value={formData.note}
                    onChange={(e) => handleInputChange('note', e.target.value)}
                    placeholder="Nhập ghi chú..."
                    rows="3"
                    className="form-input-checkin"
                  />
                </div>

                <div className="form-group-checkin">
                  <label>Ảnh check-in</label>
                  <div className="image-upload-section">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                      className="image-upload-input"
                      id="checkin-images-upload"
                    />
                    <label htmlFor="checkin-images-upload" className="image-upload-label">
                      <Upload size={18} />
                      Chọn ảnh
                    </label>
                    {formData.images.length > 0 && (
                      <div className="image-preview-list">
                        {formData.images.map((image, index) => (
                          <div key={index} className="image-preview-item">
                            <img
                              src={URL.createObjectURL(image)}
                              alt={`Preview ${index + 1}`}
                              className="image-preview"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(index)}
                              className="image-remove-btn"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="checkin-form-dialog-actions">
                  <button
                    type="button"
                    onClick={handleCloseFormDialog}
                    className="btn-cancel"
                    disabled={isSubmitting}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn-submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="spinner" />
                        Đang tạo...
                      </>
                    ) : (
                      'Tạo check-in'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CheckIn;

