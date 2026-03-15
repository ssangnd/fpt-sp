import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  User,
  Apple,
  Flame,
  TrendingUp,
  Loader2,
  Clock,
  FileText,
  Edit,
  Save,
  X,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import MealPlanService from '../services/api/MealPlanService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import './MealPlanDetail.css';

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

const MealPlanDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success: showSuccessToast, error: showErrorToast } = useToast();
  const [mealPlan, setMealPlan] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedItems, setEditedItems] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
  const [editingItemId, setEditingItemId] = useState(null);

  useEffect(() => {
    loadMealPlanDetail();
  }, [id]);

  const loadMealPlanDetail = async () => {
    setIsLoading(true);
    try {
      const response = await MealPlanService.getMealPlanById(id);
      if (response.success) {
        setMealPlan(response.data);
        setEditedItems([...response.data.items]);
      }
    } catch (err) {
      console.error('Error loading meal plan detail:', err);
      if (err instanceof ApiError) {
        showErrorToast(err.message || 'Không thể tải chi tiết thực đơn');
      } else {
        showErrorToast('Đã xảy ra lỗi khi tải chi tiết thực đơn');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditMode = () => {
    setIsEditMode(true);
    setEditedItems([...mealPlan.items]);
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditedItems([...mealPlan.items]);
    setFormData({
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
    setEditingItemId(null);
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

    if (editingItemId) {
      // Update existing item
      const updatedMealItem = {
        id: editingItemId,
        dayOfWeek: newItem.day_of_week,
        mealType: newItem.meal_type,
        name: newItem.name,
        time: newItem.time,
        calories: newItem.calories,
        protein: newItem.protein,
        carbs: newItem.carbs,
        fat: newItem.fat,
        sodium: newItem.sodium,
        serving: newItem.serving,
        note: newItem.note,
      };
      setEditedItems(prev =>
        prev.map(item => (item.id === editingItemId ? updatedMealItem : item))
      );
      showSuccessToast('Đã cập nhật món ăn');
    } else {
      // Add new item
      const newMealItem = {
        id: `temp_${Date.now()}`,
        dayOfWeek: newItem.day_of_week,
        mealType: newItem.meal_type,
        name: newItem.name,
        time: newItem.time,
        calories: newItem.calories,
        protein: newItem.protein,
        carbs: newItem.carbs,
        fat: newItem.fat,
        sodium: newItem.sodium,
        serving: newItem.serving,
        note: newItem.note,
      };
      setEditedItems(prev => [...prev, newMealItem]);
      showSuccessToast('Đã thêm món ăn vào danh sách');
    }

    // Reset form
    setFormData({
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
    setEditingItemId(null);
  };

  const handleEditItemClick = (item) => {
    setFormData({
      day_of_week: item.dayOfWeek || item.day_of_week || 'monday',
      meal_type: item.mealType || item.meal_type || 'breakfast',
      name: item.name || '',
      time: item.time || '',
      calories: item.calories || '',
      protein: item.protein || '',
      carbs: item.carbs || '',
      fat: item.fat || '',
      sodium: item.sodium || '',
      serving: item.serving || '',
      note: item.note || '',
    });
    setEditingItemId(item.id);
  };


  const handleDeleteItem = (itemId) => {
    if (window.confirm('Bạn có chắc muốn xóa món ăn này?')) {
      setEditedItems(prev => prev.filter(item => item.id !== itemId));
      showSuccessToast('Đã xóa món ăn');
    }
  };

  const handleSubmitChanges = async () => {
    if (editedItems.length === 0) {
      showErrorToast('Thực đơn phải có ít nhất một món ăn');
      return;
    }

    setIsSubmitting(true);
    try {
      // Transform items to API format
      const apiItems = editedItems.map(item => {
        const baseItem = {
          day_of_week: item.dayOfWeek || item.day_of_week,
          meal_type: item.mealType || item.meal_type,
          name: item.name,
          time: item.time || null,
          calories: item.calories || 0,
          protein: item.protein || 0,
          carbs: item.carbs || 0,
          fat: item.fat || 0,
          sodium: item.sodium || 0,
          serving: item.serving || null,
          note: item.note || null,
        };

        // If item has id and it's not a temp id, include it for update
        if (item.id && !item.id.toString().startsWith('temp_')) {
          baseItem.id = item.id;
        }

        return baseItem;
      });

      const response = await MealPlanService.updateMealItems(id, apiItems);

      if (response.success) {
        showSuccessToast('Cập nhật thực đơn thành công!');
        setIsEditMode(false);
        loadMealPlanDetail(); // Reload to get updated data
      }
    } catch (err) {
      console.error('Error updating meal items:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          showErrorToast(`${err.message}: ${detailMessages}`);
        } else {
          showErrorToast(err.message || 'Không thể cập nhật thực đơn');
        }
      } else {
        showErrorToast('Đã xảy ra lỗi khi cập nhật thực đơn');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const groupMealsByDay = (items) => {
    const grouped = {};
    items.forEach(item => {
      if (!grouped[item.dayOfWeek]) {
        grouped[item.dayOfWeek] = [];
      }
      grouped[item.dayOfWeek].push(item);
    });
    return grouped;
  };

  const getMealTypeOrder = (type) => {
    const order = { breakfast: 1, lunch: 2, snack: 3, dinner: 4 };
    return order[type] || 99;
  };

  const sortMealsByTime = (meals) => {
    return [...meals].sort((a, b) => {
      // First sort by meal type order
      const typeOrder = getMealTypeOrder(a.mealType) - getMealTypeOrder(b.mealType);
      if (typeOrder !== 0) return typeOrder;
      
      // Then sort by time if available
      if (a.time && b.time) {
        return a.time.localeCompare(b.time);
      }
      if (a.time) return -1;
      if (b.time) return 1;
      return 0;
    });
  };

  if (isLoading) {
    return (
      <div className="meal-plan-detail-page">
        <div className="loading-container-full">
          <Loader2 size={48} className="loading-spinner" />
          <p>Đang tải chi tiết thực đơn...</p>
        </div>
      </div>
    );
  }

  if (!mealPlan) {
    return (
      <div className="meal-plan-detail-page">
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

  const itemsToDisplay = isEditMode ? editedItems : mealPlan.items;
  const mealsByDay = groupMealsByDay(itemsToDisplay);

  // Helper functions for edit mode layout
  const groupItemsByDay = (items) => {
    const grouped = {};
    items.forEach(item => {
      const dayOfWeek = item.dayOfWeek || item.day_of_week;
      if (!grouped[dayOfWeek]) {
        grouped[dayOfWeek] = {};
      }
      const mealType = item.mealType || item.meal_type;
      if (!grouped[dayOfWeek][mealType]) {
        grouped[dayOfWeek][mealType] = [];
      }
      grouped[dayOfWeek][mealType].push(item);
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

  const groupedItems = isEditMode ? groupItemsByDay(editedItems) : {};
  const sortedDays = isEditMode ? Object.keys(groupedItems).sort((a, b) => {
    const order = DAYS_OF_WEEK.map(d => d.value);
    return order.indexOf(a) - order.indexOf(b);
  }) : [];

  return (
    <div className="meal-plan-detail-page">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="meal-plan-detail-header"
      >
        <motion.button
          className="back-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/dashboard/meal-plans')}
        >
          <ArrowLeft size={20} />
          Quay lại
        </motion.button>
        <div className="header-content">
          <h1 className="page-title">Thực đơn - {mealPlan.getClientName()}</h1>
          <p className="page-subtitle">{mealPlan.description || 'Chưa có mô tả'}</p>
        </div>
        {!isEditMode ? (
          <motion.button
            className="edit-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleEditMode}
          >
            <Edit size={18} />
            Chỉnh sửa
          </motion.button>
        ) : (
          <div className="edit-actions">
            <motion.button
              className="cancel-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCancelEdit}
              disabled={isSubmitting}
            >
              <X size={18} />
              Hủy
            </motion.button>
            <motion.button
              className="save-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSubmitChanges}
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
                  Lưu thay đổi
                </>
              )}
            </motion.button>
          </div>
        )}
      </motion.div>

      {/* Meal Plan Info Card */}
      {!isEditMode && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="meal-plan-info-card"
        >
        <div className="meal-plan-info-grid">
          <div className="info-item">
            <div className="info-icon week-icon">
              <Calendar size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Tuần</div>
              <div className="info-value">Tuần {mealPlan.week}</div>
            </div>
          </div>

          <div className="info-item">
            <div className="info-icon days-icon">
              <Apple size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Số ngày</div>
              <div className="info-value">{mealPlan.getDaysCount()} ngày</div>
            </div>
          </div>

          <div className="info-item">
            <div className="info-icon meals-icon">
              <FileText size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Số bữa ăn</div>
              <div className="info-value">{mealPlan.getTotalMealsCount()} bữa</div>
            </div>
          </div>

          <div className="info-item">
            <div className="info-icon calories-icon">
              <Flame size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Tổng calories</div>
              <div className="info-value">{mealPlan.getTotalCalories()} kcal</div>
            </div>
          </div>

          <div className="info-item">
            <div className="info-icon protein-icon">
              <TrendingUp size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Tổng protein</div>
              <div className="info-value">{mealPlan.getTotalProtein()}g</div>
            </div>
          </div>

          <div className="info-item">
            <div className="info-icon creator-icon">
              <User size={20} />
            </div>
            <div className="info-content">
              <div className="info-label">Người tạo</div>
              <div className="info-value">{mealPlan.getCreatorName()}</div>
            </div>
          </div>
        </div>
      </motion.div>
      )}

      {/* Edit Mode: Form + Items List Layout */}
      {isEditMode ? (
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
                {editingItemId ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới'}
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
                  <label htmlFor="name">Tên món ăn *</label>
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
                {editingItemId ? 'Cập nhật món ăn' : 'Thêm vào danh sách'}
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
                  <CheckCircle2 size={20} />
                  Danh sách món ăn ({editedItems.length})
                </h2>
                {editedItems.length > 0 && (
                  <button
                    className="clear-all-btn"
                    onClick={() => {
                      if (window.confirm('Bạn có chắc muốn xóa tất cả món ăn?')) {
                        setEditedItems([]);
                      }
                    }}
                  >
                    <Trash2 size={16} />
                    Xóa tất cả
                  </button>
                )}
              </div>

              {editedItems.length === 0 ? (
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
                                    className={`meal-item-card clickable ${editingItemId === item.id ? 'active' : ''}`}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ delay: index * 0.05 }}
                                    onClick={() => handleEditItemClick(item)}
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
                                          handleDeleteItem(item.id);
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
      ) : (
        /* View Mode: Table Layout */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="meals-container"
        >
          <div className="meals-header">
            <h2>Chi tiết bữa ăn theo ngày</h2>
          </div>

        {Object.keys(mealsByDay).sort().map((day, dayIndex) => {
          const meals = sortMealsByTime(mealsByDay[day]);

          return (
            <motion.div
              key={day}
              className="day-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * dayIndex }}
            >
              <h3 className="day-title">
                {meals[0]?.getDayOfWeekLabel() || day}
              </h3>
              <div className="meals-table-container">
                <table className="meals-table">
                  <thead>
                    <tr>
                      <th>Loại bữa</th>
                      <th>Thời gian</th>
                      <th>Tên món</th>
                      <th>Khẩu phần</th>
                      <th>Calories</th>
                      <th>Macros (P/C/F/Na)</th>
                      <th>Ghi chú</th>
                    </tr>
                  </thead>
                  <tbody>
                    {meals.map((meal, mealIndex) => (
                      <motion.tr
                        key={meal.id}
                        className="meal-row"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 * mealIndex }}
                      >
                        <td>
                          <span className="meal-type-badge">{meal.getMealTypeLabel()}</span>
                        </td>
                        <td>
                          {meal.time ? (
                            <div className="meal-time-cell">
                              <Clock size={14} />
                              {meal.time}
                            </div>
                          ) : (
                            <span className="no-time">-</span>
                          )}
                        </td>
                        <td className="meal-name-cell">
                          <strong>{meal.name}</strong>
                        </td>
                        <td>
                          {meal.serving ? (
                            <span className="serving-cell">🍽️ {meal.serving}</span>
                          ) : (
                            <span className="no-serving">-</span>
                          )}
                        </td>
                        <td>
                          <div className="calories-cell">
                            <Flame size={16} />
                            <span>{meal.calories} kcal</span>
                          </div>
                        </td>
                        <td>
                          <div className="macros-cell">
                            <span className="macro-item-inline protein">
                              P: {meal.protein}g
                            </span>
                            <span className="macro-item-inline carbs">
                              C: {meal.carbs}g
                            </span>
                            <span className="macro-item-inline fat">
                              F: {meal.fat}g
                            </span>
                            {meal.sodium > 0 && (
                              <span className="macro-item-inline sodium">
                                Na: {meal.sodium}mg
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="meal-note-cell">
                          {meal.note || '-'}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          );
        })}

        {Object.keys(mealsByDay).length === 0 && (
          <div className="empty-meals">
            <Apple size={48} />
            <p>Chưa có bữa ăn nào trong thực đơn này</p>
          </div>
        )}
      </motion.div>
      )}
    </div>
  );
};

export default MealPlanDetail;
