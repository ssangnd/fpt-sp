import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, User, Calendar, Edit, ClipboardList, CheckCircle } from 'lucide-react';
import ExerciseForm from './ExerciseForm';
import WorkoutDayCard from './WorkoutDayCard';
import './WorkoutDialog.css';

const WorkoutDialog = ({ date, workout, isViewMode = false, onClose, onSave, onEdit }) => {
  const [activeTab, setActiveTab] = useState('exercises'); // 'exercises' or 'records'
  const [memberName, setMemberName] = useState(workout?.memberName || '');
  const [memberId, setMemberId] = useState(workout?.memberId || '');
  const [exercises, setExercises] = useState(workout?.exercises || []);

  // Dữ liệu mẫu ghi nhận thực tế (từ client) - map từ exercises
  const getWorkoutRecords = () => {
    if (!workout || !workout.exercises) return [];
    
    // Dữ liệu mẫu - trong thực tế sẽ lấy từ API
    const recordsMap = {
      'Squat': {
        actual: { sets: 4, reps: [15, 15, 14, 12], completed: true },
        notes: 'Set cuối chỉ được 12 reps',
        completedAt: '2025-12-01 08:30',
      },
      'Push-up': {
        actual: { sets: 3, reps: [20, 18, 15], completed: true },
        notes: 'Mệt dần về cuối',
        completedAt: '2025-12-01 08:45',
      },
      'Plank': {
        actual: { sets: 3, time: [90, 85, 80], completed: true },
        notes: 'Giữ được đúng thời gian',
        completedAt: '2025-12-01 09:00',
      },
      'Burpee': {
        actual: { sets: 3, reps: [25, 20, 18], completed: true },
        notes: 'Tập tới khi mệt, số reps giảm dần',
        completedAt: '2025-12-01 09:15',
      },
      'Deadlift': {
        actual: { sets: 3, reps: [8, 8, 6], completed: false },
        notes: 'Chỉ tập được 3 set, set cuối không đủ sức',
        completedAt: '2025-12-01 09:30',
      },
      'Bench Press': {
        actual: { sets: 3, reps: [10, 10, 9], completed: true },
        notes: 'Tốt, gần đạt mục tiêu',
        completedAt: '2025-12-01 09:45',
      },
    };

    return workout.exercises.map((exercise) => {
      const record = recordsMap[exercise.exerciseName] || {
        actual: exercise.type === 'reps' 
          ? { sets: exercise.sets, reps: Array(exercise.sets).fill(exercise.reps), completed: true }
          : exercise.type === 'time'
          ? { sets: exercise.sets, time: Array(exercise.sets).fill(exercise.time), completed: true }
          : { sets: exercise.sets, reps: [20, 18, 15], completed: true },
        notes: 'Chưa có ghi chú',
        completedAt: date + ' ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };

      return {
        id: exercise.id,
        exerciseName: exercise.exerciseName,
        planned: {
          sets: exercise.sets,
          reps: exercise.reps,
          time: exercise.time,
          type: exercise.type,
        },
        ...record,
      };
    });
  };

  const workoutRecords = getWorkoutRecords();

  useEffect(() => {
    if (workout) {
      setMemberName(workout.memberName);
      setMemberId(workout.memberId);
      setExercises(workout.exercises);
    } else {
      setMemberName('');
      setMemberId('');
      setExercises([]);
    }
  }, [workout]);

  const handleAddExercise = (exerciseData) => {
    const newExercise = {
      ...exerciseData,
      id: exercises.length > 0 ? Math.max(...exercises.map(e => e.id)) + 1 : 1,
    };
    setExercises([...exercises, newExercise]);
  };

  const handleUpdateExercise = (id, exerciseData) => {
    setExercises(exercises.map(ex =>
      ex.id === id ? { ...exerciseData, id } : ex
    ));
  };

  const handleDeleteExercise = (id) => {
    setExercises(exercises.filter(ex => ex.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!memberName || exercises.length === 0) {
      alert('Vui lòng điền đầy đủ thông tin và thêm ít nhất một bài tập');
      return;
    }

    onSave({
      date,
      memberId: memberId || Date.now(),
      memberName,
      exercises,
    });
  };

  // View mode - chỉ hiển thị lịch tập
  if (isViewMode && workout) {
    return (
      <motion.div
        className="workout-dialog-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="workout-dialog-content view-mode"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="dialog-header">
            <div>
              <h2>Lịch tập của {workout.memberName}</h2>
              <div className="dialog-date">
                <Calendar size={16} />
                <span>{date}</span>
              </div>
            </div>
            <div className="dialog-header-actions">
              <motion.button
                className="dialog-action-btn edit-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  onClose();
                  if (onEdit) {
                    setTimeout(() => onEdit(workout), 100);
                  }
                }}
                title="Chỉnh sửa"
              >
                <Edit size={18} />
                Chỉnh sửa
              </motion.button>
              <button className="dialog-close-btn" onClick={onClose}>
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="workout-view-content">
            {/* Tabs */}
            <div className="workout-dialog-tabs">
              <motion.button
                className={`workout-tab ${activeTab === 'exercises' ? 'active' : ''}`}
                onClick={() => setActiveTab('exercises')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ClipboardList size={18} />
                Danh sách bài tập
              </motion.button>
              <motion.button
                className={`workout-tab ${activeTab === 'records' ? 'active' : ''}`}
                onClick={() => setActiveTab('records')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <CheckCircle size={18} />
                Ghi nhận thực tế
              </motion.button>
            </div>

            {/* Tab Content */}
            <div className="workout-tab-content">
              {activeTab === 'exercises' && (
                <WorkoutDayCard
                  workout={workout}
                  onEdit={() => {}}
                  onDelete={() => {}}
                />
              )}

              {activeTab === 'records' && (
                <div className="workout-records-container">
                  <div className="records-header">
                    <h3>Ghi nhận thực tế từ khách hàng</h3>
                    <p className="records-subtitle">Dữ liệu đã được khách hàng nhập</p>
                  </div>
                  {workoutRecords.length > 0 ? (
                    <div className="workout-records-table-container">
                      <table className="workout-records-table">
                        <thead>
                          <tr>
                            <th>Bài tập</th>
                            <th>Kế hoạch</th>
                            <th>Thực tế</th>
                            <th>Ghi chú</th>
                            <th>Thời gian</th>
                            <th>Trạng thái</th>
                          </tr>
                        </thead>
                        <tbody>
                          {workoutRecords.map((record, index) => (
                            <motion.tr
                              key={record.id}
                              className="workout-record-row"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                            >
                              <td>
                                <div className="record-exercise-name">
                                  <span className="exercise-name-bold">{record.exerciseName}</span>
                                </div>
                              </td>
                              <td>
                                <div className="record-planned">
                                  {record.planned.type === 'reps' && (
                                    <span>{record.planned.sets} set × {record.planned.reps} reps</span>
                                  )}
                                  {record.planned.type === 'time' && (
                                    <span>{record.planned.sets} set × {record.planned.time}s</span>
                                  )}
                                  {record.planned.type === 'to-failure' && (
                                    <span>{record.planned.sets} set - Tới khi mệt</span>
                                  )}
                                </div>
                              </td>
                              <td>
                                <div className="record-actual">
                                  {record.actual.reps ? (
                                    <div className="actual-reps">
                                      {record.actual.reps.map((rep, idx) => (
                                        <span key={idx} className="rep-badge">
                                          Set {idx + 1}: {rep} reps
                                        </span>
                                      ))}
                                    </div>
                                  ) : record.actual.time ? (
                                    <div className="actual-time">
                                      {record.actual.time.map((time, idx) => (
                                        <span key={idx} className="time-badge">
                                          Set {idx + 1}: {time}s
                                        </span>
                                      ))}
                                    </div>
                                  ) : null}
                                  {record.actual.sets < record.planned.sets && (
                                    <span className="incomplete-badge">Chưa hoàn thành</span>
                                  )}
                                </div>
                              </td>
                              <td>
                                <span className="record-notes">{record.notes}</span>
                              </td>
                              <td>
                                <span className="record-time">{record.completedAt}</span>
                              </td>
                              <td>
                                <span className={`record-status ${record.actual.completed ? 'completed' : 'incomplete'}`}>
                                  {record.actual.completed ? 'Hoàn thành' : 'Chưa hoàn thành'}
                                </span>
                              </td>
                            </motion.tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="no-records-message">
                      <CheckCircle size={48} />
                      <p>Chưa có ghi nhận thực tế từ khách hàng</p>
                      <p className="no-records-subtitle">Khách hàng sẽ nhập dữ liệu sau khi hoàn thành buổi tập</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // Edit/Create mode
  return (
    <motion.div
      className="workout-dialog-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="workout-dialog-content"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dialog-header">
          <div>
            <h2>{workout ? 'Chỉnh sửa lịch tập' : 'Tạo lịch tập mới'}</h2>
            <div className="dialog-date">
              <Calendar size={16} />
              <span>{date}</span>
            </div>
          </div>
          <button className="dialog-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="workout-dialog-tabs">
          <motion.button
            className={`workout-tab ${activeTab === 'exercises' ? 'active' : ''}`}
            onClick={() => setActiveTab('exercises')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ClipboardList size={18} />
            Danh sách bài tập
          </motion.button>
          <motion.button
            className={`workout-tab ${activeTab === 'records' ? 'active' : ''}`}
            onClick={() => setActiveTab('records')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <CheckCircle size={18} />
            Ghi nhận thực tế
          </motion.button>
        </div>

        {/* Tab Content */}
        <div className="workout-tab-content">
          {activeTab === 'exercises' && (
            <form onSubmit={handleSubmit} className="workout-form">
              <div className="form-section">
                <h3 className="section-title">Thông tin khách hàng</h3>
                <div className="form-group">
                  <label>
                    <User size={16} />
                    Tên khách hàng *
                  </label>
                  <input
                    type="text"
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    required
                    placeholder="Nhập tên khách hàng"
                  />
                </div>
              </div>

              <div className="form-section">
                <div className="section-header">
                  <h3 className="section-title">Danh sách bài tập ({exercises.length})</h3>
                </div>

                <div className="add-exercise-wrapper">
                  <ExerciseForm onAdd={handleAddExercise} />
                </div>

                <AnimatePresence>
                  {exercises.length > 0 ? (
                    <div className="exercises-form-list">
                      {exercises.map((exercise, index) => (
                        <ExerciseForm
                          key={exercise.id}
                          exercise={exercise}
                          index={index}
                          onUpdate={(data) => handleUpdateExercise(exercise.id, data)}
                          onDelete={() => handleDeleteExercise(exercise.id)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="no-exercises-message">
                      <p>Chưa có bài tập nào. Thêm bài tập để bắt đầu.</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={onClose}>
                  Hủy
                </button>
                <button type="submit" className="btn-primary">
                  {workout ? 'Cập nhật' : 'Tạo lịch tập'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'records' && (
            <div className="workout-records-container">
              <div className="records-header">
                <h3>Ghi nhận thực tế từ khách hàng</h3>
                <p className="records-subtitle">Dữ liệu đã được khách hàng nhập</p>
              </div>
              {workoutRecords.length > 0 ? (
                <div className="workout-records-table-container">
                  <table className="workout-records-table">
                    <thead>
                      <tr>
                        <th>Bài tập</th>
                        <th>Kế hoạch</th>
                        <th>Thực tế</th>
                        <th>Ghi chú</th>
                        <th>Thời gian</th>
                        <th>Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {workoutRecords.map((record, index) => (
                        <motion.tr
                          key={record.id}
                          className="workout-record-row"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <td>
                            <div className="record-exercise-name">
                              <span className="exercise-name-bold">{record.exerciseName}</span>
                            </div>
                          </td>
                          <td>
                            <div className="record-planned">
                              {record.planned.type === 'reps' && (
                                <span>{record.planned.sets} set × {record.planned.reps} reps</span>
                              )}
                              {record.planned.type === 'time' && (
                                <span>{record.planned.sets} set × {record.planned.time}s</span>
                              )}
                              {record.planned.type === 'to-failure' && (
                                <span>{record.planned.sets} set - Tới khi mệt</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="record-actual">
                              {record.actual.reps ? (
                                <div className="actual-reps">
                                  {record.actual.reps.map((rep, idx) => (
                                    <span key={idx} className="rep-badge">
                                      Set {idx + 1}: {rep} reps
                                    </span>
                                  ))}
                                </div>
                              ) : record.actual.time ? (
                                <div className="actual-time">
                                  {record.actual.time.map((time, idx) => (
                                    <span key={idx} className="time-badge">
                                      Set {idx + 1}: {time}s
                                    </span>
                                  ))}
                                </div>
                              ) : null}
                              {record.actual.sets < record.planned.sets && (
                                <span className="incomplete-badge">Chưa hoàn thành</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <span className="record-notes">{record.notes}</span>
                          </td>
                          <td>
                            <span className="record-time">{record.completedAt}</span>
                          </td>
                          <td>
                            <span className={`record-status ${record.actual.completed ? 'completed' : 'incomplete'}`}>
                              {record.actual.completed ? 'Hoàn thành' : 'Chưa hoàn thành'}
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="no-records-message">
                  <CheckCircle size={48} />
                  <p>Chưa có ghi nhận thực tế từ khách hàng</p>
                  <p className="no-records-subtitle">Khách hàng sẽ nhập dữ liệu sau khi hoàn thành buổi tập</p>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default WorkoutDialog;

