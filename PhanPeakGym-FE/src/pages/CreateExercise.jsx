import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Loader2, Video, Image as ImageIcon, Dumbbell, Globe, CheckCircle2, Target, Plus, Upload, X } from 'lucide-react';
import ExerciseService from '../services/api/ExerciseService';
import { ApiError } from '../services/api/ApiClient';
import { isYouTubeUrl, extractYouTubeId } from '../utils/youtube';
import { getCurrentLanguage } from '../utils/language';
import { useToast } from '../hooks/useToast';
import './EditExercise.css';

const CreateExercise = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [currentLang, setCurrentLang] = useState(getCurrentLanguage());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: { vi: '', en: '' },
    description: { vi: '', en: '' },
    category_id: '',
    difficulty: 'beginner',
    video: '',
    image: '',
    muscle_group_ids: [],
    muscle_groups: [], // Array of { id, is_primary }
  });

  // For file upload
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [fileCaptions, setFileCaptions] = useState({}); // { fileIndex: caption }

  const [categories, setCategories] = useState([]);
  const [muscleGroups, setMuscleGroups] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [videoUrlValid, setVideoUrlValid] = useState(true);

  // Load form options on mount
  useEffect(() => {
    loadFormOptions();
  }, [currentLang]);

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
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải dữ liệu form');
      } else {
        toast.error('Đã xảy ra lỗi khi tải dữ liệu form');
      }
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
        // Remove from selection
        newIds = currentIds.filter(id => id !== muscleGroupId);
        newMuscleGroups = currentMuscleGroups.filter(mg => mg.id !== muscleGroupId);
      } else {
        // Add to selection - first one is primary by default
        newIds = [...currentIds, muscleGroupId];
        const isFirst = newIds.length === 1;
        newMuscleGroups = [
          ...currentMuscleGroups,
          { id: muscleGroupId, is_primary: isFirst }
        ];
      }

      // Update is_primary: first one is always primary
      if (newMuscleGroups.length > 0) {
        newMuscleGroups = newMuscleGroups.map((mg, index) => ({
          ...mg,
          is_primary: index === 0
        }));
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

  // Handle file selection
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
    
    // Initialize captions for new files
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
    // Reindex captions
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


  const handleSubmit = async (e) => {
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

      // Always use file upload (multipart form-data)
      const formDataObj = new FormData();
      
      // Add files if any
      if (selectedFiles.length > 0) {
        selectedFiles.forEach((file) => {
          formDataObj.append('imageFiles', file);
        });

        // Add captions as JSON array (matching file order)
        const captions = selectedFiles.map((_, index) => fileCaptions[index] || '');
        formDataObj.append('captions', JSON.stringify(captions));
      }

      // Add other fields
      formDataObj.append('name_en', formData.name.en || '');
      formDataObj.append('name_vi', formData.name.vi || '');
      formDataObj.append('description_en', formData.description.en || '');
      formDataObj.append('description_vi', formData.description.vi || '');
      formDataObj.append('category_id', formData.category_id);
      formDataObj.append('difficulty', formData.difficulty);
      formDataObj.append('video', formData.video || '');
      formDataObj.append('muscle_group_ids', JSON.stringify(formData.muscle_group_ids));
      formDataObj.append('muscle_groups', JSON.stringify(formData.muscle_groups));

      const response = await ExerciseService.createExerciseWithFiles(formDataObj);

      if (response.success) {
        toast.success('Tạo bài tập thành công!');
        // Redirect after 1.5 seconds
        setTimeout(() => {
          navigate('/dashboard/exercises');
        }, 1500);
      }
    } catch (err) {
      console.error('Error creating exercise:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          // Show validation errors if available
          const detailMessages = err.details.map(d => d.message).join(', ');
          toast.error(`${err.message}: ${detailMessages}`);
        } else {
          toast.error(err.message || 'Không thể tạo bài tập');
        }
      } else {
        toast.error('Đã xảy ra lỗi khi tạo bài tập');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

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
              <Plus size={24} />
            </div>
            <div>
              <h1 className="page-title">Tạo bài tập mới</h1>
              <p className="page-subtitle">Thêm bài tập mới vào hệ thống</p>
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

      {/* Form */}
      <motion.div
        className="edit-exercise-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <form onSubmit={handleSubmit} className="exercise-edit-form">
          {/* Language Indicator */}
          <div className="language-indicator-page">
            <Globe size={16} />
            <span>Đang nhập nội dung cho: <strong>{currentLang === 'vi' ? 'Tiếng Việt' : 'English'}</strong></span>
          </div>

          {/* Two Column Layout */}
          <div className="form-layout-grid">
            {/* Left Column - Multilanguage Content & Media */}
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

              {/* Media */}
              <div className="form-section">
                <h2 className="section-title">
                  <Video size={16} />
                  Video & Hình ảnh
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

                {/* File Upload */}
                <div className="form-group">
                  <label>
                    <ImageIcon size={16} />
                    Upload hình ảnh
                  </label>
                  <div className="file-upload-area">
                    <input
                      type="file"
                      id="file-upload"
                      accept="image/*"
                      multiple
                      onChange={handleFileSelect}
                      className="file-input-hidden"
                    />
                    <label htmlFor="file-upload" className="file-upload-label">
                      <Upload size={20} />
                      <span>Chọn ảnh từ máy</span>
                      <span className="file-upload-hint">(Có thể chọn nhiều ảnh)</span>
                    </label>
                  </div>
                  {selectedFiles.length > 0 && (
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
                  )}
                  {selectedFiles.length === 0 && (
                    <div className="form-hint">
                      Hình ảnh là tùy chọn. Bạn có thể thêm hình ảnh sau.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Common Fields */}
            <div className="form-column-right">
              {/* Category & Difficulty */}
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

              {/* Muscle Groups */}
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

          {/* Form Actions */}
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
                  Đang tạo...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Tạo bài tập
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateExercise;

