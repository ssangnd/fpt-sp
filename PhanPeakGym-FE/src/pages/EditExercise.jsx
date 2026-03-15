import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Save, Loader2, Video, Image as ImageIcon, Dumbbell, Globe, CheckCircle2, Target, Upload, X, Trash2, AlertTriangle } from 'lucide-react';
import ExerciseService from '../services/api/ExerciseService';
import { ApiError } from '../services/api/ApiClient';
import { isYouTubeUrl, extractYouTubeId } from '../utils/youtube';
import { useToast } from '../hooks/useToast';
import './EditExercise.css';

const EditExercise = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [currentLang, setCurrentLang] = useState('vi');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('info'); // 'info' or 'images'

  // Metadata form data (Tab 1)
  const [formData, setFormData] = useState({
    name: { vi: '', en: '' },
    description: { vi: '', en: '' },
    category_id: '',
    difficulty: 'beginner',
    video: '',
    muscle_group_ids: [],
    muscle_groups: [], // Array of { id, is_primary }
  });

  // Images data (Tab 2)
  const [images, setImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [fileCaptions, setFileCaptions] = useState({});
  const [uploadingImages, setUploadingImages] = useState(false);
  const [deletingImageUrl, setDeletingImageUrl] = useState(null);

  // Confirmation modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmMessage, setConfirmMessage] = useState('');

  const [categories, setCategories] = useState([]);
  const [muscleGroups, setMuscleGroups] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [videoUrlValid, setVideoUrlValid] = useState(true);

  // Load exercise data and options
  useEffect(() => {
    if (id) {
      loadExerciseData();
      loadFormOptions();
    }
  }, [id, currentLang]);

  const loadExerciseData = async () => {
    setIsLoading(true);
    try {
      const response = await ExerciseService.getExerciseById(id, {
        lang: currentLang,
      });

      if (response.success && response.data) {
        const exercise = response.data;
        
        // Build muscle_groups array with is_primary from exerciseMuscleGroups
        const muscleGroupsData = exercise.exerciseMuscleGroups?.map(emg => ({
          id: emg.muscle_group_id,
          is_primary: emg.is_primary || false
        })) || exercise.muscleGroups?.map((mg, index) => ({
          id: mg.id,
          is_primary: index === 0
        })) || [];
        
        const muscleGroupIds = muscleGroupsData.map(mg => mg.id);
        
        setFormData({
          name: exercise.name || { vi: exercise.getName('vi'), en: exercise.getName('en') },
          description: exercise.description || { vi: exercise.getDescription('vi'), en: exercise.getDescription('en') },
          category_id: exercise.categoryId || exercise.category?.id || '',
          difficulty: exercise.difficulty || 'beginner',
          video: exercise.video || '',
          muscle_group_ids: muscleGroupIds,
          muscle_groups: muscleGroupsData,
        });

        // Load images
        if (exercise.images && Array.isArray(exercise.images) && exercise.images.length > 0) {
          setImages(exercise.images.sort((a, b) => (a.order || 0) - (b.order || 0)));
        } else if (exercise.image) {
          setImages([{ url: exercise.image, order: 1, caption: '' }]);
        } else {
          setImages([]);
        }

        // Validate video URL
        if (exercise.video) {
          setVideoUrlValid(isYouTubeUrl(exercise.video) && extractYouTubeId(exercise.video) !== null);
        }
      }
    } catch (err) {
      console.error('Error loading exercise:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải thông tin bài tập');
      } else {
        toast.error('Đã xảy ra lỗi khi tải thông tin bài tập');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadFormOptions = async () => {
    setIsLoadingOptions(true);
    try {
      const [categoriesResponse, muscleGroupsResponse] = await Promise.all([
        ExerciseService.getCategories({ lang: currentLang }),
        ExerciseService.getMuscleGroups({ lang: currentLang }),
      ]);

      if (categoriesResponse.success) {
        setCategories(categoriesResponse.data || []);
      }

      if (muscleGroupsResponse.success) {
        setMuscleGroups(muscleGroupsResponse.data || []);
      }
    } catch (err) {
      console.error('Error loading form options:', err);
    } finally {
      setIsLoadingOptions(false);
    }
  };

  const handleInputChange = (field, value) => {
    if (field === 'name' || field === 'description') {
      setFormData(prev => ({
        ...prev,
        [field]: {
          ...prev[field],
          [currentLang]: value,
        },
      }));
    } else if (field === 'muscle_group_ids') {
      setFormData(prev => ({
        ...prev,
        muscle_group_ids: value,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));

      // Validate YouTube URL
      if (field === 'video' && value) {
        setVideoUrlValid(isYouTubeUrl(value) && extractYouTubeId(value) !== null);
      } else if (field === 'video' && !value) {
        setVideoUrlValid(true);
      }
    }
  };

  const toggleMuscleGroup = (muscleGroupId) => {
    setFormData(prev => {
      const currentIds = prev.muscle_group_ids || [];
      const currentMuscleGroups = prev.muscle_groups || [];
      
      const isSelected = currentIds.includes(muscleGroupId);
      let newIds;
      let newMuscleGroups;

      if (isSelected) {
        newIds = currentIds.filter(id => id !== muscleGroupId);
        newMuscleGroups = currentMuscleGroups.filter(mg => mg.id !== muscleGroupId);
        
        const removedWasPrimary = currentMuscleGroups.find(mg => mg.id === muscleGroupId)?.is_primary;
        if (removedWasPrimary && newMuscleGroups.length > 0) {
          newMuscleGroups[0].is_primary = true;
        }
      } else {
        newIds = [...currentIds, muscleGroupId];
        const isFirst = newIds.length === 1;
        newMuscleGroups = [
          ...currentMuscleGroups,
          { id: muscleGroupId, is_primary: isFirst }
        ];
      }

      if (newMuscleGroups.length > 0) {
        const primaryCount = newMuscleGroups.filter(mg => mg.is_primary).length;
        if (primaryCount === 0) {
          newMuscleGroups[0].is_primary = true;
        } else if (primaryCount > 1) {
          let foundFirst = false;
          newMuscleGroups = newMuscleGroups.map(mg => {
            if (mg.is_primary && !foundFirst) {
              foundFirst = true;
              return mg;
            }
            return { ...mg, is_primary: false };
          });
        }
      }

      return {
        ...prev,
        muscle_group_ids: newIds,
        muscle_groups: newMuscleGroups,
      };
    });
  };

  const setPrimaryMuscleGroup = (muscleGroupId) => {
    setFormData(prev => {
      const newMuscleGroups = (prev.muscle_groups || []).map(mg => ({
        ...mg,
        is_primary: mg.id === muscleGroupId
      }));
      return {
        ...prev,
        muscle_groups: newMuscleGroups,
      };
    });
  };

  // Tab 1: Update metadata only (NO images)
  const handleUpdateMetadata = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!formData.name.vi && !formData.name.en) {
        toast.error('Vui lòng nhập tên bài tập (ít nhất một ngôn ngữ)');
        setIsSubmitting(false);
        return;
      }

      if (!formData.description.vi && !formData.description.en) {
        toast.error('Vui lòng nhập mô tả bài tập (ít nhất một ngôn ngữ)');
        setIsSubmitting(false);
        return;
      }

      if (!formData.category_id) {
        toast.error('Vui lòng chọn danh mục');
        setIsSubmitting(false);
        return;
      }

      if (formData.muscle_group_ids.length === 0) {
        toast.error('Vui lòng chọn ít nhất một nhóm cơ');
        setIsSubmitting(false);
        return;
      }

      if (!videoUrlValid) {
        toast.error('Vui lòng nhập link YouTube hợp lệ');
        setIsSubmitting(false);
        return;
      }

      // Update metadata only (NO images field)
      const submitData = {
        name: formData.name,
        description: formData.description,
        category_id: parseInt(formData.category_id),
        difficulty: formData.difficulty,
        video: formData.video || null,
        muscle_group_ids: formData.muscle_group_ids,
        muscle_groups: formData.muscle_groups,
        // ⚠️ NO images field - images stay unchanged
      };

      const response = await ExerciseService.updateExercise(id, submitData);

      if (response.success) {
        toast.success('Cập nhật thông tin bài tập thành công!');
        // Reload to get updated data
        await loadExerciseData();
      }
    } catch (err) {
      console.error('Error updating exercise:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          toast.error(`${err.message}: ${detailMessages}`);
        } else {
          toast.error(err.message || 'Không thể cập nhật bài tập');
        }
      } else {
        toast.error('Đã xảy ra lỗi khi cập nhật bài tập');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Tab 2: Image management functions
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
    
    const newCaptions = { ...fileCaptions };
    files.forEach((file, index) => {
      const fileIndex = selectedFiles.length + index;
      newCaptions[fileIndex] = '';
    });
    setFileCaptions(newCaptions);
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    const newCaptions = { ...fileCaptions };
    delete newCaptions[index];
    const reindexedCaptions = {};
    selectedFiles.forEach((_, i) => {
      if (i < index && fileCaptions[i]) {
        reindexedCaptions[i] = fileCaptions[i];
      } else if (i > index && fileCaptions[i]) {
        reindexedCaptions[i - 1] = fileCaptions[i];
      }
    });
    setFileCaptions(reindexedCaptions);
  };

  const updateFileCaption = (index, caption) => {
    setFileCaptions(prev => ({
      ...prev,
      [index]: caption,
    }));
  };

  const handleAddImages = async () => {
    if (selectedFiles.length === 0) {
      toast.error('Vui lòng chọn ít nhất một ảnh');
      return;
    }

    setUploadingImages(true);
    try {
      const formDataObj = new FormData();
      selectedFiles.forEach((file) => {
        formDataObj.append('imageFiles', file);
      });

      const captions = selectedFiles.map((_, index) => fileCaptions[index] || '');
      formDataObj.append('captions', JSON.stringify(captions));

      const response = await ExerciseService.addExerciseImages(id, formDataObj);

      if (response.success) {
        toast.success('Thêm ảnh thành công!');
        setSelectedFiles([]);
        setFileCaptions({});
        await loadExerciseData(); // Reload to get updated images
      }
    } catch (err) {
      console.error('Error adding images:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể thêm ảnh');
      } else {
        toast.error('Đã xảy ra lỗi khi thêm ảnh');
      }
    } finally {
      setUploadingImages(false);
    }
  };

  const handleDeleteImage = (imageUrl) => {
    setConfirmAction(() => async () => {
      setDeletingImageUrl(imageUrl);
      try {
        const response = await ExerciseService.deleteExerciseImage(id, imageUrl);
        if (response.success) {
          toast.success('Xóa ảnh thành công!');
          await loadExerciseData();
        }
      } catch (err) {
        console.error('Error deleting image:', err);
        if (err instanceof ApiError) {
          toast.error(err.message || 'Không thể xóa ảnh');
        } else {
          toast.error('Đã xảy ra lỗi khi xóa ảnh');
        }
      } finally {
        setDeletingImageUrl(null);
        setShowConfirmModal(false);
      }
    });
    setConfirmMessage('Bạn có chắc chắn muốn xóa ảnh này?');
    setShowConfirmModal(true);
  };

  const handleDeleteAllImages = () => {
    setConfirmAction(() => async () => {
      try {
        const response = await ExerciseService.deleteAllExerciseImages(id);
        if (response.success) {
          toast.success('Đã xóa tất cả ảnh!');
          await loadExerciseData();
        }
      } catch (err) {
        console.error('Error deleting all images:', err);
        if (err instanceof ApiError) {
          toast.error(err.message || 'Không thể xóa ảnh');
        } else {
          toast.error('Đã xảy ra lỗi khi xóa ảnh');
        }
      } finally {
        setShowConfirmModal(false);
      }
    });
    setConfirmMessage('Bạn có chắc chắn muốn xóa TẤT CẢ ảnh? Hành động này không thể hoàn tác!');
    setShowConfirmModal(true);
  };

  const handleConfirm = () => {
    if (confirmAction) {
      confirmAction();
    }
  };

  if (isLoading) {
    return (
      <div className="edit-exercise-page">
        <div className="loading-container">
          <Loader2 size={32} className="loading-spinner" />
          <p>Đang tải thông tin bài tập...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="edit-exercise-page">
      {/* Header */}
      <motion.div
        className="edit-exercise-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="header-left">
          <button
            className="back-button"
            onClick={() => navigate('/dashboard/exercises')}
          >
            <ArrowLeft size={20} />
            <span>Quay lại</span>
          </button>
          <div className="header-title-section">
            <div className="header-icon">
              <Dumbbell size={24} />
            </div>
            <div>
              <h1 className="page-title">Chỉnh sửa bài tập</h1>
              <p className="page-subtitle">Cập nhật thông tin bài tập</p>
            </div>
          </div>
        </div>
        <div className="header-actions">
          <div className="language-toggle-page">
            <button
              type="button"
              className={`lang-btn-page ${currentLang === 'vi' ? 'active' : ''}`}
              onClick={() => setCurrentLang('vi')}
              title="Tiếng Việt"
            >
              VI
            </button>
            <button
              type="button"
              className={`lang-btn-page ${currentLang === 'en' ? 'active' : ''}`}
              onClick={() => setCurrentLang('en')}
              title="English"
            >
              EN
            </button>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="edit-exercise-tabs">
        <button
          type="button"
          className={`edit-tab ${activeTab === 'info' ? 'active' : ''}`}
          onClick={() => setActiveTab('info')}
        >
          <Dumbbell size={18} />
          <span>Thông tin bài tập</span>
        </button>
        <button
          type="button"
          className={`edit-tab ${activeTab === 'images' ? 'active' : ''}`}
          onClick={() => setActiveTab('images')}
        >
          <ImageIcon size={18} />
          <span>Hình ảnh ({images.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <motion.div
        className="edit-exercise-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        {activeTab === 'info' ? (
          // Tab 1: Exercise Info (Metadata only)
          <form onSubmit={handleUpdateMetadata} className="exercise-edit-form">
            <div className="language-indicator-page">
              <Globe size={16} />
              <span>Đang chỉnh sửa nội dung cho: <strong>{currentLang === 'vi' ? 'Tiếng Việt' : 'English'}</strong></span>
            </div>

            <div className="form-layout-grid">
              <div className="form-column-left">
                <div className="form-section">
                  <h2 className="section-title">
                    <Globe size={16} />
                    Nội dung đa ngôn ngữ
                  </h2>
                  
                  <div className="form-group">
                    <label>
                      Tên bài tập ({currentLang === 'vi' ? 'Tiếng Việt' : 'English'}) *
                    </label>
                    <input
                      type="text"
                      value={formData.name[currentLang] || ''}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      required
                      placeholder={currentLang === 'vi' ? 'Nhập tên bài tập (Tiếng Việt)' : 'Enter exercise name (English)'}
                      className="form-input"
                    />
                    {formData.name[currentLang === 'vi' ? 'en' : 'vi'] && (
                      <div className="form-hint">
                        {currentLang === 'vi' ? 'English' : 'Tiếng Việt'}: {formData.name[currentLang === 'vi' ? 'en' : 'vi']}
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label>
                      Mô tả ({currentLang === 'vi' ? 'Tiếng Việt' : 'English'}) *
                    </label>
                    <textarea
                      value={formData.description[currentLang] || ''}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      required
                      rows="6"
                      placeholder={currentLang === 'vi' ? 'Nhập mô tả bài tập (Tiếng Việt)' : 'Enter exercise description (English)'}
                      className="form-textarea"
                    />
                    {formData.description[currentLang === 'vi' ? 'en' : 'vi'] && (
                      <div className="form-hint">
                        {currentLang === 'vi' ? 'English' : 'Tiếng Việt'}: {formData.description[currentLang === 'vi' ? 'en' : 'vi']}
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-section">
                  <h2 className="section-title">
                    <Video size={16} />
                    Video
                  </h2>
                  
                  <div className="form-group">
                    <label>Link video YouTube *</label>
                    <div className="video-input-wrapper">
                      <input
                        type="url"
                        value={formData.video}
                        onChange={(e) => handleInputChange('video', e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className={`form-input ${formData.video && !videoUrlValid ? 'input-error' : ''}`}
                        required
                      />
                      {formData.video && videoUrlValid && (
                        <div className="input-success-icon">
                          <CheckCircle2 size={16} />
                        </div>
                      )}
                    </div>
                    {formData.video && !videoUrlValid && (
                      <div className="form-error-hint">
                        Vui lòng nhập link YouTube hợp lệ
                      </div>
                    )}
                    {formData.video && videoUrlValid && (
                      <div className="form-success-hint">
                        Link YouTube hợp lệ
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-column-right">
                <div className="form-section">
                  <h2 className="section-title">
                    <Dumbbell size={16} />
                    Phân loại
                  </h2>
                  
                  <div className="form-group">
                    <label>Danh mục *</label>
                    <select
                      value={formData.category_id}
                      onChange={(e) => handleInputChange('category_id', e.target.value)}
                      required
                      className="form-select"
                      disabled={isLoadingOptions}
                    >
                      <option value="">Chọn danh mục</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.getName(currentLang)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Độ khó *</label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) => handleInputChange('difficulty', e.target.value)}
                      required
                      className="form-select"
                    >
                      <option value="beginner">Dễ</option>
                      <option value="intermediate">Trung bình</option>
                      <option value="advanced">Khó</option>
                    </select>
                  </div>
                </div>

                <div className="form-section">
                  <h2 className="section-title">
                    <Target size={16} />
                    Nhóm cơ
                  </h2>
                  <div className="form-group">
                    <label>Chọn nhóm cơ *</label>
                    <div className="muscle-groups-selector">
                      {muscleGroups.map(mg => {
                        const isSelected = formData.muscle_group_ids.includes(mg.id);
                        const muscleGroupData = formData.muscle_groups.find(m => m.id === mg.id);
                        const isPrimary = muscleGroupData?.is_primary || false;
                        
                        return (
                          <button
                            key={mg.id}
                            type="button"
                            className={`muscle-group-chip ${isSelected ? 'selected' : ''} ${isPrimary ? 'primary' : ''}`}
                            onClick={() => toggleMuscleGroup(mg.id)}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              if (isSelected) {
                                setPrimaryMuscleGroup(mg.id);
                              }
                            }}
                            title={isSelected && !isPrimary ? 'Click chuột phải để đặt làm nhóm cơ chính' : ''}
                          >
                            {mg.getName(currentLang)}
                            {isSelected && <span className="chip-check">✓</span>}
                            {isPrimary && <span className="chip-primary-indicator">★</span>}
                          </button>
                        );
                      })}
                    </div>
                    {formData.muscle_group_ids.length === 0 && (
                      <div className="form-error-hint">Vui lòng chọn ít nhất một nhóm cơ</div>
                    )}
                    {formData.muscle_group_ids.length > 0 && (
                      <div className="form-hint">
                        Nhóm cơ đầu tiên được chọn sẽ là nhóm cơ chính. Click chuột phải để thay đổi nhóm cơ chính.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="form-actions-page">
              <button
                type="button"
                className="btn-cancel-page"
                onClick={() => navigate('/dashboard/exercises')}
                disabled={isSubmitting}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="btn-submit-page"
                disabled={isSubmitting || formData.muscle_group_ids.length === 0 || !videoUrlValid}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="spinner" />
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Cập nhật thông tin
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          // Tab 2: Images Management
          <div className="images-management-section">
            <div className="images-gallery-header">
              <h2 className="section-title">
                <ImageIcon size={16} />
                Quản lý hình ảnh
              </h2>
              {images.length > 0 && (
                <button
                  type="button"
                  className="btn-delete-all"
                  onClick={handleDeleteAllImages}
                >
                  <Trash2 size={16} />
                  Xóa tất cả
                </button>
              )}
            </div>

            {/* Existing Images Gallery */}
            {images.length > 0 ? (
              <div className="file-preview-list">
                {images.map((image, index) => (
                  <div key={index} className="file-preview-item">
                    <div className="file-preview-image">
                      <img src={image.url} alt={`Image ${image.order || index + 1}`} />
                      <button
                        type="button"
                        className="file-remove-btn"
                        onClick={() => handleDeleteImage(image.url)}
                        disabled={deletingImageUrl === image.url}
                        title="Xóa ảnh"
                      >
                        {deletingImageUrl === image.url ? (
                          <Loader2 size={14} className="spinner" />
                        ) : (
                          <X size={14} />
                        )}
                      </button>
                      <div className="file-preview-order">
                        {image.order || index + 1}
                      </div>
                    </div>
                    {image.caption && (
                      <div className="file-caption-display">
                        {image.caption}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-images-message">
                <ImageIcon size={48} />
                <p>Chưa có hình ảnh nào</p>
                <p className="hint">Thêm hình ảnh bên dưới</p>
              </div>
            )}

            {/* Add New Images */}
            <div className="add-images-section">
              <h3 className="subsection-title">Thêm hình ảnh mới</h3>
              <div className="file-upload-area">
                <input
                  type="file"
                  id="file-upload-edit"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelect}
                  className="file-input-hidden"
                  disabled={uploadingImages}
                />
                <label htmlFor="file-upload-edit" className="file-upload-label">
                  <Upload size={20} />
                  <span>Chọn ảnh từ máy</span>
                  <span className="file-upload-hint">(Có thể chọn nhiều ảnh)</span>
                </label>
              </div>

              {selectedFiles.length > 0 && (
                <div className="selected-files-preview">
                  <div className="file-preview-list">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="file-preview-item">
                        <div className="file-preview-image">
                          <img src={URL.createObjectURL(file)} alt={`Preview ${index + 1}`} />
                          <button
                            type="button"
                            className="file-remove-btn"
                            onClick={() => removeFile(index)}
                            title="Xóa ảnh"
                          >
                            <X size={14} />
                          </button>
                        </div>
                        <input
                          type="text"
                          placeholder="Chú thích (tùy chọn)"
                          value={fileCaptions[index] || ''}
                          onChange={(e) => updateFileCaption(index, e.target.value)}
                          className="file-caption-input"
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn-add-images"
                    onClick={handleAddImages}
                    disabled={uploadingImages}
                  >
                    {uploadingImages ? (
                      <>
                        <Loader2 size={18} className="spinner" />
                        Đang tải lên...
                      </>
                    ) : (
                      <>
                        <Upload size={18} />
                        Thêm ảnh
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            className="confirm-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowConfirmModal(false)}
          >
            <motion.div
              className="confirm-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="confirm-modal-header">
                <AlertTriangle size={24} className="confirm-icon" />
                <h3>Xác nhận</h3>
              </div>
              <div className="confirm-modal-body">
                <p>{confirmMessage}</p>
              </div>
              <div className="confirm-modal-actions">
                <button
                  type="button"
                  className="btn-cancel-confirm"
                  onClick={() => setShowConfirmModal(false)}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="btn-confirm"
                  onClick={handleConfirm}
                >
                  Xác nhận
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EditExercise;
