import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Dumbbell, Target, BarChart3, Users, Globe, Video, Image as ImageIcon, AlertCircle, ExternalLink } from 'lucide-react';
import ExerciseService from '../../services/api/ExerciseService';
import { ApiError } from '../../services/api/ApiClient';
import { extractYouTubeId, getYouTubeEmbedUrl, isYouTubeUrl, getYouTubeThumbnail } from '../../utils/youtube';
import './ExerciseDetailDialog.css';

const ExerciseDetailDialog = ({ exercise, isOpen, onClose }) => {
  const [currentLang, setCurrentLang] = useState('vi');
  const [isLoading, setIsLoading] = useState(false);
  const [exerciseDetail, setExerciseDetail] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && exercise) {
      // Reset state when dialog opens
      setExerciseDetail(null);
      setError(null);
      // Use existing exercise data if available
      setExerciseDetail(exercise);
    }
  }, [isOpen, exercise]);

  useEffect(() => {
    if (isOpen && exerciseDetail && exerciseDetail.id && currentLang) {
      // Reload when language changes to get localized data
      const exerciseId = exerciseDetail.id;
      setIsLoading(true);
      setError(null);
      ExerciseService.getExerciseById(exerciseId, {
        lang: currentLang,
      })
        .then((response) => {
          if (response.success) {
            setExerciseDetail(response.data);
          }
        })
        .catch((err) => {
          console.error('Error loading exercise detail:', err);
          if (err instanceof ApiError) {
            setError(err.message);
          } else {
            setError('Không thể tải chi tiết bài tập');
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [currentLang, isOpen]);

  const loadExerciseDetail = async () => {
    const exerciseId = exerciseDetail?.id || exercise?.id;
    if (!exerciseId) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const response = await ExerciseService.getExerciseById(exerciseId, {
        lang: currentLang,
      });
      if (response.success) {
        setExerciseDetail(response.data);
      }
    } catch (err) {
      console.error('Error loading exercise detail:', err);
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Không thể tải chi tiết bài tập');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen || !exercise) return null;

  const displayExercise = exerciseDetail || exercise;

  return (
    <AnimatePresence>
      <motion.div
        className="exercise-detail-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="exercise-detail-content"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="exercise-detail-header">
            <div className="exercise-detail-title-section">
              <div className="exercise-detail-icon">
                <Dumbbell size={20} />
              </div>
              <div>
                <h2 className="exercise-detail-title">
                  {displayExercise.getName(currentLang)}
                </h2>
                <div className="exercise-detail-meta">
                  <span className="exercise-detail-category">
                    {displayExercise.getCategoryName(currentLang)}
                  </span>
                  <span className="exercise-detail-difficulty">
                    {displayExercise.getDifficultyText()}
                  </span>
                </div>
              </div>
            </div>
            <div className="exercise-detail-actions">
              {/* Language Toggle */}
              <div className="language-toggle">
                <button
                  type="button"
                  className={`lang-btn ${currentLang === 'vi' ? 'active' : ''}`}
                  onClick={() => setCurrentLang('vi')}
                  title="Tiếng Việt"
                >
                  VI
                </button>
                <button
                  type="button"
                  className={`lang-btn ${currentLang === 'en' ? 'active' : ''}`}
                  onClick={() => setCurrentLang('en')}
                  title="English"
                >
                  EN
                </button>
              </div>
              <button
                type="button"
                className="exercise-detail-close"
                onClick={onClose}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="exercise-detail-error-banner">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Language Indicator */}
          {!isLoading && !error && (
            <div className="language-indicator-detail">
              <Globe size={16} />
              <span>Đang xem nội dung: <strong>{currentLang === 'vi' ? 'Tiếng Việt' : 'English'}</strong></span>
            </div>
          )}

          {/* Content */}
          <div className="exercise-detail-body">
            {isLoading ? (
              <div className="exercise-detail-loading">
                <div className="loading-spinner" />
                <p>Đang tải chi tiết...</p>
              </div>
            ) : (
              <>
                {/* Description and Category/Difficulty */}
                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <BarChart3 size={16} />
                      Mô tả
                    </label>
                    <div className="detail-text-content">
                      {displayExercise.getDescription(currentLang) || 'Chưa có mô tả'}
                    </div>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Danh mục</label>
                    <div className="detail-badge-content">
                      <span className="detail-category-badge">
                        {displayExercise.getCategoryName(currentLang)}
                      </span>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Độ khó</label>
                    <div className="detail-badge-content">
                      <span className="detail-difficulty-badge">
                        {displayExercise.getDifficultyText()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Muscle Groups */}
                <div className="form-group">
                  <label>
                    <Target size={16} />
                    Nhóm cơ
                  </label>
                  <div className="muscle-groups-detail-compact">
                    {displayExercise.getMuscleGroupNames(currentLang).length > 0 ? (
                      <>
                        {displayExercise.muscleGroupsText && displayExercise.muscleGroupsText.length > 0 ? (
                          displayExercise.muscleGroupsText.map((mg, idx) => (
                            <span
                              key={idx}
                              className={`muscle-group-chip-detail ${mg.is_primary ? 'primary' : ''}`}
                            >
                              {mg.name}
                              {mg.is_primary && <span className="chip-primary-indicator">•</span>}
                            </span>
                          ))
                        ) : (
                          displayExercise.getMuscleGroupNames(currentLang).map((name, idx) => (
                            <span key={idx} className="muscle-group-chip-detail">
                              {name}
                            </span>
                          ))
                        )}
                      </>
                    ) : (
                      <span className="no-data">Chưa có thông tin nhóm cơ</span>
                    )}
                  </div>
                </div>

                {/* Media */}
                <div className="form-group">
                  <label>
                    <Video size={16} />
                    Video YouTube
                  </label>
                  {displayExercise.video ? (
                    isYouTubeUrl(displayExercise.video) ? (
                      <div className="youtube-video-container">
                        <iframe
                          src={getYouTubeEmbedUrl(displayExercise.video)}
                          title={displayExercise.getName(currentLang)}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="youtube-embed"
                        />
                        <a
                          href={displayExercise.video}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="youtube-link-external"
                        >
                          <ExternalLink size={14} />
                          <span>Mở trên YouTube</span>
                        </a>
                      </div>
                    ) : (
                      <a
                        href={displayExercise.video}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="detail-media-link"
                      >
                        <Play size={16} />
                        <span>Xem video</span>
                      </a>
                    )
                  ) : (
                    <span className="no-data">Chưa có video</span>
                  )}
                </div>

                {/* Images */}
                {displayExercise.images && Array.isArray(displayExercise.images) && displayExercise.images.length > 0 && (
                  <div className="form-group">
                    <label>
                      <ImageIcon size={16} />
                      Hình ảnh ({displayExercise.images.length})
                    </label>
                    <div className="detail-images-gallery">
                      {displayExercise.images
                        .sort((a, b) => (a.order || 0) - (b.order || 0))
                        .map((image, index) => (
                          <div key={index} className="detail-image-item">
                            <div className="detail-image-wrapper">
                              <img
                                src={image.url}
                                alt={`${displayExercise.getName(currentLang)} - ${index + 1}`}
                                className="detail-image"
                                loading="lazy"
                              />
                              <div className="detail-image-order">
                                {image.order || index + 1}
                              </div>
                            </div>
                            {image.caption && (
                              <div className="detail-image-caption">
                                {image.caption}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                )}
                {(!displayExercise.images || !Array.isArray(displayExercise.images) || displayExercise.images.length === 0) && displayExercise.image && (
                  <div className="form-group">
                    <label>
                      <ImageIcon size={16} />
                      Hình ảnh
                    </label>
                    <div className="detail-image-wrapper">
                      <img
                        src={displayExercise.image}
                        alt={displayExercise.getName(currentLang)}
                        className="detail-image"
                      />
                    </div>
                  </div>
                )}

                {/* Additional Info */}
                <div className="form-group">
                  <label>
                    <Users size={16} />
                    Thông tin bổ sung
                  </label>
                  <div className="exercise-info-grid-compact">
                    <div className="info-item-compact">
                      <span className="info-label-compact">ID:</span>
                      <span className="info-value-compact">{displayExercise.id}</span>
                    </div>
                    {displayExercise.createdAt && (
                      <div className="info-item-compact">
                        <span className="info-label-compact">Ngày tạo:</span>
                        <span className="info-value-compact">
                          {new Date(displayExercise.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ExerciseDetailDialog;

