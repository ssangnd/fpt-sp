import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ClipboardList,
  Calendar,
  User,
  Dumbbell,
  ChevronDown,
  ChevronUp,
  Loader2,
  Clock,
  Target,
  Activity,
  FileText,
  Plus,
  Edit,
  X,
  Trash2,
  Save,
} from 'lucide-react';
import TrainingProgramService from '../services/api/TrainingProgramService';
import ExerciseService from '../services/api/ExerciseService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import { getCurrentLanguage } from '../utils/language';
import './TrainingProgramTemplateDetail.css';

const TrainingProgramTemplateDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [template, setTemplate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState({});
  const [currentLang] = useState(getCurrentLanguage());
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editSectionData, setEditSectionData] = useState(null);

  useEffect(() => {
    loadTemplateDetail();
    loadExercises();
  }, [id]);

  const loadExercises = async () => {
    try {
      const response = await ExerciseService.getExercises({ lang: currentLang });
      if (response.success) {
        setExercises(response.data || []);
      }
    } catch (err) {
      console.error('Error loading exercises:', err);
    }
  };

  const loadTemplateDetail = async () => {
    setIsLoading(true);
    try {
      const response = await TrainingProgramService.getTemplateById(id);
      if (response.success) {
        setTemplate(response.data);
        // Auto expand first section
        if (response.data && response.data.sections.length > 0) {
          setExpandedSections({ [response.data.sections[0].id]: true });
        }
      }
    } catch (err) {
      console.error('Error loading template detail:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải chi tiết lịch tập');
      } else {
        toast.error('Đã xảy ra lỗi khi tải chi tiết lịch tập');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const handleOpenEditModal = (section, e) => {
    e.stopPropagation(); // Prevent section toggle
    setEditingSection(section);
    // Convert section to edit format
    const sectionData = {
      section_name: section.sectionName,
      day_of_week: section.dayOfWeek,
      section_order: section.sectionOrder,
      items: section.items.map(item => ({
        id: item.id,
        exercise_id: item.exerciseId ? String(item.exerciseId) : null, // Convert to string for select
        order: item.order,
        sets: item.sets || 0,
        reps: item.reps || '',
        rpe: item.rpe || null,
        rir: item.rir || null,
        tempo: item.tempo || '',
        note: item.note || '',
        rest_seconds: item.restSeconds || 60,
      })),
    };
    console.log('Edit section data:', sectionData); // Debug log
    setEditSectionData(sectionData);
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setEditingSection(null);
    setEditSectionData(null);
  };

  const updateEditSectionField = (field, value) => {
    setEditSectionData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const addExerciseToEditSection = () => {
    const newItem = {
      id: Date.now() + Math.random(),
      exercise_id: null,
      order: 0,
      sets: 3,
      reps: '10-12',
      rpe: 9,
      rir: 1,
      tempo: '2.0.1.0',
      note: '',
      rest_seconds: 60,
    };

    setEditSectionData(prev => {
      const items = [...prev.items, newItem];
      items.forEach((item, index) => {
        item.order = index + 1;
      });
      return { ...prev, items };
    });
  };

  const removeExerciseFromEditSection = (itemId) => {
    setEditSectionData(prev => {
      const items = prev.items.filter(item => item.id !== itemId);
      items.forEach((item, index) => {
        item.order = index + 1;
      });
      return { ...prev, items };
    });
  };

  const updateEditExerciseItem = (itemId, field, value) => {
    setEditSectionData(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id === itemId) {
          const updated = { ...item, [field]: value };
          if (field === 'sets' || field === 'rpe' || field === 'rir' || field === 'rest_seconds') {
            updated[field] = value ? parseInt(value) || null : null;
          }
          return updated;
        }
        return item;
      }),
    }));
  };

  const handleSubmitEdit = async () => {
    if (!editSectionData.section_name.trim()) {
      toast.error('Vui lòng nhập tên section');
      return;
    }

    if (editSectionData.items.length === 0) {
      toast.error('Vui lòng thêm ít nhất 1 bài tập');
      return;
    }

    const invalidItems = editSectionData.items.filter(item => !item.exercise_id);
    if (invalidItems.length > 0) {
      toast.error('Vui lòng chọn bài tập cho tất cả các items');
      return;
    }

    setIsSubmitting(true);
    try {
      const submitData = {
        template_id: parseInt(id),
        section_name: editSectionData.section_name.trim(),
        day_of_week: editSectionData.day_of_week,
        section_order: editSectionData.section_order,
        items: editSectionData.items.map(item => ({
          exercise_id: parseInt(item.exercise_id),
          order: item.order,
          sets: item.sets || 0,
          reps: item.reps || '',
          rpe: item.rpe || null,
          rir: item.rir || null,
          tempo: item.tempo || '',
          note: item.note || null,
          rest_seconds: item.rest_seconds || 60,
        })),
      };

      const response = await TrainingProgramService.updateSectionWithItems(
        id,
        editingSection.id,
        submitData
      );

      if (response.success) {
        toast.success(`Cập nhật section "${editSectionData.section_name}" thành công!`);
        handleCloseEditModal();
        loadTemplateDetail(); // Reload to show updated data
      }
    } catch (err) {
      console.error('Error updating section:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể cập nhật section');
      } else {
        toast.error('Đã xảy ra lỗi khi cập nhật section');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="template-detail-page">
        <div className="loading-container-full">
          <Loader2 size={48} className="loading-spinner" />
          <p>Đang tải chi tiết lịch tập...</p>
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="template-detail-page">
        <div className="error-container">
          <p>Không tìm thấy lịch tập</p>
          <motion.button
            className="back-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard/training-templates')}
          >
            <ArrowLeft size={20} />
            Quay lại
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="template-detail-page">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="template-detail-header"
      >
        <motion.button
          className="back-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/dashboard/training-templates')}
        >
          <ArrowLeft size={20} />
          Quay lại
        </motion.button>
        <div className="header-content">
          <h1 className="page-title">{template.name}</h1>
          <p className="page-subtitle">{template.description || 'Chưa có mô tả'}</p>
        </div>
      </motion.div>

      {/* Template Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="template-info-card"
      >
        <div className="template-info-grid">
          <div className="info-item">
            <div className="info-icon week-icon">
              <Calendar size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Tuần</div>
              <div className="info-value">Tuần {template.week}</div>
            </div>
          </div>

          <div className="info-item">
            <div className="info-icon days-icon">
              <Calendar size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Số ngày tập</div>
              <div className="info-value">{template.getSectionCount()} ngày</div>
            </div>
          </div>

          <div className="info-item">
            <div className="info-icon exercises-icon">
              <Dumbbell size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Tổng số bài tập</div>
              <div className="info-value">{template.getTotalExerciseCount()} bài</div>
            </div>
          </div>

          <div className="info-item">
            <div className="info-icon creator-icon">
              <User size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Người tạo</div>
              <div className="info-value">{template.getCreatorName()}</div>
            </div>
          </div>

          {template.isActive && (
            <div className="info-item">
              <div className="info-icon status-icon">
                <Activity size={20} />
              </div>
              <div className="info-content">
                <div className="info-label">Trạng thái</div>
                <div className="info-value status-active">Đang hoạt động</div>
              </div>
            </div>
          )}

          <div className="info-item">
            <div className="info-icon date-icon">
              <FileText size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Ngày tạo</div>
              <div className="info-value">{template.getFormattedCreatedDate()}</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Sections */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="sections-container"
      >
        <div className="sections-header">
          <div>
            <h2 className="sections-title">Các ngày tập</h2>
            <p className="sections-subtitle">Chi tiết bài tập theo từng ngày</p>
          </div>
          <motion.button
            className="btn-add-section"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(`/dashboard/training-templates/${id}/create-sections`)}
          >
            <Plus size={18} />
            Tạo thêm section mới
          </motion.button>
        </div>

        <div className="sections-list">
          {template.sections.map((section, sectionIndex) => {
            const isExpanded = expandedSections[section.id] === true;
            return (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: sectionIndex * 0.1 }}
                className="section-collapse-item"
              >
                <div className="section-collapse-header">
                  <div
                    className="section-header-left"
                    onClick={() => toggleSection(section.id)}
                  >
                    <div className="section-number">{sectionIndex + 1}</div>
                    <div className="section-header-info">
                      <div className="section-day-name">{section.getDayOfWeekText()}</div>
                      <div className="section-name">{section.sectionName}</div>
                    </div>
                    <div className="section-exercises-badge">
                      {section.getExerciseCount()} bài tập
                    </div>
                  </div>
                  <div className="section-header-actions">
                    <motion.button
                      className="btn-edit-section"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => handleOpenEditModal(section, e)}
                      title="Chỉnh sửa section"
                    >
                      <Edit size={18} />
                    </motion.button>
                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                      className="section-chevron"
                      onClick={() => toggleSection(section.id)}
                    >
                      <ChevronDown size={20} />
                    </motion.div>
                  </div>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      className="section-collapse-content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="exercises-table-container">
                        <table className="exercises-table">
                          <thead>
                            <tr>
                              <th>STT</th>
                              <th>Bài tập</th>
                              <th>Sets</th>
                              <th>Reps</th>
                              <th>RPE</th>
                              <th>RIR</th>
                              <th>Tempo</th>
                              <th>Nghỉ</th>
                              <th>Ghi chú</th>
                            </tr>
                          </thead>
                          <tbody>
                            {section.items.map((item, itemIndex) => (
                              <motion.tr
                                key={item.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: itemIndex * 0.05 }}
                                className="exercise-table-row"
                              >
                                <td className="exercise-order">{item.order}</td>
                                <td className="exercise-name-cell">
                                  {item.exercise ? (
                                    <div className="exercise-name-wrapper">
                                      <Dumbbell size={16} className="exercise-icon" />
                                      <span>{item.exercise.getName(currentLang)}</span>
                                    </div>
                                  ) : (
                                    '-'
                                  )}
                                </td>
                                <td className="exercise-sets">{item.sets}</td>
                                <td className="exercise-reps">{item.getRepsText()}</td>
                                <td className="exercise-rpe">{item.rpe || '-'}</td>
                                <td className="exercise-rir">{item.rir || '-'}</td>
                                <td className="exercise-tempo">{item.getTempoText()}</td>
                                <td className="exercise-rest">
                                  <div className="rest-time">
                                    <Clock size={14} />
                                    {item.getRestTimeText()}
                                  </div>
                                </td>
                                <td className="exercise-note">
                                  {item.note ? (
                                    <span className="note-badge">{item.note}</span>
                                  ) : (
                                    '-'
                                  )}
                                </td>
                              </motion.tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Edit Section Modal */}
      {showEditModal && editSectionData && (
        <AnimatePresence>
          <motion.div
            className="edit-section-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseEditModal}
          >
            <motion.div
              className="edit-section-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="edit-section-modal-header">
                <h2>Chỉnh sửa Section</h2>
                <button className="modal-close-btn" onClick={handleCloseEditModal}>
                  <X size={20} />
                </button>
              </div>

              <div className="edit-section-modal-body">
                <div className="edit-section-form">
                  <div className="form-group-section">
                    <label>Tên section *</label>
                    <input
                      type="text"
                      value={editSectionData.section_name}
                      onChange={(e) => updateEditSectionField('section_name', e.target.value)}
                      placeholder="Nhập tên section"
                    />
                  </div>

                  <div className="form-group-section">
                    <label>Ngày trong tuần *</label>
                    <select
                      value={editSectionData.day_of_week}
                      onChange={(e) => updateEditSectionField('day_of_week', e.target.value)}
                    >
                      <option value="monday">Thứ 2</option>
                      <option value="tuesday">Thứ 3</option>
                      <option value="wednesday">Thứ 4</option>
                      <option value="thursday">Thứ 5</option>
                      <option value="friday">Thứ 6</option>
                      <option value="saturday">Thứ 7</option>
                      <option value="sunday">Chủ nhật</option>
                    </select>
                  </div>

                  <div className="form-group-section">
                    <label>Thứ tự *</label>
                    <input
                      type="number"
                      value={editSectionData.section_order}
                      onChange={(e) => updateEditSectionField('section_order', parseInt(e.target.value) || 1)}
                      min="1"
                    />
                  </div>

                  <div className="section-items-header">
                    <h3>Danh sách bài tập</h3>
                    <motion.button
                      className="btn-add-exercise-edit"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={addExerciseToEditSection}
                    >
                      <Plus size={16} />
                      Thêm bài tập
                    </motion.button>
                  </div>

                  {editSectionData.items.length === 0 ? (
                    <div className="empty-items">
                      <p>Chưa có bài tập nào. Hãy thêm bài tập đầu tiên!</p>
                    </div>
                  ) : (
                    <div className="items-table-container-edit">
                      <table className="items-table-edit">
                        <thead>
                          <tr>
                            <th>STT</th>
                            <th>Bài tập *</th>
                            <th>Sets</th>
                            <th>Reps</th>
                            <th>RPE</th>
                            <th>RIR</th>
                            <th>Tempo</th>
                            <th>Nghỉ (s)</th>
                            <th>Ghi chú</th>
                            <th>Thao tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          {editSectionData.items.map((item, itemIndex) => (
                            <tr key={item.id}>
                              <td>{item.order}</td>
                              <td>
                                <select
                                  value={item.exercise_id ? String(item.exercise_id) : ''}
                                  onChange={(e) => updateEditExerciseItem(item.id, 'exercise_id', e.target.value)}
                                >
                                  <option value="">Chọn bài tập</option>
                                  {exercises.map(ex => (
                                    <option key={ex.id} value={String(ex.id)}>
                                      {ex.getName(currentLang)}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td>
                                <input
                                  type="number"
                                  value={item.sets || ''}
                                  onChange={(e) => updateEditExerciseItem(item.id, 'sets', e.target.value)}
                                  min="0"
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  value={item.reps || ''}
                                  onChange={(e) => updateEditExerciseItem(item.id, 'reps', e.target.value)}
                                  placeholder="10-12"
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  value={item.rpe || ''}
                                  onChange={(e) => updateEditExerciseItem(item.id, 'rpe', e.target.value)}
                                  min="0"
                                  max="10"
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  value={item.rir || ''}
                                  onChange={(e) => updateEditExerciseItem(item.id, 'rir', e.target.value)}
                                  min="0"
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  value={item.tempo || ''}
                                  onChange={(e) => updateEditExerciseItem(item.id, 'tempo', e.target.value)}
                                  placeholder="2.0.1.0"
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  value={item.rest_seconds || ''}
                                  onChange={(e) => updateEditExerciseItem(item.id, 'rest_seconds', e.target.value)}
                                  min="0"
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  value={item.note || ''}
                                  onChange={(e) => updateEditExerciseItem(item.id, 'note', e.target.value)}
                                  placeholder="Ghi chú"
                                />
                              </td>
                              <td>
                                <motion.button
                                  className="btn-remove-item"
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => removeExerciseFromEditSection(item.id)}
                                >
                                  <Trash2 size={16} />
                                </motion.button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <div className="edit-section-modal-footer">
                <button
                  className="btn-cancel-edit"
                  onClick={handleCloseEditModal}
                  disabled={isSubmitting}
                >
                  Hủy
                </button>
                <button
                  className="btn-submit-edit"
                  onClick={handleSubmitEdit}
                  disabled={isSubmitting || !editSectionData.section_name.trim() || editSectionData.items.length === 0}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="spinner" />
                      Đang cập nhật...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      Cập nhật
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

export default TrainingProgramTemplateDetail;

