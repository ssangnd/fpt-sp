import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Loader2,
  Calendar,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import TrainingProgramService from '../services/api/TrainingProgramService';
import ExerciseService from '../services/api/ExerciseService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import { getCurrentLanguage } from '../utils/language';
import './CreateTrainingProgramTemplate.css';

const CreateTrainingProgramTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [template, setTemplate] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sections, setSections] = useState([
    {
      id: Date.now(),
      section_name: '',
      day_of_week: 'monday',
      section_order: 1,
      items: [],
    },
  ]);
  const [expandedSections, setExpandedSections] = useState({ [Date.now()]: true });
  const [currentLang] = useState(getCurrentLanguage());

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [templateResponse, exercisesResponse] = await Promise.all([
        TrainingProgramService.getTemplateById(id),
        ExerciseService.getExercises({ lang: currentLang }),
      ]);

      if (templateResponse.success) {
        setTemplate(templateResponse.data);
      }

      if (exercisesResponse.success) {
        setExercises(exercisesResponse.data || []);
      }
    } catch (err) {
      console.error('Error loading data:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải dữ liệu');
      } else {
        toast.error('Đã xảy ra lỗi khi tải dữ liệu');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const addSection = () => {
    const newSection = {
      id: Date.now() + Math.random(),
      section_name: '',
      day_of_week: 'monday',
      section_order: sections.length + 1,
      items: [],
    };
    setSections([...sections, newSection]);
    setExpandedSections({ ...expandedSections, [newSection.id]: true });
  };

  const removeSection = (sectionId) => {
    setSections(sections.filter(s => s.id !== sectionId));
    const newExpanded = { ...expandedSections };
    delete newExpanded[sectionId];
    setExpandedSections(newExpanded);
  };

  const updateSection = (sectionId, field, value) => {
    setSections(sections.map(s =>
      s.id === sectionId ? { ...s, [field]: value } : s
    ));
  };

  const addExerciseToSection = (sectionId) => {
    const newItem = {
      id: Date.now() + Math.random(),
      exercise_id: null,
      order: 0,
      sets: 3,
      reps: '10-12', // Default value
      rpe: 9, // Default value
      rir: 1, // Default value
      tempo: '2.0.1.0', // Default value
      note: '',
      rest_seconds: 60, // Default value
    };

    setSections(sections.map(s => {
      if (s.id === sectionId) {
        const items = [...s.items, newItem];
        // Auto update order
        items.forEach((item, index) => {
          item.order = index + 1;
        });
        return { ...s, items };
      }
      return s;
    }));
  };

  const removeExerciseFromSection = (sectionId, itemId) => {
    setSections(sections.map(s => {
      if (s.id === sectionId) {
        const items = s.items.filter(item => item.id !== itemId);
        // Reorder
        items.forEach((item, index) => {
          item.order = index + 1;
        });
        return { ...s, items };
      }
      return s;
    }));
  };

  const updateExerciseItem = (sectionId, itemId, field, value) => {
    setSections(sections.map(s => {
      if (s.id === sectionId) {
        return {
          ...s,
          items: s.items.map(item => {
            if (item.id === itemId) {
              const updated = { ...item, [field]: value };
              // Auto convert number fields
              if (field === 'sets' || field === 'rpe' || field === 'rir' || field === 'rest_seconds') {
                updated[field] = value ? parseInt(value) || null : null;
              }
              return updated;
            }
            return item;
          }),
        };
      }
      return s;
    }));
  };

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const handleSubmitSection = async (section) => {
    if (!section.section_name.trim()) {
      toast.error('Vui lòng nhập tên section');
      return;
    }

    if (section.items.length === 0) {
      toast.error('Vui lòng thêm ít nhất 1 bài tập');
      return;
    }

    // Validate all items have exercise_id
    const invalidItems = section.items.filter(item => !item.exercise_id);
    if (invalidItems.length > 0) {
      toast.error('Vui lòng chọn bài tập cho tất cả các items');
      return;
    }

    setIsSubmitting(true);
    try {
      const submitData = {
        template_id: parseInt(id),
        section_name: section.section_name.trim(),
        day_of_week: section.day_of_week,
        section_order: section.section_order,
        items: section.items.map(item => ({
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

      const response = await TrainingProgramService.createSectionWithItems(id, submitData);

      if (response.success) {
        toast.success(`Tạo section "${section.section_name}" thành công!`);
        // Remove submitted section
        setSections(sections.filter(s => s.id !== section.id));
        const newExpanded = { ...expandedSections };
        delete newExpanded[section.id];
        setExpandedSections(newExpanded);
        // Reload template detail to show created section
        await loadData();
      }
    } catch (err) {
      console.error('Error creating section:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          toast.error(`${err.message}: ${detailMessages}`);
        } else {
          toast.error(err.message || 'Không thể tạo section');
        }
      } else {
        toast.error('Đã xảy ra lỗi khi tạo section');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinish = () => {
    if (sections.length > 0) {
      toast.warning('Vui lòng tạo tất cả các sections trước khi hoàn thành');
      return;
    }
    toast.success('Tạo mẫu bài tập hoàn tất!');
    navigate(`/dashboard/training-templates/${id}`);
  };

  if (isLoading) {
    return (
      <div className="create-template-page">
        <div className="loading-container-full">
          <Loader2 size={48} className="loading-spinner" />
          <p>Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="create-template-page">
        <div className="error-container">
          <p>Không tìm thấy mẫu bài tập</p>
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

  const dayOptions = [
    { value: 'monday', label: 'Thứ 2' },
    { value: 'tuesday', label: 'Thứ 3' },
    { value: 'wednesday', label: 'Thứ 4' },
    { value: 'thursday', label: 'Thứ 5' },
    { value: 'friday', label: 'Thứ 6' },
    { value: 'saturday', label: 'Thứ 7' },
    { value: 'sunday', label: 'Chủ nhật' },
  ];

  return (
    <div className="create-template-page">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="create-template-header"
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
          <h1 className="page-title">Tạo sections cho: {template.name}</h1>
          <p className="page-subtitle">Thêm các ngày tập và bài tập cho mẫu lịch tập</p>
        </div>
      </motion.div>

      {/* Sections */}
      <div className="sections-container">
        <div className="sections-header">
          <h2 className="sections-title">Các ngày tập</h2>
          <motion.button
            className="btn-add-section"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={addSection}
          >
            <Plus size={18} />
            Thêm ngày tập
          </motion.button>
        </div>

        {/* Display created sections from template */}
        {template.sections && template.sections.length > 0 && (
          <div className="created-sections-list">
            <h3 className="created-sections-title">Các ngày tập đã tạo ({template.sections.length})</h3>
            {template.sections.map((section, index) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="created-section-card"
              >
                <div className="created-section-header">
                  <div className="created-section-info">
                    <div className="created-section-number">{index + 1}</div>
                    <div>
                      <div className="created-section-day">{section.getDayOfWeekText()}</div>
                      <div className="created-section-name">{section.sectionName}</div>
                    </div>
                    <div className="created-section-badge">
                      {section.getExerciseCount()} bài tập
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Form sections to create */}
        {sections.length === 0 ? (
          <div className="empty-sections">
            <p>Chưa có section nào cần tạo. Hãy thêm section mới!</p>
            <motion.button
              className="btn-primary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={addSection}
            >
              <Plus size={18} />
              Thêm ngày tập
            </motion.button>
          </div>
        ) : (
          <div className="sections-list">
            {sections.map((section, sectionIndex) => {
              const isExpanded = expandedSections[section.id] === true;
              return (
                <motion.div
                  key={section.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: sectionIndex * 0.1 }}
                  className="section-form-card"
                >
                  <div className="section-form-header">
                    <div className="section-form-header-left">
                      <div className="section-number">{sectionIndex + 1}</div>
                      <div className="section-form-info">
                        <input
                          type="text"
                          placeholder="Tên section (VD: ARMS + ABS + CALFS)"
                          value={section.section_name}
                          onChange={(e) => updateSection(section.id, 'section_name', e.target.value)}
                          className="section-name-input"
                        />
                        <div className="section-form-meta">
                          <select
                            value={section.day_of_week}
                            onChange={(e) => updateSection(section.id, 'day_of_week', e.target.value)}
                            className="section-day-select"
                          >
                            {dayOptions.map(day => (
                              <option key={day.value} value={day.value}>{day.label}</option>
                            ))}
                          </select>
                          <span className="section-order">Thứ tự: {section.section_order}</span>
                        </div>
                      </div>
                    </div>
                    <div className="section-form-actions">
                      <button
                        className="section-toggle-btn"
                        onClick={() => toggleSection(section.id)}
                      >
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {sections.length > 1 && (
                        <button
                          className="section-remove-btn"
                          onClick={() => removeSection(section.id)}
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        className="section-form-content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="section-items-header">
                          <h3>Danh sách bài tập ({section.items.length})</h3>
                          <button
                            className="btn-add-exercise"
                            onClick={() => addExerciseToSection(section.id)}
                          >
                            <Plus size={16} />
                            Thêm bài tập
                          </button>
                        </div>

                        {section.items.length === 0 ? (
                          <div className="empty-items">
                            <p>Chưa có bài tập nào. Hãy thêm bài tập đầu tiên!</p>
                          </div>
                        ) : (
                          <div className="items-table-container">
                            <table className="items-table">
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
                                {section.items.map((item, itemIndex) => (
                                  <motion.tr
                                    key={item.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: itemIndex * 0.05 }}
                                    className="item-table-row"
                                  >
                                    <td className="item-order">{item.order}</td>
                                    <td className="item-exercise">
                                      <select
                                        value={item.exercise_id || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'exercise_id', e.target.value)}
                                        className="exercise-select"
                                        required
                                      >
                                        <option value="">Chọn bài tập</option>
                                        {exercises.map(ex => (
                                          <option key={ex.id} value={ex.id}>
                                            {ex.getName(currentLang)}
                                          </option>
                                        ))}
                                      </select>
                                    </td>
                                    <td className="item-sets">
                                      <input
                                        type="number"
                                        min="1"
                                        value={item.sets || 3}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'sets', e.target.value)}
                                        className="item-input"
                                      />
                                    </td>
                                    <td className="item-reps">
                                      <input
                                        type="text"
                                        placeholder="10-12"
                                        value={item.reps || '10-12'}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'reps', e.target.value)}
                                        className="item-input"
                                      />
                                    </td>
                                    <td className="item-rpe">
                                      <input
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={item.rpe || 9}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'rpe', e.target.value)}
                                        className="item-input"
                                      />
                                    </td>
                                    <td className="item-rir">
                                      <input
                                        type="number"
                                        min="0"
                                        value={item.rir || 1}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'rir', e.target.value)}
                                        className="item-input"
                                      />
                                    </td>
                                    <td className="item-tempo">
                                      <input
                                        type="text"
                                        placeholder="2.0.1.0"
                                        value={item.tempo || '2.0.1.0'}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'tempo', e.target.value)}
                                        className="item-input"
                                      />
                                    </td>
                                    <td className="item-rest">
                                      <input
                                        type="number"
                                        min="0"
                                        value={item.rest_seconds || 60}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'rest_seconds', e.target.value)}
                                        className="item-input"
                                      />
                                    </td>
                                    <td className="item-note">
                                      <input
                                        type="text"
                                        placeholder="Ghi chú"
                                        value={item.note || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'note', e.target.value)}
                                        className="item-input"
                                      />
                                    </td>
                                    <td className="item-actions">
                                      <button
                                        className="item-remove-btn"
                                        onClick={() => removeExerciseFromSection(section.id, item.id)}
                                      >
                                        <Trash2 size={16} />
                                      </button>
                                    </td>
                                  </motion.tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        <div className="section-submit">
                          <button
                            className="btn-submit-section"
                            onClick={() => handleSubmitSection(section)}
                            disabled={isSubmitting || !section.section_name.trim() || section.items.length === 0}
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 size={18} className="spinner" />
                                Đang tạo...
                              </>
                            ) : (
                              <>
                                <Save size={18} />
                                Tạo section này
                              </>
                            )}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}

        {sections.length === 0 && (
          <div className="finish-section">
            <motion.button
              className="btn-finish"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleFinish}
            >
              Hoàn thành
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateTrainingProgramTemplate;

