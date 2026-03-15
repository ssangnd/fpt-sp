import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Play, Search, Filter, X, Dumbbell, Loader2, AlertCircle, Eye, Settings } from 'lucide-react';
import ExerciseService from '../services/api/ExerciseService';
import { ApiError } from '../services/api/ApiClient';
import ExerciseDetailDialog from '../components/Exercise/ExerciseDetailDialog';
import ExerciseFormDialog from '../components/Exercise/ExerciseFormDialog';
import './Exercises.css';

const Exercises = () => {
  const navigate = useNavigate();
  const [exercises, setExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [editingExercise, setEditingExercise] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    videoUrl: '',
    type: 'Strength',
    difficulty: 'Dễ',
    muscleGroups: '',
  });

  // Load exercises on mount
  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await ExerciseService.getExercises();
      if (response.success) {
        setExercises(response.data || []);
      }
    } catch (err) {
      console.error('Error loading exercises:', err);
      if (err instanceof ApiError) {
        setError(err.message || 'Không thể tải danh sách bài tập');
      } else {
        setError('Đã xảy ra lỗi khi tải danh sách bài tập');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Get unique categories for filter
  const exerciseTypes = React.useMemo(() => {
    const categories = new Set();
    exercises.forEach(exercise => {
      if (exercise.getCategoryName()) {
        categories.add(exercise.getCategoryName());
      }
    });
    return ['all', ...Array.from(categories)];
  }, [exercises]);

  const filteredExercises = exercises.filter(exercise => {
    const exerciseName = exercise.getName().toLowerCase();
    const exerciseDescription = exercise.getDescription().toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    
    const matchesSearch = exerciseName.includes(searchLower) ||
                         exerciseDescription.includes(searchLower);
    
    const matchesFilter = filterType === 'all' || 
                         exercise.getCategoryName() === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const handleViewDetail = (exercise) => {
    setSelectedExercise(exercise);
    setShowDetailDialog(true);
  };

  const handleOpenDialog = (exercise = null) => {
    if (exercise) {
      // Navigate to edit page
      navigate(`/dashboard/exercises/${exercise.id}/edit`);
    } else {
      // Navigate to create page
      navigate('/dashboard/exercises/new');
    }
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setEditingExercise(null);
  };

  const handleFormSuccess = () => {
    // Reload exercises after create/update
    loadExercises();
    handleCloseDialog();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bài tập này?')) {
      try {
        const response = await ExerciseService.deleteExercise(id);
        if (response.success) {
          // Reload exercises after deletion
          await loadExercises();
        }
      } catch (err) {
        console.error('Error deleting exercise:', err);
        alert(err instanceof ApiError 
          ? err.message 
          : 'Không thể xóa bài tập. Vui lòng thử lại.');
      }
    }
  };


  return (
    <div className="exercises-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div>
          <h1 className="page-title">Quản lý bài tập</h1>
          <p className="page-subtitle">Quản lý thông tin và video hướng dẫn các bài tập</p>
        </div>
        <div className="header-actions-exercises">
          <motion.button
            className="btn-secondary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard/exercises/manage')}
          >
            <Settings size={20} />
            Quản lý loại và nhóm cơ
          </motion.button>
          <motion.button
            className="btn-primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleOpenDialog()}
          >
            <Plus size={20} />
            Thêm bài tập
          </motion.button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="exercises-filters"
      >
        <div className="search-box">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Tìm kiếm bài tập..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-group">
          <Filter size={18} />
          <select
            className="filter-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">Tất cả loại</option>
            {exerciseTypes.filter(type => type !== 'all').map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </motion.div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="error-banner"
        >
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="error-close-btn">
            <X size={16} />
          </button>
        </motion.div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="loading-container"
        >
          <Loader2 size={32} className="loading-spinner" />
          <p>Đang tải danh sách bài tập...</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="exercises-table-container"
        >
          <table className="exercises-table">
            <thead>
              <tr>
                <th>Tên bài tập</th>
                <th>Mô tả</th>
                <th>Loại</th>
                <th>Độ khó</th>
                <th>Nhóm cơ</th>
                <th>Video</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredExercises.length > 0 ? (
                filteredExercises.map((exercise, index) => {
                  const difficultyText = exercise.getDifficultyText();
                  const difficultyClass = difficultyText.toLowerCase().replace(' ', '-');
                  
                  return (
                    <motion.tr
                      key={exercise.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="exercise-table-row"
                    >
                      <td>
                        <div className="exercise-name-cell">
                          <Dumbbell size={16} />
                          <span className="exercise-name">{exercise.getName()}</span>
                        </div>
                      </td>
                      <td>
                        <span className="exercise-description" title={exercise.getDescription()}>
                          {exercise.getDescription()}
                        </span>
                      </td>
                      <td>
                        <span className={`exercise-type-badge ${exercise.category?.code || 'default'}`}>
                          {exercise.getCategoryName()}
                        </span>
                      </td>
                      <td>
                        <span className={`exercise-difficulty-badge ${difficultyClass}`}>
                          {difficultyText}
                        </span>
                      </td>
                      <td>
                        <div className="exercise-muscle-groups">
                          {exercise.getMuscleGroupNames().length > 0 ? (
                            exercise.getMuscleGroupNames().map((group, idx) => (
                              <span key={idx} className="muscle-group-tag">{group}</span>
                            ))
                          ) : (
                            <span className="no-muscle-groups">-</span>
                          )}
                        </div>
                      </td>
                      <td>
                        {exercise.video ? (
                          <a
                            href={exercise.video}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="video-link"
                          >
                            <Play size={16} />
                            Xem video
                          </a>
                        ) : (
                          <span className="no-video">Chưa có</span>
                        )}
                      </td>
                      <td>
                        <div className="exercise-action-buttons">
                          <button
                            className="exercise-action-btn view-btn"
                            title="Xem chi tiết"
                            onClick={() => handleViewDetail(exercise)}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            className="exercise-action-btn exercise-row-edit-btn"
                            title="Chỉnh sửa"
                            onClick={() => handleOpenDialog(exercise)}
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            className="exercise-action-btn delete-btn"
                            title="Xóa"
                            onClick={() => handleDelete(exercise.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="no-exercises">
                    <p>{searchTerm || filterType !== 'all' ? 'Không tìm thấy bài tập nào' : 'Chưa có bài tập nào'}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Exercise Detail Dialog */}
      <ExerciseDetailDialog
        exercise={selectedExercise}
        isOpen={showDetailDialog}
        onClose={() => {
          setShowDetailDialog(false);
          setSelectedExercise(null);
        }}
      />

      {/* Exercise Form Dialog */}
      <ExerciseFormDialog
        exercise={editingExercise}
        isOpen={showDialog}
        onClose={handleCloseDialog}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
};

export default Exercises;

