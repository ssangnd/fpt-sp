import React from 'react';
import { motion } from 'framer-motion';
import { Edit, Trash2, User, Calendar, Dumbbell, Repeat, Clock, Target } from 'lucide-react';
import './WorkoutDayCard.css';

const WorkoutDayCard = ({ workout, onEdit, onDelete }) => {
  const getExerciseTypeDisplay = (exercise) => {
    if (exercise.type === 'reps') {
      return (
        <div className="exercise-type-cell">
          <Repeat size={14} />
          <span>{exercise.reps} reps</span>
        </div>
      );
    } else if (exercise.type === 'time') {
      return (
        <div className="exercise-type-cell">
          <Clock size={14} />
          <span>{exercise.time}s</span>
        </div>
      );
    } else if (exercise.type === 'to-failure') {
      return (
        <div className="exercise-type-cell to-failure">
          <Target size={14} />
          <span>Tới khi mệt</span>
        </div>
      );
    }
  };

  return (
    <motion.div
      className="workout-day-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="workout-card-header">
        <div className="workout-member-info">
          <div className="workout-member-avatar">
            <User size={20} />
          </div>
          <div>
            <h3 className="workout-member-name">{workout.memberName}</h3>
            <div className="workout-date-info">
              <Calendar size={14} />
              <span>{workout.date}</span>
            </div>
          </div>
        </div>
        <div className="workout-card-actions">
          <motion.button
            className="workout-action-btn edit-btn"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onEdit}
            title="Chỉnh sửa"
          >
            <Edit size={18} />
          </motion.button>
          <motion.button
            className="workout-action-btn delete-btn"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onDelete}
            title="Xóa"
          >
            <Trash2 size={18} />
          </motion.button>
        </div>
      </div>

      <div className="workout-exercises">
        <div className="exercises-header">
          <h4>Danh sách bài tập ({workout.exercises.length})</h4>
        </div>
        <div className="workout-table-container">
          <table className="workout-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Tên bài tập</th>
                <th>Loại</th>
                <th>Số set</th>
                <th>Nghỉ giữa set</th>
              </tr>
            </thead>
            <tbody>
              {workout.exercises.map((exercise, index) => (
                <motion.tr
                  key={exercise.id}
                  className="workout-table-row"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <td>
                    <div className="table-cell-number">{index + 1}</div>
                  </td>
                  <td>
                    <div className="table-cell-exercise">
                      <Dumbbell size={16} />
                      <span className="exercise-name">{exercise.exerciseName}</span>
                    </div>
                  </td>
                  <td>
                    {getExerciseTypeDisplay(exercise)}
                  </td>
                  <td>
                    <span className="table-cell-value">{exercise.sets} set</span>
                  </td>
                  <td>
                    <span className="table-cell-value">{exercise.restTime}s</span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default WorkoutDayCard;

