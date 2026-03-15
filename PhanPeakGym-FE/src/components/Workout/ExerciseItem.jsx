import React from 'react';
import { motion } from 'framer-motion';
import { Dumbbell, Clock, Repeat, Target } from 'lucide-react';
import './ExerciseItem.css';

const ExerciseItem = ({ exercise, index }) => {
  const getExerciseTypeDisplay = () => {
    if (exercise.type === 'reps') {
      return (
        <div className="exercise-type-display">
          <Repeat size={16} />
          <span>{exercise.reps} reps</span>
        </div>
      );
    } else if (exercise.type === 'time') {
      return (
        <div className="exercise-type-display">
          <Clock size={16} />
          <span>{exercise.time}s</span>
        </div>
      );
    } else if (exercise.type === 'to-failure') {
      return (
        <div className="exercise-type-display to-failure">
          <Target size={16} />
          <span>Tới khi mệt</span>
        </div>
      );
    }
  };

  return (
    <motion.div
      className="exercise-item"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      whileHover={{ x: 5, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
    >
      <div className="exercise-item-header">
        <div className="exercise-name-section">
          <Dumbbell size={18} className="exercise-icon" />
          <h4 className="exercise-name">{exercise.exerciseName}</h4>
        </div>
        {getExerciseTypeDisplay()}
      </div>

      <div className="exercise-details">
        <div className="exercise-detail-item">
          <span className="detail-label">Số set:</span>
          <span className="detail-value">{exercise.sets} set</span>
        </div>
        {exercise.restTime && (
          <div className="exercise-detail-item">
            <span className="detail-label">Nghỉ giữa set:</span>
            <span className="detail-value">{exercise.restTime}s</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ExerciseItem;

