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

const CreateTrainingProgram = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [program, setProgram] = useState(null);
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
      const [programResponse, exercisesResponse] = await Promise.all([
        TrainingProgramService.getProgramById(id),
        ExerciseService.getExercises({ lang: currentLang }),
      ]);

      if (programResponse.success) {
        setProgram(programResponse.data);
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
      reps: '10-12',
      rpe: 9,
      rir: 1,
      tempo: '2.0.1.0',
      note: '',
      rest_seconds: 60,
    };

    setSections(sections.map(s => {
      if (s.id === sectionId) {
        const items = [...s.items, newItem];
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

  const handleSubmitSection = async (section) => {
    if (!section.section_name.trim()) {
      toast.error('Vui lòng nhập tên section');
      return;
    }

    if (section.items.length === 0) {
      toast.error('Vui lòng thêm ít nhất 1 bài tập');
      return;
    }

    const invalidItems = section.items.filter(item => !item.exercise_id);
    if (invalidItems.length > 0) {
      toast.error('Vui lòng chọn bài tập cho tất cả các items');
      return;
    }

    setIsSubmitting(true);
    try {
      const submitData = {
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

      const response = await TrainingProgramService.createProgramSectionWithItems(id, submitData);

      if (response.success) {
        toast.success(`Tạo section "${section.section_name}" thành công!`);
        setSections(sections.filter(s => s.id !== section.id));
        const newExpanded = { ...expandedSections };
        delete newExpanded[section.id];
        setExpandedSections(newExpanded);
        loadData();
      }
    } catch (err) {
      console.error('Error creating section:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tạo section');
      } else {
        toast.error('Đã xảy ra lỗi khi tạo section');
      }
    } finally {
      setIsSubmitting(false);
    }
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

  return (
    <div className="create-template-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="create-template-header"
      >
        <motion.button
          className="back-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/dashboard/workout-plan')}
        >
          <ArrowLeft size={20} />
          Quay lại
        </motion.button>
        <div className="header-content">
          <h1 className="page-title">Tạo lịch tập cho khách hàng</h1>
          {program && (
            <p className="page-subtitle">
              Khách hàng: {program.getClientName()} - Tuần {program.week}
            </p>
          )}
        </div>
      </motion.div>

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

        {/* Display created sections from program */}
        {program && program.sections && program.sections.length > 0 && (
          <div className="created-sections-list">
            <h3 className="created-sections-title">Các ngày tập đã tạo ({program.sections.length})</h3>
            {program.sections.map((section, index) => (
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
                            <option value="monday">Thứ 2</option>
                            <option value="tuesday">Thứ 3</option>
                            <option value="wednesday">Thứ 4</option>
                            <option value="thursday">Thứ 5</option>
                            <option value="friday">Thứ 6</option>
                            <option value="saturday">Thứ 7</option>
                            <option value="sunday">Chủ nhật</option>
                          </select>
                          <span className="section-order">Thứ tự: {section.section_order}</span>
                        </div>
                      </div>
                    </div>
                    <div className="section-form-actions">
                      <button
                        className="section-toggle-btn"
                        onClick={() => setExpandedSections({
                          ...expandedSections,
                          [section.id]: !isExpanded,
                        })}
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
                          <motion.button
                            className="btn-add-exercise"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => addExerciseToSection(section.id)}
                          >
                            <Plus size={16} />
                            Thêm bài tập
                          </motion.button>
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
                                    className="item-table-row"
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: itemIndex * 0.05 }}
                                  >
                                    <td className="item-order">{item.order}</td>
                                    <td className="item-exercise">
                                      <select
                                        value={item.exercise_id || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'exercise_id', e.target.value)}
                                        className="exercise-select"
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
                                        value={item.sets || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'sets', e.target.value)}
                                        className="item-input"
                                        min="0"
                                      />
                                    </td>
                                    <td className="item-reps">
                                      <input
                                        type="text"
                                        value={item.reps || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'reps', e.target.value)}
                                        className="item-input"
                                        placeholder="10-12"
                                      />
                                    </td>
                                    <td className="item-rpe">
                                      <input
                                        type="number"
                                        value={item.rpe || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'rpe', e.target.value)}
                                        className="item-input"
                                        min="0"
                                        max="10"
                                      />
                                    </td>
                                    <td className="item-rir">
                                      <input
                                        type="number"
                                        value={item.rir || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'rir', e.target.value)}
                                        className="item-input"
                                        min="0"
                                      />
                                    </td>
                                    <td className="item-tempo">
                                      <input
                                        type="text"
                                        value={item.tempo || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'tempo', e.target.value)}
                                        className="item-input"
                                        placeholder="2.0.1.0"
                                      />
                                    </td>
                                    <td className="item-rest">
                                      <input
                                        type="number"
                                        value={item.rest_seconds || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'rest_seconds', e.target.value)}
                                        className="item-input"
                                        min="0"
                                      />
                                    </td>
                                    <td className="item-note">
                                      <input
                                        type="text"
                                        value={item.note || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'note', e.target.value)}
                                        className="item-input"
                                        placeholder="Ghi chú"
                                      />
                                    </td>
                                    <td className="item-actions">
                                      <motion.button
                                        className="item-remove-btn"
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => removeExerciseFromSection(section.id, item.id)}
                                      >
                                        <Trash2 size={16} />
                                      </motion.button>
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

        {sections.length === 0 && program && program.sections && program.sections.length > 0 && (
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
                          placeholder="Tên section (VD: ARMS + ABS)"
                          value={section.section_name}
                          onChange={(e) => updateSection(section.id, 'section_name', e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="section-name-input"
                        />
                        <div className="section-form-meta">
                          <select
                            value={section.day_of_week}
                            onChange={(e) => updateSection(section.id, 'day_of_week', e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            className="section-day-select"
                          >
                            <option value="monday">Thứ 2</option>
                            <option value="tuesday">Thứ 3</option>
                            <option value="wednesday">Thứ 4</option>
                            <option value="thursday">Thứ 5</option>
                            <option value="friday">Thứ 6</option>
                            <option value="saturday">Thứ 7</option>
                            <option value="sunday">Chủ nhật</option>
                          </select>
                          <span className="section-order">Thứ tự: {section.section_order}</span>
                        </div>
                      </div>
                    </div>
                    <div className="section-form-actions">
                      <motion.button
                        className="section-remove-btn"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSection(section.id);
                        }}
                      >
                        <Trash2 size={18} />
                      </motion.button>
                      <motion.button
                        className="section-toggle-btn"
                        onClick={() => setExpandedSections({
                          ...expandedSections,
                          [section.id]: !isExpanded,
                        })}
                      >
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </motion.button>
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
                          <h3>Danh sách bài tập</h3>
                          <motion.button
                            className="btn-add-exercise"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => addExerciseToSection(section.id)}
                          >
                            <Plus size={16} />
                            Thêm bài tập
                          </motion.button>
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
                                    className="item-table-row"
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: itemIndex * 0.05 }}
                                  >
                                    <td className="item-order">{item.order}</td>
                                    <td className="item-exercise">
                                      <select
                                        value={item.exercise_id || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'exercise_id', e.target.value)}
                                        className="exercise-select"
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
                                        value={item.sets || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'sets', e.target.value)}
                                        className="item-input"
                                        min="0"
                                      />
                                    </td>
                                    <td className="item-reps">
                                      <input
                                        type="text"
                                        value={item.reps || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'reps', e.target.value)}
                                        className="item-input"
                                        placeholder="10-12"
                                      />
                                    </td>
                                    <td className="item-rpe">
                                      <input
                                        type="number"
                                        value={item.rpe || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'rpe', e.target.value)}
                                        className="item-input"
                                        min="0"
                                        max="10"
                                      />
                                    </td>
                                    <td className="item-rir">
                                      <input
                                        type="number"
                                        value={item.rir || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'rir', e.target.value)}
                                        className="item-input"
                                        min="0"
                                      />
                                    </td>
                                    <td className="item-tempo">
                                      <input
                                        type="text"
                                        value={item.tempo || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'tempo', e.target.value)}
                                        className="item-input"
                                        placeholder="2.0.1.0"
                                      />
                                    </td>
                                    <td className="item-rest">
                                      <input
                                        type="number"
                                        value={item.rest_seconds || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'rest_seconds', e.target.value)}
                                        className="item-input"
                                        min="0"
                                      />
                                    </td>
                                    <td className="item-note">
                                      <input
                                        type="text"
                                        value={item.note || ''}
                                        onChange={(e) => updateExerciseItem(section.id, item.id, 'note', e.target.value)}
                                        className="item-input"
                                        placeholder="Ghi chú"
                                      />
                                    </td>
                                    <td className="item-actions">
                                      <motion.button
                                        className="item-remove-btn"
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => removeExerciseFromSection(section.id, item.id)}
                                      >
                                        <Trash2 size={16} />
                                      </motion.button>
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

        {sections.length === 0 && (!program || !program.sections || program.sections.length === 0) && (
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
        )}
      </div>
    </div>
  );
};

export default CreateTrainingProgram;

