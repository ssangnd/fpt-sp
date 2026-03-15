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
  Clock,
  Apple,
  X,
  CheckCircle,
  Edit,
  FileText,
  User,
} from 'lucide-react';
import MealPlanService from '../services/api/MealPlanService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import './AddMealItems.css';

const DAYS_OF_WEEK = [
  { value: 'monday', label: 'Thứ 2' },
  { value: 'tuesday', label: 'Thứ 3' },
  { value: 'wednesday', label: 'Thứ 4' },
  { value: 'thursday', label: 'Thứ 5' },
  { value: 'friday', label: 'Thứ 6' },
  { value: 'saturday', label: 'Thứ 7' },
  { value: 'sunday', label: 'Chủ nhật' },
];

const MEAL_TYPES = [
  { value: 'breakfast', label: 'Bữa sáng', icon: '🌅' },
  { value: 'lunch', label: 'Bữa trưa', icon: '🍽️' },
  { value: 'dinner', label: 'Bữa tối', icon: '🌙' },
  { value: 'snack', label: 'Bữa phụ', icon: '🍎' },
  { value: 'pre_workout', label: 'Trước tập', icon: '💪' },
  { value: 'post_workout', label: 'Sau tập', icon: '🏋️' },
];

const AddMealItems = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success: showSuccessToast, error: showErrorToast } = useToast();
  
  const [mealPlan, setMealPlan] = useState(null);
  const [isLoadingPlan, setIsLoadingPlan] = useState(true);
  const [items, setItems] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  const [formData, setFormData] = useState({
    day_of_week: 'monday',
    meal_type: 'breakfast',
    name: '',
    time: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    sodium: '',
    serving: '',
    note: '',
  });

  useEffect(() => {
    loadMealPlan();
  }, [id]);

  const loadMealPlan = async () => {
    setIsLoadingPlan(true);
    try {
      const response = await MealPlanService.getMealPlanById(id);
      if (response.success) {
        setMealPlan(response.data);
      }
    } catch (err) {
      console.error('Error loading meal plan:', err);
      if (err instanceof ApiError) {
        showErrorToast(err.message || 'Không thể tải thông tin thực đơn');
      } else {
        showErrorToast('Đã xảy ra lỗi khi tải thông tin thực đơn');
      }
    } finally {
      setIsLoadingPlan(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddItem = () => {
    if (!formData.name.trim()) {
      showErrorToast('Vui lòng nhập tên món ăn');
      return;
    }

    const newItem = {
      id: Date.now(), // Temporary ID
      day_of_week: formData.day_of_week,
      meal_type: formData.meal_type,
      name: formData.name.trim(),
      time: formData.time || null,
      calories: formData.calories ? parseFloat(formData.calories) : 0,
      protein: formData.protein ? parseFloat(formData.protein) : 0,
      carbs: formData.carbs ? parseFloat(formData.carbs) : 0,
      fat: formData.fat ? parseFloat(formData.fat) : 0,
      sodium: formData.sodium ? parseFloat(formData.sodium) : 0,
      serving: formData.serving ? formData.serving.trim() : null,
      note: formData.note.trim() || null,
    };

    setItems(prev => [...prev, newItem]);
    
    // Reset form but keep day and meal type
    setFormData(prev => ({
      ...prev,
      name: '',
      time: '',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
      sodium: '',
      serving: '',
      note: '',
    }));

    showSuccessToast('Đã thêm món ăn vào danh sách');
  };

  const handleRemoveItem = (itemId) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
  };

  const handleEditItem = (item) => {
    setEditingItem({ ...item });
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setEditingItem(null);
  };

  const handleSaveEditedItem = () => {
    if (!editingItem.name?.trim()) {
      showErrorToast('Vui lòng nhập tên món ăn');
      return;
    }

    const updatedItem = {
      ...editingItem,
      calories: editingItem.calories || 0,
      protein: editingItem.protein || 0,
      carbs: editingItem.carbs || 0,
      fat: editingItem.fat || 0,
      sodium: editingItem.sodium || 0,
      time: editingItem.time || null,
      serving: editingItem.serving || null,
      note: editingItem.note || null,
    };

    setItems(prev =>
      prev.map(item => (item.id === editingItem.id ? updatedItem : item))
    );

    handleCloseEditModal();
    showSuccessToast('Đã cập nhật món ăn');
  };

  const handleSubmit = async () => {
    if (items.length === 0) {
      showErrorToast('Vui lòng thêm ít nhất một món ăn');
      return;
    }

    setIsSubmitting(true);
    try {
      // Transform items to API format
      const apiItems = items.map(item => ({
        day_of_week: item.day_of_week,
        meal_type: item.meal_type,
        name: item.name,
        time: item.time || null,
        calories: item.calories || 0,
        protein: item.protein || 0,
        carbs: item.carbs || 0,
        fat: item.fat || 0,
        sodium: item.sodium || 0,
        serving: item.serving || null,
        note: item.note || null,
      }));

      const response = await MealPlanService.addMealItems(id, apiItems);

      if (response.success) {
        showSuccessToast('Thêm món ăn thành công!');
        navigate(`/dashboard/meal-plans/${id}`);
      }
    } catch (err) {
      console.error('Error adding meal items:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          showErrorToast(`${err.message}: ${detailMessages}`);
        } else {
          showErrorToast(err.message || 'Không thể thêm món ăn');
        }
      } else {
        showErrorToast('Đã xảy ra lỗi khi thêm món ăn');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const groupItemsByDay = (items) => {
    const grouped = {};
    items.forEach(item => {
      if (!grouped[item.day_of_week]) {
        grouped[item.day_of_week] = {};
      }
      if (!grouped[item.day_of_week][item.meal_type]) {
        grouped[item.day_of_week][item.meal_type] = [];
      }
      grouped[item.day_of_week][item.meal_type].push(item);
    });
    return grouped;
  };

  const getDayLabel = (dayValue) => {
    return DAYS_OF_WEEK.find(d => d.value === dayValue)?.label || dayValue;
  };

  const getMealTypeLabel = (mealType) => {
    return MEAL_TYPES.find(m => m.value === mealType)?.label || mealType;
  };

  const getMealTypeIcon = (mealType) => {
    return MEAL_TYPES.find(m => m.value === mealType)?.icon || '🍽️';
  };

  const groupedItems = groupItemsByDay(items);
  const sortedDays = Object.keys(groupedItems).sort((a, b) => {
    const order = DAYS_OF_WEEK.map(d => d.value);
    return order.indexOf(a) - order.indexOf(b);
  });

  if (isLoadingPlan) {
    return (
      <div className="add-meal-items-page">
        <div className="loading-container-full">
          <Loader2 size={48} className="loading-spinner" />
          <p>Đang tải thông tin thực đơn...</p>
        </div>
      </div>
    );
  }

  if (!mealPlan) {
    return (
      <div className="add-meal-items-page">
        <div className="error-container">
          <p>Không tìm thấy thực đơn</p>
          <motion.button
            className="back-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard/meal-plans')}
          >
            <ArrowLeft size={20} />
            Quay lại
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="add-meal-items-page">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="add-meal-items-header"
      >
        <motion.button
          className="back-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(`/dashboard/meal-plans/${id}`)}
        >
          <ArrowLeft size={20} />
          Quay lại
        </motion.button>
        <div className="header-content">
          <h1 className="page-title">Thêm món ăn</h1>
          <p className="page-subtitle">
            Thực đơn: {mealPlan.getClientName()} - Tuần {mealPlan.week}
          </p>
        </div>
        {items.length > 0 && (
          <motion.button
            className="submit-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="spinner" />
                Đang lưu...
              </>
            ) : (
              <>
                <Save size={18} />
                Lưu {items.length} món ăn
              </>
            )}
          </motion.button>
        )}
      </motion.div>

      <div className="add-meal-items-content">
        {/* Form Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="form-section"
        >
          <div className="form-card">
            <h2 className="form-title">
              <Plus size={20} />
              Thêm món ăn mới
            </h2>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="day_of_week">
                  <Calendar size={18} />
                  Ngày trong tuần *
                </label>
                <select
                  id="day_of_week"
                  value={formData.day_of_week}
                  onChange={(e) => handleInputChange('day_of_week', e.target.value)}
                  className="form-input"
                >
                  {DAYS_OF_WEEK.map(day => (
                    <option key={day.value} value={day.value}>
                      {day.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="meal_type">
                  <Apple size={18} />
                  Loại bữa ăn *
                </label>
                <select
                  id="meal_type"
                  value={formData.meal_type}
                  onChange={(e) => handleInputChange('meal_type', e.target.value)}
                  className="form-input"
                >
                  {MEAL_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="name">
                  Tên món ăn *
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="form-input"
                  placeholder="Ví dụ: Yến mạch + trứng"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddItem();
                    }
                  }}
                />
              </div>

              <div className="form-group">
                <label htmlFor="time">
                  <Clock size={18} />
                  Thời gian
                </label>
                <input
                  type="time"
                  id="time"
                  value={formData.time}
                  onChange={(e) => handleInputChange('time', e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="calories">Calories (kcal)</label>
                <input
                  type="number"
                  id="calories"
                  value={formData.calories}
                  onChange={(e) => handleInputChange('calories', e.target.value)}
                  className="form-input"
                  min="0"
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label htmlFor="protein">Protein (g)</label>
                <input
                  type="number"
                  id="protein"
                  value={formData.protein}
                  onChange={(e) => handleInputChange('protein', e.target.value)}
                  className="form-input"
                  min="0"
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label htmlFor="carbs">Carbs (g)</label>
                <input
                  type="number"
                  id="carbs"
                  value={formData.carbs}
                  onChange={(e) => handleInputChange('carbs', e.target.value)}
                  className="form-input"
                  min="0"
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label htmlFor="fat">Fat (g)</label>
                <input
                  type="number"
                  id="fat"
                  value={formData.fat}
                  onChange={(e) => handleInputChange('fat', e.target.value)}
                  className="form-input"
                  min="0"
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label htmlFor="sodium">Sodium (mg)</label>
                <input
                  type="number"
                  id="sodium"
                  value={formData.sodium}
                  onChange={(e) => handleInputChange('sodium', e.target.value)}
                  className="form-input"
                  min="0"
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label htmlFor="serving">Khẩu phần</label>
                <input
                  type="text"
                  id="serving"
                  value={formData.serving}
                  onChange={(e) => handleInputChange('serving', e.target.value)}
                  className="form-input"
                  placeholder="Ví dụ: 1 chén, 200g, 2 quả trứng"
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="note">Ghi chú</label>
                <textarea
                  id="note"
                  value={formData.note}
                  onChange={(e) => handleInputChange('note', e.target.value)}
                  className="form-input"
                  rows="2"
                  placeholder="Ghi chú về món ăn..."
                />
              </div>
            </div>

            <button
              type="button"
              className="add-item-btn"
              onClick={handleAddItem}
            >
              <Plus size={18} />
              Thêm vào danh sách
            </button>
          </div>
        </motion.div>

        {/* Items List Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="items-section"
        >
          <div className="items-card">
            <div className="items-header">
              <h2 className="items-title">
                <CheckCircle size={20} />
                Danh sách món ăn ({items.length})
              </h2>
              {items.length > 0 && (
                <button
                  className="clear-all-btn"
                  onClick={() => {
                    if (window.confirm('Bạn có chắc muốn xóa tất cả món ăn?')) {
                      setItems([]);
                    }
                  }}
                >
                  <Trash2 size={16} />
                  Xóa tất cả
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="empty-items">
                <Apple size={48} />
                <p>Chưa có món ăn nào</p>
                <span>Thêm món ăn từ form bên trái</span>
              </div>
            ) : (
              <div className="items-list">
                <AnimatePresence>
                  {sortedDays.map(day => {
                    const dayItems = groupedItems[day];
                    const sortedMealTypes = Object.keys(dayItems).sort((a, b) => {
                      const order = MEAL_TYPES.map(m => m.value);
                      return order.indexOf(a) - order.indexOf(b);
                    });

                    return (
                      <motion.div
                        key={day}
                        className="day-group"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                      >
                        <h3 className="day-group-title">
                          <Calendar size={18} />
                          {getDayLabel(day)}
                        </h3>

                        {sortedMealTypes.map(mealType => (
                          <div key={mealType} className="meal-type-group">
                            <h4 className="meal-type-title">
                              <span className="meal-type-icon">
                                {getMealTypeIcon(mealType)}
                              </span>
                              {getMealTypeLabel(mealType)}
                              <span className="meal-count">
                                ({dayItems[mealType].length})
                              </span>
                            </h4>

                            <div className="meal-items">
                              {dayItems[mealType].map((item, index) => (
                                <motion.div
                                  key={item.id}
                                  className="meal-item-card clickable"
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.9 }}
                                  transition={{ delay: index * 0.05 }}
                                  onClick={() => handleEditItem(item)}
                                >
                                  <div className="meal-item-header">
                                    <div className="meal-item-name">
                                      <strong>{item.name}</strong>
                                      <div className="meal-item-meta">
                                        {item.time && (
                                          <span className="meal-item-time">
                                            <Clock size={12} />
                                            {item.time}
                                          </span>
                                        )}
                                        {item.serving && (
                                          <span className="meal-item-serving">
                                            🍽️ {item.serving}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <button
                                      className="remove-item-btn"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveItem(item.id);
                                      }}
                                    >
                                      <X size={16} />
                                    </button>
                                  </div>

                                  <div className="meal-item-macros">
                                    {item.calories > 0 && (
                                      <span className="macro-badge calories">
                                        🔥 {item.calories} kcal
                                      </span>
                                    )}
                                    {item.protein > 0 && (
                                      <span className="macro-badge protein">
                                        P: {item.protein}g
                                      </span>
                                    )}
                                    {item.carbs > 0 && (
                                      <span className="macro-badge carbs">
                                        C: {item.carbs}g
                                      </span>
                                    )}
                                    {item.fat > 0 && (
                                      <span className="macro-badge fat">
                                        F: {item.fat}g
                                      </span>
                                    )}
                                    {item.sodium > 0 && (
                                      <span className="macro-badge sodium">
                                        Na: {item.sodium}mg
                                      </span>
                                    )}
                                  </div>

                                  {item.note && (
                                    <div className="meal-item-note">
                                      <small>{item.note}</small>
                                    </div>
                                  )}
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Edit Item Modal */}
      <AnimatePresence>
        {showEditModal && editingItem && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseEditModal}
          >
            <motion.div
              className="modal-content meal-item-edit-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>Chỉnh sửa món ăn</h2>
                <button
                  className="modal-close-btn"
                  onClick={handleCloseEditModal}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="edit-day_of_week">
                      <Calendar size={18} />
                      Ngày trong tuần *
                    </label>
                    <select
                      id="edit-day_of_week"
                      value={editingItem.day_of_week || 'monday'}
                      onChange={(e) => setEditingItem({ ...editingItem, day_of_week: e.target.value })}
                      className="form-input"
                    >
                      {DAYS_OF_WEEK.map(day => (
                        <option key={day.value} value={day.value}>
                          {day.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="edit-meal_type">
                      <Apple size={18} />
                      Loại bữa ăn *
                    </label>
                    <select
                      id="edit-meal_type"
                      value={editingItem.meal_type || 'breakfast'}
                      onChange={(e) => setEditingItem({ ...editingItem, meal_type: e.target.value })}
                      className="form-input"
                    >
                      {MEAL_TYPES.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.icon} {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="edit-name">Tên món ăn *</label>
                    <input
                      type="text"
                      id="edit-name"
                      value={editingItem.name || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                      className="form-input"
                      placeholder="Ví dụ: Yến mạch + trứng"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="edit-time">
                      <Clock size={18} />
                      Thời gian
                    </label>
                    <input
                      type="time"
                      id="edit-time"
                      value={editingItem.time || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, time: e.target.value })}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="edit-serving">Khẩu phần</label>
                    <input
                      type="text"
                      id="edit-serving"
                      value={editingItem.serving || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, serving: e.target.value })}
                      className="form-input"
                      placeholder="Ví dụ: 1 chén, 200g"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="edit-calories">Calories (kcal)</label>
                    <input
                      type="number"
                      id="edit-calories"
                      value={editingItem.calories || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, calories: parseFloat(e.target.value) || 0 })}
                      className="form-input"
                      min="0"
                      step="0.1"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="edit-protein">Protein (g)</label>
                    <input
                      type="number"
                      id="edit-protein"
                      value={editingItem.protein || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, protein: parseFloat(e.target.value) || 0 })}
                      className="form-input"
                      min="0"
                      step="0.1"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="edit-carbs">Carbs (g)</label>
                    <input
                      type="number"
                      id="edit-carbs"
                      value={editingItem.carbs || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, carbs: parseFloat(e.target.value) || 0 })}
                      className="form-input"
                      min="0"
                      step="0.1"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="edit-fat">Fat (g)</label>
                    <input
                      type="number"
                      id="edit-fat"
                      value={editingItem.fat || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, fat: parseFloat(e.target.value) || 0 })}
                      className="form-input"
                      min="0"
                      step="0.1"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="edit-sodium">Sodium (mg)</label>
                    <input
                      type="number"
                      id="edit-sodium"
                      value={editingItem.sodium || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, sodium: parseFloat(e.target.value) || 0 })}
                      className="form-input"
                      min="0"
                      step="0.1"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="edit-note">Ghi chú</label>
                    <textarea
                      id="edit-note"
                      value={editingItem.note || ''}
                      onChange={(e) => setEditingItem({ ...editingItem, note: e.target.value })}
                      className="form-input"
                      rows="3"
                      placeholder="Ghi chú về món ăn..."
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleCloseEditModal}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleSaveEditedItem}
                >
                  <Save size={18} />
                  Lưu thay đổi
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AddMealItems;
