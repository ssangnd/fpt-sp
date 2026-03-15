import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Globe, Save, Loader2, AlertCircle, Video, Image as ImageIcon, Dumbbell, CheckCircle2 } from 'lucide-react';
import ExerciseService from '../../services/api/ExerciseService';
import { ApiError } from '../../services/api/ApiClient';
import { isYouTubeUrl, extractYouTubeId } from '../../utils/youtube';
import './ExerciseFormDialog.css';

const ExerciseFormDialog = ({ exercise, isOpen, onClose, onSuccess }) => {
  const [currentLang, setCurrentLang] = useState('vi');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    name: { vi: '', en: '' },
    description: { vi: '', en: '' },
    category_id: '',
    difficulty: 'beginner',
    video: '',
    image: '',
    muscle_group_ids: [],
  });

  const [categories, setCategories] = useState([]);
  const [muscleGroups, setMuscleGroups] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [videoUrlValid, setVideoUrlValid] = useState(true);

  // Load categories and muscle groups
  useEffect(() => {
    if (isOpen) {
      loadFormOptions();
    }
  }, [isOpen, currentLang]);

  // Initialize form data when exercise changes
  useEffect(() => {
    if (isOpen) {
      if (exercise) {
        // Edit mode
        setFormData({
          name: exercise.name || { vi: exercise.getName('vi'), en: exercise.getName('en') },
          description: exercise.description || { vi: exercise.getDescription('vi'), en: exercise.getDescription('en') },
          category_id: exercise.categoryId || exercise.category?.id || '',
          difficulty: exercise.difficulty || 'beginner',
          video: exercise.video || '',
          image: exercise.image || '',
          muscle_group_ids: exercise.muscleGroups?.map(mg => mg.id) || exercise.exerciseMuscleGroups?.map(emg => emg.muscle_group_id) || [],
        });
      } else {
        // Create mode
        setFormData({
          name: { vi: '', en: '' },
          description: { vi: '', en: '' },
          category_id: '',
          difficulty: 'beginner',
          video: '',
          image: '',
          muscle_group_ids: [],
        });
      }
      setError(null);
      setCurrentLang('vi');
      // Reset video validation
      if (exercise && exercise.video) {
        setVideoUrlValid(isYouTubeUrl(exercise.video) && extractYouTubeId(exercise.video) !== null);
      } else {
        setVideoUrlValid(true);
      }
    }
  }, [isOpen, exercise]);

  const loadFormOptions = async () => {
    setIsLoadingOptions(true);
    try {
      // Load categories and muscle groups from API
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
      setError('Không thể tải danh sách danh mục và nhóm cơ');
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
      const newIds = currentIds.includes(muscleGroupId)
        ? currentIds.filter(id => id !== muscleGroupId)
        : [...currentIds, muscleGroupId];
      return {
        ...prev,
        muscle_group_ids: newIds,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const submitData = {
        name: formData.name,
        description: formData.description,
        category_id: parseInt(formData.category_id),
        difficulty: formData.difficulty,
        video: formData.video || null,
        image: formData.image || null,
        muscle_group_ids: formData.muscle_group_ids,
      };

      let response;
      if (exercise) {
        // Update
        response = await ExerciseService.updateExercise(exercise.id, submitData);
      } else {
        // Create
        response = await ExerciseService.createExercise(submitData);
      }

      if (response.success) {
        if (onSuccess) {
          onSuccess(response.data);
        }
        onClose();
      }
    } catch (err) {
      console.error('Error saving exercise:', err);
      if (err instanceof ApiError) {
        setError(err.message || 'Không thể lưu bài tập');
      } else {
        setError('Đã xảy ra lỗi khi lưu bài tập');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="exercise-form-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="exercise-form-content"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="exercise-form-header">
            <div className="exercise-form-title-section">
              <div className="exercise-form-icon">
                <Dumbbell size={20} />
              </div>
              <h2>{exercise ? 'Chỉnh sửa bài tập' : 'Thêm bài tập mới'}</h2>
            </div>
            <div className="exercise-form-header-actions">
              <div className="language-toggle-form">
                <button
                  type="button"
                  className={`lang-btn-form ${currentLang === 'vi' ? 'active' : ''}`}
                  onClick={() => setCurrentLang('vi')}
                  title="Tiếng Việt"
                >
                  VI
                </button>
                <button
                  type="button"
                  className={`lang-btn-form ${currentLang === 'en' ? 'active' : ''}`}
                  onClick={() => setCurrentLang('en')}
                  title="English"
                >
                  EN
                </button>
              </div>
              <button
                type="button"
                className="exercise-form-close"
                onClick={onClose}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="exercise-form-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="exercise-form">
            {/* Language Indicator */}
            <div className="language-indicator">
              <Globe size={16} />
              <span>Đang nhập nội dung cho: <strong>{currentLang === 'vi' ? 'Tiếng Việt' : 'English'}</strong></span>
            </div>

            {/* Name */}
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

            {/* Description */}
            <div className="form-group">
              <label>
                Mô tả ({currentLang === 'vi' ? 'Tiếng Việt' : 'English'}) *
              </label>
              <textarea
                value={formData.description[currentLang] || ''}
                onChange={(e) => handleInputChange('description', e.target.value)}
                required
                rows="4"
                placeholder={currentLang === 'vi' ? 'Nhập mô tả bài tập (Tiếng Việt)' : 'Enter exercise description (English)'}
                className="form-textarea"
              />
              {formData.description[currentLang === 'vi' ? 'en' : 'vi'] && (
                <div className="form-hint">
                  {currentLang === 'vi' ? 'English' : 'Tiếng Việt'}: {formData.description[currentLang === 'vi' ? 'en' : 'vi']}
                </div>
              )}
            </div>

            {/* Category and Difficulty */}
            <div className="form-row">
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

            {/* Media */}
            <div className="form-row">
              <div className="form-group">
                <label>
                  <Video size={16} />
                  Link video YouTube *
                </label>
                <div className="video-input-wrapper">
                  <input
                    type="url"
                    value={formData.video}
                    onChange={(e) => handleInputChange('video', e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... hoặc https://youtu.be/..."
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
                    Vui lòng nhập link YouTube hợp lệ (youtube.com hoặc youtu.be)
                  </div>
                )}
                {formData.video && videoUrlValid && (
                  <div className="form-success-hint">
                    Link YouTube hợp lệ
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>
                  <ImageIcon size={16} />
                  Link hình ảnh
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) => handleInputChange('image', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="form-input"
                />
              </div>
            </div>

            {/* Muscle Groups */}
            <div className="form-group">
              <label>Nhóm cơ *</label>
              <div className="muscle-groups-selector">
                {muscleGroups.map(mg => {
                  const isSelected = formData.muscle_group_ids.includes(mg.id);
                  return (
                    <button
                      key={mg.id}
                      type="button"
                      className={`muscle-group-chip ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleMuscleGroup(mg.id)}
                    >
                      {mg.getName(currentLang)}
                      {isSelected && <span className="chip-check">✓</span>}
                    </button>
                  );
                })}
              </div>
              {formData.muscle_group_ids.length === 0 && (
                <div className="form-hint">Vui lòng chọn ít nhất một nhóm cơ</div>
              )}
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="btn-submit"
                disabled={isSubmitting || formData.muscle_group_ids.length === 0}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="spinner" />
                    Đang lưu...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    {exercise ? 'Cập nhật' : 'Thêm mới'}
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ExerciseFormDialog;


