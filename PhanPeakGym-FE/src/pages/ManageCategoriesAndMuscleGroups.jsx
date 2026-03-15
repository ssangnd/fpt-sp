import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Dumbbell, Target, Loader2, Globe, Plus, X, Save, Edit } from 'lucide-react';
import ExerciseService from '../services/api/ExerciseService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import { getCurrentLanguage } from '../utils/language';
import './ManageCategoriesAndMuscleGroups.css';

const ManageCategoriesAndMuscleGroups = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('categories'); // 'categories' or 'muscle-groups'
  const [currentLang, setCurrentLang] = useState(getCurrentLanguage());
  
  // Categories state
  const [categories, setCategories] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  
  // Muscle Groups state
  const [muscleGroups, setMuscleGroups] = useState([]);
  const [isLoadingMuscleGroups, setIsLoadingMuscleGroups] = useState(false);

  // Dialog state
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null for create, item object for edit
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: { vi: '', en: '' },
    icon: '',
  });

  useEffect(() => {
    if (activeTab === 'categories') {
      loadCategories();
    } else {
      loadMuscleGroups();
    }
  }, [activeTab, currentLang]);

  const loadCategories = async () => {
    setIsLoadingCategories(true);
    try {
      const response = await ExerciseService.getCategories({ lang: currentLang });
      if (response.success) {
        setCategories(response.data || []);
      }
    } catch (err) {
      console.error('Error loading categories:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải danh sách loại bài tập');
      } else {
        toast.error('Đã xảy ra lỗi khi tải danh sách loại bài tập');
      }
    } finally {
      setIsLoadingCategories(false);
    }
  };

  const loadMuscleGroups = async () => {
    setIsLoadingMuscleGroups(true);
    try {
      const response = await ExerciseService.getMuscleGroups({ lang: currentLang });
      if (response.success) {
        setMuscleGroups(response.data || []);
      }
    } catch (err) {
      console.error('Error loading muscle groups:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải danh sách nhóm cơ');
      } else {
        toast.error('Đã xảy ra lỗi khi tải danh sách nhóm cơ');
      }
    } finally {
      setIsLoadingMuscleGroups(false);
    }
  };

  const handleOpenCreateDialog = () => {
    setEditingItem(null);
    setFormData({
      code: '',
      name: { vi: '', en: '' },
      icon: '',
    });
    setShowCreateDialog(true);
  };

  const handleOpenEditDialog = (item) => {
    setEditingItem(item);
    setFormData({
      code: item.code || '',
      name: item.name || { vi: item.getName('vi') || '', en: item.getName('en') || '' },
      icon: item.icon || '',
    });
    setShowCreateDialog(true);
  };

  const handleCloseCreateDialog = () => {
    setShowCreateDialog(false);
    setEditingItem(null);
    setFormData({
      code: '',
      name: { vi: '', en: '' },
      icon: '',
    });
  };

  const handleInputChange = (field, value) => {
    if (field === 'name') {
      setFormData(prev => ({
        ...prev,
        name: {
          ...prev.name,
          [currentLang]: value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate
      if (!formData.code.trim()) {
        toast.error('Vui lòng nhập code');
        setIsSubmitting(false);
        return;
      }

      if (!formData.name.vi && !formData.name.en) {
        toast.error('Vui lòng nhập tên (ít nhất một ngôn ngữ)');
        setIsSubmitting(false);
        return;
      }

      const submitData = {
        code: formData.code.trim(),
        name: {
          vi: formData.name.vi || '',
          en: formData.name.en || '',
        },
        icon: formData.icon.trim() || null,
      };

      let response;
      if (editingItem) {
        // Update
        if (activeTab === 'categories') {
          response = await ExerciseService.updateCategory(editingItem.id, submitData);
        } else {
          response = await ExerciseService.updateMuscleGroup(editingItem.id, submitData);
        }
        
        if (response.success) {
          toast.success(activeTab === 'categories' ? 'Cập nhật loại bài tập thành công!' : 'Cập nhật nhóm cơ thành công!');
        }
      } else {
        // Create
        if (activeTab === 'categories') {
          response = await ExerciseService.createCategory(submitData);
        } else {
          response = await ExerciseService.createMuscleGroup(submitData);
        }
        
        if (response.success) {
          toast.success(activeTab === 'categories' ? 'Tạo loại bài tập thành công!' : 'Tạo nhóm cơ thành công!');
        }
      }

      if (response.success) {
        handleCloseCreateDialog();
        // Reload data
        if (activeTab === 'categories') {
          loadCategories();
        } else {
          loadMuscleGroups();
        }
      }
    } catch (err) {
      console.error('Error saving:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          toast.error(`${err.message}: ${detailMessages}`);
        } else {
          toast.error(err.message || 'Không thể tạo');
        }
      } else {
        toast.error('Đã xảy ra lỗi khi tạo');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="manage-categories-muscle-groups-page">
      {/* Header */}
      <motion.div
        className="page-header-manage"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="header-left-manage">
          <button
            className="back-button-manage"
            onClick={() => navigate('/dashboard/exercises')}
          >
            <ArrowLeft size={20} />
            <span>Quay lại</span>
          </button>
          <div className="header-title-section-manage">
            <div className="header-icon-manage">
              <Dumbbell size={24} />
            </div>
            <div>
              <h1 className="page-title-manage">Quản lý loại và nhóm cơ</h1>
              <p className="page-subtitle-manage">Quản lý danh mục bài tập và nhóm cơ</p>
            </div>
          </div>
        </div>
        <div className="header-actions-manage">
          <div className="language-toggle-manage">
            <button
              type="button"
              className={`lang-btn-manage ${currentLang === 'vi' ? 'active' : ''}`}
              onClick={() => setCurrentLang('vi')}
              title="Tiếng Việt"
            >
              VI
            </button>
            <button
              type="button"
              className={`lang-btn-manage ${currentLang === 'en' ? 'active' : ''}`}
              onClick={() => setCurrentLang('en')}
              title="English"
            >
              EN
            </button>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div
        className="tabs-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <div className="tabs-header-wrapper">
          <div className="tabs-header">
            <button
              className={`tab-button ${activeTab === 'categories' ? 'active' : ''}`}
              onClick={() => setActiveTab('categories')}
            >
              <Dumbbell size={18} />
              <span>Loại bài tập</span>
            </button>
            <button
              className={`tab-button ${activeTab === 'muscle-groups' ? 'active' : ''}`}
              onClick={() => setActiveTab('muscle-groups')}
            >
              <Target size={18} />
              <span>Nhóm cơ</span>
            </button>
          </div>
          <motion.button
            className="btn-create-tab"
            onClick={handleOpenCreateDialog}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus size={18} />
            <span>Tạo {activeTab === 'categories' ? 'loại bài tập' : 'nhóm cơ'}</span>
          </motion.button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          <AnimatePresence mode="wait">
            {activeTab === 'categories' ? (
              <motion.div
                key="categories"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="tab-panel"
              >
                {isLoadingCategories ? (
                  <div className="loading-state">
                    <Loader2 size={32} className="loading-spinner" />
                    <p>Đang tải danh sách loại bài tập...</p>
                  </div>
                ) : (
                  <div className="table-container">
                    {categories.length === 0 ? (
                      <div className="empty-state">
                        <Dumbbell size={48} />
                        <p>Chưa có loại bài tập nào</p>
                      </div>
                    ) : (
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Tên</th>
                            <th>Code</th>
                            <th>Icon</th>
                            <th>Hành động</th>
                          </tr>
                        </thead>
                        <tbody>
                          {categories.map((category, index) => (
                            <motion.tr
                              key={category.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="table-row"
                            >
                              <td>{category.id}</td>
                              <td>
                                <div className="table-cell-name">
                                  {category.icon && (
                                    <div className="table-icon">
                                      <img src={category.icon} alt={category.getName(currentLang)} />
                                    </div>
                                  )}
                                  <span>{category.getName(currentLang)}</span>
                                </div>
                              </td>
                              <td>
                                <span className="code-badge">{category.code}</span>
                              </td>
                              <td>
                                {category.icon ? (
                                  <div className="icon-preview">
                                    <img src={category.icon} alt="Icon" />
                                  </div>
                                ) : (
                                  <span className="no-icon">-</span>
                                )}
                              </td>
                              <td>
                                <button
                                  className="action-btn edit-btn"
                                  onClick={() => handleOpenEditDialog(category)}
                                  title="Chỉnh sửa"
                                >
                                  <Edit size={16} />
                                </button>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="muscle-groups"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="tab-panel"
              >
                {isLoadingMuscleGroups ? (
                  <div className="loading-state">
                    <Loader2 size={32} className="loading-spinner" />
                    <p>Đang tải danh sách nhóm cơ...</p>
                  </div>
                ) : (
                  <div className="table-container">
                    {muscleGroups.length === 0 ? (
                      <div className="empty-state">
                        <Target size={48} />
                        <p>Chưa có nhóm cơ nào</p>
                      </div>
                    ) : (
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Tên</th>
                            <th>Code</th>
                            <th>Icon</th>
                            <th>Hành động</th>
                          </tr>
                        </thead>
                        <tbody>
                          {muscleGroups.map((muscleGroup, index) => (
                            <motion.tr
                              key={muscleGroup.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="table-row"
                            >
                              <td>{muscleGroup.id}</td>
                              <td>
                                <div className="table-cell-name">
                                  {muscleGroup.icon && (
                                    <div className="table-icon">
                                      <img src={muscleGroup.icon} alt={muscleGroup.getName(currentLang)} />
                                    </div>
                                  )}
                                  <span>{muscleGroup.getName(currentLang)}</span>
                                </div>
                              </td>
                              <td>
                                <span className="code-badge">{muscleGroup.code}</span>
                              </td>
                              <td>
                                {muscleGroup.icon ? (
                                  <div className="icon-preview">
                                    <img src={muscleGroup.icon} alt="Icon" />
                                  </div>
                                ) : (
                                  <span className="no-icon">-</span>
                                )}
                              </td>
                              <td>
                                <button
                                  className="action-btn edit-btn"
                                  onClick={() => handleOpenEditDialog(muscleGroup)}
                                  title="Chỉnh sửa"
                                >
                                  <Edit size={16} />
                                </button>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Create Dialog */}
      <AnimatePresence>
        {showCreateDialog && (
          <motion.div
            className="create-dialog-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseCreateDialog}
          >
            <motion.div
              className="create-dialog-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="create-dialog-header">
                <div className="dialog-title-section">
                  <h2>{editingItem ? 'Chỉnh sửa' : 'Tạo'} {activeTab === 'categories' ? 'loại bài tập' : 'nhóm cơ'}</h2>
                </div>
                <button className="dialog-close-btn" onClick={handleCloseCreateDialog}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="create-dialog-form">
                <div className="form-group-dialog">
                  <label>Code *</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => handleInputChange('code', e.target.value)}
                    required
                    placeholder="strength, cardio, etc."
                    className="form-input-dialog"
                  />
                </div>

                <div className="form-group-dialog">
                  <label>
                    Tên ({currentLang === 'vi' ? 'Tiếng Việt' : 'English'}) *
                  </label>
                  <input
                    type="text"
                    value={formData.name[currentLang] || ''}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    required
                    placeholder={currentLang === 'vi' ? 'Nhập tên (Tiếng Việt)' : 'Enter name (English)'}
                    className="form-input-dialog"
                  />
                  {formData.name[currentLang === 'vi' ? 'en' : 'vi'] && (
                    <div className="form-hint-dialog">
                      {currentLang === 'vi' ? 'English' : 'Tiếng Việt'}: {formData.name[currentLang === 'vi' ? 'en' : 'vi']}
                    </div>
                  )}
                </div>

                <div className="form-group-dialog">
                  <label>Icon</label>
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => handleInputChange('icon', e.target.value)}
                    placeholder="dumbbell, target, etc. (optional)"
                    className="form-input-dialog"
                  />
                </div>

                <div className="dialog-actions">
                  <button
                    type="button"
                    className="btn-cancel-dialog"
                    onClick={handleCloseCreateDialog}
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
                        {editingItem ? 'Đang cập nhật...' : 'Đang tạo...'}
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        {editingItem ? 'Cập nhật' : 'Tạo'}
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

export default ManageCategoriesAndMuscleGroups;

