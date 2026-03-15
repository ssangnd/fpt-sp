import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package as PackageIcon, Loader2, Search, Plus, DollarSign, Calendar, FileText, Edit, Eye, X, Save } from 'lucide-react';
import PackageService from '../services/api/PackageService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import './Packages.css';

const Packages = () => {
  const toast = useToast();
  const [packages, setPackages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Dialog states
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    duration_days: 30,
    price: '',
    description: '',
  });

  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    setIsLoading(true);
    try {
      const response = await PackageService.getPackages();
      if (response.success) {
        setPackages(response.data || []);
      }
    } catch (err) {
      console.error('Error loading packages:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải danh sách gói dịch vụ');
      } else {
        toast.error('Đã xảy ra lỗi khi tải danh sách gói dịch vụ');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPackages = packages.filter(pkg => {
    const searchLower = searchTerm.toLowerCase();
    return (
      pkg.name.toLowerCase().includes(searchLower) ||
      pkg.description.toLowerCase().includes(searchLower)
    );
  });

  const handleOpenCreateDialog = () => {
    setEditingPackage(null);
    setFormData({
      name: '',
      duration_days: 30,
      price: '',
      description: '',
    });
    setShowFormDialog(true);
  };

  const handleOpenEditDialog = (pkg) => {
    setEditingPackage(pkg);
    setFormData({
      name: pkg.name || '',
      duration_days: pkg.durationDays || 30,
      price: pkg.price || '',
      description: pkg.description || '',
    });
    setShowFormDialog(true);
  };

  const handleCloseFormDialog = () => {
    setShowFormDialog(false);
    setEditingPackage(null);
    setFormData({
      name: '',
      duration_days: 30,
      price: '',
      description: '',
    });
  };

  const handleViewDetail = async (pkg) => {
    setSelectedPackage(pkg);
    setShowDetailDialog(true);
    setIsLoadingDetail(true);
    
    try {
      const response = await PackageService.getPackageById(pkg.id);
      if (response.success) {
        setSelectedPackage(response.data);
      }
    } catch (err) {
      console.error('Error loading package detail:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải chi tiết gói dịch vụ');
      } else {
        toast.error('Đã xảy ra lỗi khi tải chi tiết gói dịch vụ');
      }
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleCloseDetailDialog = () => {
    setShowDetailDialog(false);
    setSelectedPackage(null);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate
      if (!formData.name.trim()) {
        toast.error('Vui lòng nhập tên gói dịch vụ');
        setIsSubmitting(false);
        return;
      }

      if (!formData.duration_days || formData.duration_days < 1) {
        toast.error('Vui lòng nhập thời hạn hợp lệ (ít nhất 1 ngày)');
        setIsSubmitting(false);
        return;
      }

      if (!formData.price || parseFloat(formData.price) <= 0) {
        toast.error('Vui lòng nhập giá hợp lệ');
        setIsSubmitting(false);
        return;
      }

      const submitData = {
        name: formData.name.trim(),
        duration_days: parseInt(formData.duration_days),
        price: parseFloat(formData.price),
        description: formData.description.trim() || '',
      };

      let response;
      if (editingPackage) {
        // Update
        response = await PackageService.updatePackage(editingPackage.id, submitData);
        if (response.success) {
          toast.success('Cập nhật gói dịch vụ thành công!');
        }
      } else {
        // Create
        response = await PackageService.createPackage(submitData);
        if (response.success) {
          toast.success('Tạo gói dịch vụ thành công!');
        }
      }

      if (response.success) {
        handleCloseFormDialog();
        loadPackages();
      }
    } catch (err) {
      console.error('Error saving package:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          toast.error(`${err.message}: ${detailMessages}`);
        } else {
          toast.error(err.message || 'Không thể lưu gói dịch vụ');
        }
      } else {
        toast.error('Đã xảy ra lỗi khi lưu gói dịch vụ');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditFromDetail = () => {
    if (selectedPackage) {
      handleCloseDetailDialog();
      handleOpenEditDialog(selectedPackage);
    }
  };

  return (
    <div className="packages-page">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div>
          <h1 className="page-title">Quản lý gói dịch vụ</h1>
          <p className="page-subtitle">Quản lý các gói dịch vụ và giá cả</p>
        </div>
        <motion.button
          className="btn-primary"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleOpenCreateDialog}
        >
          <Plus size={20} />
          Thêm gói dịch vụ
        </motion.button>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="packages-filters"
      >
        <div className="search-box">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Tìm kiếm gói dịch vụ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </motion.div>

      {/* Loading State */}
      {isLoading ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="loading-container"
        >
          <Loader2 size={32} className="loading-spinner" />
          <p>Đang tải danh sách gói dịch vụ...</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="packages-table-container"
        >
          {filteredPackages.length === 0 ? (
            <div className="empty-state">
              <PackageIcon size={48} />
              <p>{searchTerm ? 'Không tìm thấy gói dịch vụ nào' : 'Chưa có gói dịch vụ nào'}</p>
            </div>
          ) : (
            <table className="packages-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên gói</th>
                  <th>Thời hạn</th>
                  <th>Giá</th>
                  <th>Mô tả</th>
                  <th>Ngày tạo</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredPackages.map((pkg, index) => (
                  <motion.tr
                    key={pkg.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="package-table-row"
                  >
                    <td>{pkg.id}</td>
                    <td>
                      <div className="package-name-cell">
                        <PackageIcon size={18} />
                        <span className="package-name">{pkg.name}</span>
                      </div>
                    </td>
                    <td>
                      <div className="package-duration-cell">
                        <Calendar size={16} />
                        <span>{pkg.getDurationText()}</span>
                      </div>
                    </td>
                    <td>
                      <div className="package-price-cell">
                        <DollarSign size={16} />
                        <span className="package-price">{pkg.getFormattedPrice()}</span>
                      </div>
                    </td>
                    <td>
                      <div className="package-description-cell">
                        <FileText size={16} />
                        <span className="package-description">{pkg.description || '-'}</span>
                      </div>
                    </td>
                    <td>
                      {pkg.createdAt
                        ? new Date(pkg.createdAt).toLocaleDateString('vi-VN')
                        : '-'}
                    </td>
                    <td>
                      <div className="package-actions">
                        <button
                          className="action-btn view-btn"
                          onClick={() => handleViewDetail(pkg)}
                          title="Xem chi tiết"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="action-btn package-row-edit-btn"
                          onClick={() => handleOpenEditDialog(pkg)}
                          title="Chỉnh sửa"
                        >
                          <Edit size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      )}

      {/* Form Dialog */}
      <AnimatePresence>
        {showFormDialog && (
          <motion.div
            className="package-dialog-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseFormDialog}
          >
            <motion.div
              className="package-dialog-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="package-dialog-header">
                <div className="dialog-title-section">
                  <h2>{editingPackage ? 'Chỉnh sửa' : 'Tạo'} gói dịch vụ</h2>
                </div>
                <button className="dialog-close-btn" onClick={handleCloseFormDialog}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="package-dialog-form">
                <div className="form-group-dialog">
                  <label>Tên gói dịch vụ *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    required
                    placeholder="Nhập tên gói dịch vụ"
                    className="form-input-dialog"
                  />
                </div>

                <div className="form-row-dialog">
                  <div className="form-group-dialog">
                    <label>Thời hạn (ngày) *</label>
                    <input
                      type="number"
                      value={formData.duration_days}
                      onChange={(e) => handleInputChange('duration_days', parseInt(e.target.value) || 0)}
                      required
                      min="1"
                      placeholder="30"
                      className="form-input-dialog"
                    />
                  </div>

                  <div className="form-group-dialog">
                    <label>Giá (VND) *</label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => handleInputChange('price', e.target.value)}
                      required
                      min="0"
                      step="1000"
                      placeholder="2000000"
                      className="form-input-dialog"
                    />
                  </div>
                </div>

                <div className="form-group-dialog">
                  <label>Mô tả</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows="4"
                    placeholder="Nhập mô tả gói dịch vụ"
                    className="form-textarea-dialog"
                  />
                </div>

                <div className="dialog-actions">
                  <button
                    type="button"
                    className="btn-cancel-dialog"
                    onClick={handleCloseFormDialog}
                    disabled={isSubmitting}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn-submit-dialog"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="spinner" />
                        {editingPackage ? 'Đang cập nhật...' : 'Đang tạo...'}
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        {editingPackage ? 'Cập nhật' : 'Tạo'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail Dialog */}
      <AnimatePresence>
        {showDetailDialog && selectedPackage && (
          <motion.div
            className="package-dialog-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseDetailDialog}
          >
            <motion.div
              className="package-dialog-content package-detail-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="package-dialog-header">
                <div className="dialog-title-section">
                  <h2>Chi tiết gói dịch vụ</h2>
                </div>
                <div className="dialog-header-actions">
                  <button
                    className="action-btn package-row-edit-btn"
                    onClick={handleEditFromDetail}
                    title="Chỉnh sửa"
                  >
                    <Edit size={18} />
                  </button>
                  <button className="dialog-close-btn" onClick={handleCloseDetailDialog}>
                    <X size={20} />
                  </button>
                </div>
              </div>

              {isLoadingDetail ? (
                <div className="loading-state-dialog">
                  <Loader2 size={32} className="loading-spinner" />
                  <p>Đang tải chi tiết...</p>
                </div>
              ) : (
                <div className="package-detail-body">
                  <div className="detail-info-group">
                    <div className="detail-info-item">
                      <label>ID</label>
                      <span>{selectedPackage.id}</span>
                    </div>
                    <div className="detail-info-item">
                      <label>Tên gói</label>
                      <span className="detail-value-name">{selectedPackage.name}</span>
                    </div>
                    <div className="detail-info-item">
                      <label>Thời hạn</label>
                      <span className="detail-value-duration">
                        <Calendar size={16} />
                        {selectedPackage.getDurationText()} ({selectedPackage.durationDays} ngày)
                      </span>
                    </div>
                    <div className="detail-info-item">
                      <label>Giá</label>
                      <span className="detail-value-price">
                        <DollarSign size={16} />
                        {selectedPackage.getFormattedPrice()}
                      </span>
                    </div>
                    <div className="detail-info-item full-width">
                      <label>Mô tả</label>
                      <span className="detail-value-description">
                        {selectedPackage.description || 'Chưa có mô tả'}
                      </span>
                    </div>
                    <div className="detail-info-item">
                      <label>Ngày tạo</label>
                      <span>
                        {selectedPackage.createdAt
                          ? new Date(selectedPackage.createdAt).toLocaleDateString('vi-VN', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })
                          : '-'}
                      </span>
                    </div>
                    <div className="detail-info-item">
                      <label>Ngày cập nhật</label>
                      <span>
                        {selectedPackage.updatedAt
                          ? new Date(selectedPackage.updatedAt).toLocaleDateString('vi-VN', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })
                          : '-'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Packages;

