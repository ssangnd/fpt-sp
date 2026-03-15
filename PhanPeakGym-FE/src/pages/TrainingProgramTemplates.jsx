import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Loader2, Search, Calendar, User, Dumbbell, ChevronRight, Plus, X, Save } from 'lucide-react';
import TrainingProgramService from '../services/api/TrainingProgramService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import { getCurrentLanguage } from '../utils/language';
import AuthService from '../services/api/AuthService';
import './TrainingProgramTemplates.css';

const TrainingProgramTemplates = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentLang] = useState(getCurrentLanguage());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    week: 1,
    is_active: true,
  });

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    setIsLoading(true);
    try {
      const response = await TrainingProgramService.getTemplates({ activeOnly: true });
      if (response.success) {
        setTemplates(response.data || []);
      }
    } catch (err) {
      console.error('Error loading templates:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải danh sách lịch tập');
      } else {
        toast.error('Đã xảy ra lỗi khi tải danh sách lịch tập');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTemplates = templates.filter(template =>
    template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    template.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenCreateModal = () => {
    setFormData({
      name: '',
      description: '',
      week: 1,
      is_active: true,
    });
    setShowCreateModal(true);
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setFormData({
      name: '',
      description: '',
      week: 1,
      is_active: true,
    });
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!formData.name.trim()) {
        toast.error('Vui lòng nhập tên mẫu bài tập');
        setIsSubmitting(false);
        return;
      }

      const currentUser = AuthService.getCurrentUser();
      if (!currentUser || !currentUser.id) {
        toast.error('Không thể lấy thông tin người dùng');
        setIsSubmitting(false);
        return;
      }

      const submitData = {
        name: formData.name.trim(),
        description: formData.description.trim() || '',
        week: parseInt(formData.week) || 1,
        created_by: currentUser.id,
        is_active: formData.is_active,
      };

      const response = await TrainingProgramService.createTemplate(submitData);

      if (response.success) {
        toast.success('Tạo mẫu bài tập thành công!');
        handleCloseCreateModal();
        // Navigate to create sections page
        navigate(`/dashboard/training-templates/${response.data.id}/create-sections`);
      }
    } catch (err) {
      console.error('Error creating template:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          toast.error(`${err.message}: ${detailMessages}`);
        } else {
          toast.error(err.message || 'Không thể tạo mẫu bài tập');
        }
      } else {
        toast.error('Đã xảy ra lỗi khi tạo mẫu bài tập');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="training-templates-page">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div>
          <h1 className="page-title">Quản lý kho lịch tập</h1>
          <p className="page-subtitle">Quản lý các mẫu lịch tập có sẵn</p>
        </div>
        <motion.button
          className="btn-primary"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleOpenCreateModal}
        >
          <Plus size={20} />
          Tạo mẫu bài tập
        </motion.button>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="templates-filters"
      >
        <div className="search-box">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Tìm kiếm lịch tập..."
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
          <p>Đang tải danh sách lịch tập...</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="templates-grid"
        >
          {filteredTemplates.length === 0 ? (
            <div className="empty-state">
              <ClipboardList size={48} />
              <p>{searchTerm ? 'Không tìm thấy lịch tập nào' : 'Chưa có lịch tập nào'}</p>
            </div>
          ) : (
            filteredTemplates.map((template, index) => (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="template-card"
              >
                <div className="template-card-header">
                  <div className="template-icon">
                    <ClipboardList size={24} />
                  </div>
                  <div className="template-header-info">
                    <h3 className="template-name">{template.name}</h3>
                    <div className="template-meta">
                      <span className="template-week">Tuần {template.week}</span>
                      {template.isActive && (
                        <span className="template-status active">Đang hoạt động</span>
                      )}
                    </div>
                  </div>
                </div>

                <p className="template-description">{template.description || 'Chưa có mô tả'}</p>

                <div className="template-stats">
                  <div className="stat-item">
                    <Calendar size={16} />
                    <span>{template.getSectionCount()} ngày tập</span>
                  </div>
                  <div className="stat-item">
                    <Dumbbell size={16} />
                    <span>{template.getTotalExerciseCount()} bài tập</span>
                  </div>
                </div>

                <div className="template-sections-preview">
                  <div className="sections-header">
                    <span className="sections-label">Các ngày tập:</span>
                  </div>
                  <div className="sections-list">
                    {template.sections.slice(0, 3).map((section) => (
                      <div key={section.id} className="section-preview-item">
                        <span className="section-day">{section.getDayOfWeekText()}</span>
                        <span className="section-name">{section.sectionName}</span>
                        <span className="section-exercises">({section.getExerciseCount()} bài)</span>
                      </div>
                    ))}
                    {template.sections.length > 3 && (
                      <div className="section-preview-more">
                        +{template.sections.length - 3} ngày khác
                      </div>
                    )}
                  </div>
                </div>

                <div className="template-footer">
                  <div className="template-creator">
                    <User size={14} />
                    <span>{template.getCreatorName()}</span>
                  </div>
                  <div className="template-date">
                    {template.getFormattedCreatedDate()}
                  </div>
                </div>

                <div className="template-actions">
                  <button 
                    className="view-template-btn"
                    onClick={() => navigate(`/dashboard/training-templates/${template.id}`)}
                  >
                    Xem chi tiết
                    <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      )}

      {/* Create Template Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseCreateModal}
          >
            <motion.div
              className="modal-content template-create-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <div>
                  <h2>Tạo mẫu bài tập mới</h2>
                  <p className="modal-subtitle">Tạo mẫu lịch tập mới</p>
                </div>
                <button className="modal-close-btn" onClick={handleCloseCreateModal}>
                  <X size={20} />
                </button>
              </div>

              <form className="template-create-form" onSubmit={handleCreateTemplate}>
                <div className="form-group">
                  <label>Tên mẫu bài tập *</label>
                  <input
                    type="text"
                    placeholder="Week 1 - Beginner Program"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    required
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label>Mô tả</label>
                  <textarea
                    placeholder="Mô tả về mẫu bài tập..."
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows="3"
                    className="form-textarea"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Tuần *</label>
                    <input
                      type="number"
                      placeholder="1"
                      min="1"
                      value={formData.week}
                      onChange={(e) => handleInputChange('week', parseInt(e.target.value) || 1)}
                      required
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>Trạng thái</label>
                    <select
                      value={formData.is_active ? 'true' : 'false'}
                      onChange={(e) => handleInputChange('is_active', e.target.value === 'true')}
                      className="form-select"
                    >
                      <option value="true">Đang hoạt động</option>
                      <option value="false">Không hoạt động</option>
                    </select>
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleCloseCreateModal}
                    disabled={isSubmitting}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="spinner" />
                        Đang tạo...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Tạo và tiếp tục
                      </>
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

export default TrainingProgramTemplates;

