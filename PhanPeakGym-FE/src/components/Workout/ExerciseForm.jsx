import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Trash2, Edit } from 'lucide-react';
import './ExerciseForm.css';

const ExerciseForm = ({ exercise, index, onAdd, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(!exercise);
  const [formData, setFormData] = useState({
    exerciseName: exercise?.exerciseName || '',
    exerciseId: exercise?.exerciseId || '',
    type: exercise?.type || 'reps',
    reps: exercise?.reps || 10,
    time: exercise?.time || 30,
    sets: exercise?.sets || 3,
    restTime: exercise?.restTime || 60,
  });

  useEffect(() => {
    if (exercise) {
      setFormData({
        exerciseName: exercise.exerciseName || '',
        exerciseId: exercise.exerciseId || '',
        type: exercise.type || 'reps',
        reps: exercise.reps || 10,
        time: exercise.time || 30,
        sets: exercise.sets || 3,
        restTime: exercise.restTime || 60,
      });
    }
  }, [exercise]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'reps' || name === 'time' || name === 'sets' || name === 'restTime'
        ? parseInt(value) || 0
        : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const exerciseData = {
      exerciseName: formData.exerciseName,
      exerciseId: formData.exerciseId || Date.now(),
      type: formData.type,
      sets: formData.sets,
      restTime: formData.restTime,
    };

    if (formData.type === 'reps') {
      exerciseData.reps = formData.reps;
    } else if (formData.type === 'time') {
      exerciseData.time = formData.time;
    }

    if (onAdd) {
      onAdd(exerciseData);
      setFormData({
        exerciseName: '',
        exerciseId: '',
        type: 'reps',
        reps: 10,
        time: 30,
        sets: 3,
        restTime: 60,
      });
    } else if (onUpdate) {
      onUpdate(exerciseData);
      setIsEditing(false);
    }
  };

  if (!exercise && !isEditing) {
    return (
      <motion.button
        className="add-exercise-btn"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsEditing(true)}
      >
        <Plus size={18} />
        Thêm bài tập
      </motion.button>
    );
  }

  if (exercise && !isEditing) {
    return (
      <motion.div
        className="exercise-form-preview"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
      >
        <div className="preview-content">
          <div className="preview-info">
            <h4>{exercise.exerciseName}</h4>
            <div className="preview-details">
              <span>{exercise.sets} set</span>
              {exercise.type === 'reps' && <span>{exercise.reps} reps</span>}
              {exercise.type === 'time' && <span>{exercise.time}s</span>}
              {exercise.type === 'to-failure' && <span>Tới khi mệt</span>}
              <span>Nghỉ {exercise.restTime}s</span>
            </div>
          </div>
          <div className="preview-actions">
            <button
              className="preview-btn edit-btn"
              onClick={() => setIsEditing(true)}
              title="Chỉnh sửa"
            >
              <Edit size={16} />
            </button>
            {onDelete && (
              <button
                className="preview-btn delete-btn"
                onClick={onDelete}
                title="Xóa"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="exercise-form-container"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
    >
      <form onSubmit={handleSubmit} className="exercise-form">
        <div className="form-row">
          <div className="form-group">
            <label>Tên bài tập *</label>
            <input
              type="text"
              name="exerciseName"
              value={formData.exerciseName}
              onChange={handleInputChange}
              required
              placeholder="Ví dụ: Squat, Push-up..."
            />
          </div>

          <div className="form-group">
            <label>Loại bài tập *</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              required
            >
              <option value="reps">Số reps</option>
              <option value="time">Thời gian</option>
              <option value="to-failure">Tới khi mệt</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          {formData.type === 'reps' && (
            <div className="form-group">
              <label>Số reps *</label>
              <input
                type="number"
                name="reps"
                value={formData.reps}
                onChange={handleInputChange}
                required
                min="1"
                placeholder="12"
              />
            </div>
          )}

          {formData.type === 'time' && (
            <div className="form-group">
              <label>Thời gian (giây) *</label>
              <input
                type="number"
                name="time"
                value={formData.time}
                onChange={handleInputChange}
                required
                min="1"
                placeholder="30"
              />
            </div>
          )}

          {formData.type === 'to-failure' && (
            <div className="form-group">
              <label>Ghi chú</label>
              <input
                type="text"
                value="Tập tới khi mệt"
                disabled
                className="disabled-input"
              />
            </div>
          )}

          <div className="form-group">
            <label>Số set *</label>
            <input
              type="number"
              name="sets"
              value={formData.sets}
              onChange={handleInputChange}
              required
              min="1"
              placeholder="3"
            />
          </div>

          <div className="form-group">
            <label>Nghỉ giữa set (giây) *</label>
            <input
              type="number"
              name="restTime"
              value={formData.restTime}
              onChange={handleInputChange}
              required
              min="0"
              placeholder="60"
            />
          </div>
        </div>

        <div className="form-actions">
          {exercise && (
            <button
              type="button"
              className="btn-cancel"
              onClick={() => setIsEditing(false)}
            >
              <X size={16} />
              Hủy
            </button>
          )}
          <button type="submit" className="btn-submit">
            {exercise ? 'Cập nhật' : 'Thêm'}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default ExerciseForm;

