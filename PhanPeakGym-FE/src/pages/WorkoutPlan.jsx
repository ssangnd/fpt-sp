import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, ChevronLeft, ChevronRight, CalendarDays, User, List, Loader2, Dumbbell, Clock, Eye, Search, Filter, X, FileText, Sparkles, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import WorkoutDialog from '../components/Workout/WorkoutDialog';
import TrainingProgramService from '../services/api/TrainingProgramService';
import ClientService from '../services/api/ClientService';
import MailService from '../services/api/MailService';
import AuthService from '../services/api/AuthService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import { getCurrentLanguage } from '../utils/language';
import './WorkoutPlan.css';

const WorkoutPlan = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('list'); // 'list', 'calendar', or 'week'
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' or 'week'
  const toast = useToast();
  const [trainingPrograms, setTrainingPrograms] = useState([]);
  const [isLoadingPrograms, setIsLoadingPrograms] = useState(true);
  const [currentLang] = useState(getCurrentLanguage());
  const [filters, setFilters] = useState({
    user_name: '',
    week: '',
    sortBy: 'created_at',
    sortOrder: 'DESC',
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createMode, setCreateMode] = useState(null); // 'new' or 'template'
  const [clients, setClients] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    client_id: '',
    week: 1,
    description: '',
    template_id: null,
  });
  const [showSendEmailModal, setShowSendEmailModal] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [emailData, setEmailData] = useState({
    client_email: '',
  });
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [workoutPlans, setWorkoutPlans] = useState([
    {
      id: 1,
      date: '2025-01-15',
      memberId: 1,
      memberName: 'Nguyễn Văn A',
      exercises: [
        {
          id: 1,
          exerciseId: 1,
          exerciseName: 'Squat',
          type: 'reps',
          reps: 12,
          sets: 3,
          restTime: 60,
        },
        {
          id: 2,
          exerciseId: 2,
          exerciseName: 'Push-up',
          type: 'reps',
          reps: 15,
          sets: 3,
          restTime: 45,
        },
      ],
    },
    {
      id: 2,
      date: '2025-01-16',
      memberId: 1,
      memberName: 'Nguyễn Văn A',
      exercises: [
        {
          id: 4,
          exerciseId: 4,
          exerciseName: 'Burpee',
          type: 'to-failure',
          sets: 3,
          restTime: 90,
        },
      ],
    },
    {
      id: 3,
      date: '2025-12-01',
      memberId: 2,
      memberName: 'Trần Thị B',
      exercises: [
        {
          id: 6,
          exerciseId: 1,
          exerciseName: 'Squat',
          type: 'reps',
          reps: 15,
          sets: 4,
          restTime: 60,
        },
        {
          id: 7,
          exerciseId: 2,
          exerciseName: 'Push-up',
          type: 'reps',
          reps: 20,
          sets: 3,
          restTime: 45,
        },
        {
          id: 8,
          exerciseId: 3,
          exerciseName: 'Plank',
          type: 'time',
          time: 90,
          sets: 3,
          restTime: 30,
        },
        {
          id: 9,
          exerciseId: 4,
          exerciseName: 'Burpee',
          type: 'to-failure',
          sets: 3,
          restTime: 120,
        },
        {
          id: 10,
          exerciseId: 5,
          exerciseName: 'Deadlift',
          type: 'reps',
          reps: 8,
          sets: 4,
          restTime: 90,
        },
        {
          id: 11,
          exerciseId: 6,
          exerciseName: 'Bench Press',
          type: 'reps',
          reps: 10,
          sets: 3,
          restTime: 90,
        },
      ],
    },
    {
      id: 4,
      date: '2025-12-01',
      memberId: 3,
      memberName: 'Lê Văn C',
      exercises: [
        {
          id: 12,
          exerciseId: 1,
          exerciseName: 'Squat',
          type: 'reps',
          reps: 10,
          sets: 3,
          restTime: 60,
        },
        {
          id: 13,
          exerciseId: 2,
          exerciseName: 'Push-up',
          type: 'reps',
          reps: 12,
          sets: 3,
          restTime: 45,
        },
      ],
    },
    {
      id: 5,
      date: '2025-12-01',
      memberId: 4,
      memberName: 'Phạm Thị D',
      exercises: [
        {
          id: 14,
          exerciseId: 3,
          exerciseName: 'Plank',
          type: 'time',
          time: 60,
          sets: 3,
          restTime: 30,
        },
        {
          id: 15,
          exerciseId: 4,
          exerciseName: 'Burpee',
          type: 'to-failure',
          sets: 2,
          restTime: 90,
        },
        {
          id: 16,
          exerciseId: 7,
          exerciseName: 'Yoga Flow',
          type: 'time',
          time: 300,
          sets: 1,
          restTime: 0,
        },
      ],
    },
    {
      id: 6,
      date: '2025-12-02',
      memberId: 2,
      memberName: 'Trần Thị B',
      exercises: [
        {
          id: 17,
          exerciseId: 1,
          exerciseName: 'Squat',
          type: 'reps',
          reps: 15,
          sets: 4,
          restTime: 60,
        },
      ],
    },
    {
      id: 7,
      date: '2025-12-03',
      memberId: 1,
      memberName: 'Nguyễn Văn A',
      exercises: [
        {
          id: 18,
          exerciseId: 2,
          exerciseName: 'Push-up',
          type: 'reps',
          reps: 15,
          sets: 3,
          restTime: 45,
        },
      ],
    },
    {
      id: 8,
      date: '2025-12-05',
      memberId: 2,
      memberName: 'Trần Thị B',
      exercises: [
        {
          id: 19,
          exerciseId: 5,
          exerciseName: 'Deadlift',
          type: 'reps',
          reps: 8,
          sets: 4,
          restTime: 90,
        },
      ],
    },
    {
      id: 9,
      date: '2025-12-05',
      memberId: 3,
      memberName: 'Lê Văn C',
      exercises: [
        {
          id: 20,
          exerciseId: 1,
          exerciseName: 'Squat',
          type: 'reps',
          reps: 12,
          sets: 3,
          restTime: 60,
        },
      ],
    },
  ]);

  const [currentDate, setCurrentDate] = useState(new Date('2025-12-01'));
  const [showDialog, setShowDialog] = useState(false);
  const [viewingPlan, setViewingPlan] = useState(null);
  const [editingPlan, setEditingPlan] = useState(null);

  useEffect(() => {
    if (activeTab === 'list') {
      loadTrainingPrograms();
    }
  }, [activeTab, filters]);

  const loadTrainingPrograms = async () => {
    setIsLoadingPrograms(true);
    try {
      const params = {};
      if (filters.user_name) {
        params.user_name = filters.user_name;
      }
      if (filters.week) {
        params.week = filters.week;
      }
      if (filters.sortBy) {
        params.sortBy = filters.sortBy;
      }
      if (filters.sortOrder) {
        params.sortOrder = filters.sortOrder;
      }

      const response = await TrainingProgramService.getPrograms({ params });
      if (response.success) {
        setTrainingPrograms(response.data || []);
      }
    } catch (err) {
      console.error('Error loading training programs:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải danh sách lịch tập');
      } else {
        toast.error('Đã xảy ra lỗi khi tải danh sách lịch tập');
      }
    } finally {
      setIsLoadingPrograms(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      user_name: '',
      week: '',
      sortBy: 'created_at',
      sortOrder: 'DESC',
    });
  };

  const handleOpenCreateModal = () => {
    setShowCreateModal(true);
    setCreateMode(null);
    setFormData({
      client_id: '',
      week: 1,
      description: '',
      template_id: null,
    });
    loadCreateOptions();
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setCreateMode(null);
    setFormData({
      client_id: '',
      week: 1,
      description: '',
      template_id: null,
    });
  };

  const loadCreateOptions = async () => {
    setIsLoadingOptions(true);
    try {
      const [clientsResponse, templatesResponse] = await Promise.all([
        ClientService.getClients(),
        TrainingProgramService.getTemplates({ activeOnly: true }),
      ]);

      if (clientsResponse.success) {
        setClients(clientsResponse.data || []);
      }
      if (templatesResponse.success) {
        setTemplates(templatesResponse.data || []);
      }
    } catch (err) {
      console.error('Error loading options:', err);
    } finally {
      setIsLoadingOptions(false);
    }
  };

  const handleCreateProgram = async () => {
    if (!formData.client_id) {
      toast.error('Vui lòng chọn khách hàng');
      return;
    }

    if (createMode === 'template' && !formData.template_id) {
      toast.error('Vui lòng chọn mẫu bài tập');
      return;
    }

    setIsSubmitting(true);
    try {
      const currentUser = AuthService.getCurrentUser();
      if (!currentUser || !currentUser.id) {
        toast.error('Không thể lấy thông tin người dùng');
        setIsSubmitting(false);
        return;
      }

      const submitData = {
        client_id: parseInt(formData.client_id),
        created_by: currentUser.id,
        week: parseInt(formData.week) || 1,
        description: formData.description.trim() || '',
      };

      let response;
      if (createMode === 'template') {
        // Clone template to create program with all sections
        response = await TrainingProgramService.cloneTemplateToProgram(
          parseInt(formData.template_id),
          submitData
        );
      } else {
        // Create new program from scratch
        response = await TrainingProgramService.createProgram(submitData);
      }

      if (response.success) {
        toast.success('Tạo lịch tập thành công!');
        handleCloseCreateModal();
        
        if (createMode === 'template') {
          // Template clone already has sections, reload list and stay on list page
          if (activeTab === 'list') {
            loadTrainingPrograms();
          } else {
            navigate('/dashboard/workout-plan');
            setTimeout(() => {
              setActiveTab('list');
              loadTrainingPrograms();
            }, 100);
          }
        } else {
          // New program needs sections, navigate to create sections page
          navigate(`/dashboard/workout-plan/${response.data.id}/create-sections`);
        }
      }
    } catch (err) {
      console.error('Error creating program:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tạo lịch tập');
      } else {
        toast.error('Đã xảy ra lỗi khi tạo lịch tập');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const daysFull = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const months = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
                  'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getWorkoutsForDate = (date) => {
    const dateStr = formatDate(date);
    return workoutPlans.filter(plan => plan.date === dateStr);
  };

  // Lấy tuần hiện tại (từ thứ 2 đến chủ nhật)
  const getWeekDates = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d.setDate(diff));
    const week = [];
    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(monday);
      dayDate.setDate(monday.getDate() + i);
      week.push(dayDate);
    }
    return week;
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    return days;
  };

  const isToday = (date) => {
    if (!date) return false;
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const navigateWeek = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction * 7));
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const handleViewWorkout = (plan) => {
    setViewingPlan(plan);
    setShowDialog(true);
  };

  const handleOpenDialog = (plan = null, date = null) => {
    setEditingPlan(plan);
    setViewingPlan(null);
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setEditingPlan(null);
    setViewingPlan(null);
  };

  const handleSavePlan = (planData) => {
    if (editingPlan) {
      setWorkoutPlans(workoutPlans.map(plan =>
        plan.id === editingPlan.id ? { ...planData, id: editingPlan.id } : plan
      ));
    } else {
      const newPlan = {
        ...planData,
        id: workoutPlans.length > 0 ? Math.max(...workoutPlans.map(p => p.id)) + 1 : 1,
      };
      setWorkoutPlans([...workoutPlans, newPlan]);
    }
    handleCloseDialog();
  };

  const handleDeletePlan = (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa lịch tập này?')) {
      setWorkoutPlans(workoutPlans.filter(plan => plan.id !== id));
    }
  };

  const calendarDays = getDaysInMonth(currentDate);
  const weekDates = getWeekDates(currentDate);
  const monthName = months[currentDate.getMonth()];
  const year = currentDate.getFullYear();

  return (
    <div className="workout-plan-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div>
          <h1 className="page-title">Lịch tập cho khách hàng</h1>
          <p className="page-subtitle">Quản lý và tạo lịch tập theo ngày cho từng khách hàng</p>
        </div>
        <div className="page-header-actions">
          {activeTab !== 'list' && (
            <div className="view-mode-toggle">
              <motion.button
                className={`view-mode-btn ${viewMode === 'calendar' ? 'active' : ''}`}
                onClick={() => setViewMode('calendar')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Calendar size={18} />
                Tháng
              </motion.button>
              <motion.button
                className={`view-mode-btn ${viewMode === 'week' ? 'active' : ''}`}
                onClick={() => setViewMode('week')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <CalendarDays size={18} />
                Tuần
              </motion.button>
            </div>
          )}
          {/* Temporarily hidden - Thêm lịch tập button */}
          {/* <motion.button
            className="btn-secondary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleOpenDialog()}
          >
            <Plus size={20} />
            Thêm lịch tập
          </motion.button> */}
          <motion.button
            className="btn-primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleOpenCreateModal}
          >
            <Sparkles size={20} />
            Tạo lịch tập mới
          </motion.button>
        </div>
      </motion.div>

      {/* Tabs - Temporarily hidden */}
      {/* <div className="workout-plan-tabs">
        <motion.button
          className={`workout-tab ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <List size={18} />
          Danh sách
        </motion.button>
        <motion.button
          className={`workout-tab ${activeTab === 'calendar' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('calendar');
            setViewMode('calendar');
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Calendar size={18} />
          Tháng
        </motion.button>
        <motion.button
          className={`workout-tab ${activeTab === 'week' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('week');
            setViewMode('week');
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <CalendarDays size={18} />
          Tuần
        </motion.button>
      </div> */}

      {/* List Tab */}
      {activeTab === 'list' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="training-programs-list-container"
        >
          {/* Filter Section */}
          <div className="training-programs-filters">
            <div className="filters-row">
              <div className="filter-item">
                <div className="filter-input-wrapper">
                  <Search size={16} className="filter-input-icon" />
                  <input
                    type="text"
                    placeholder="Tìm theo tên khách hàng..."
                    value={filters.user_name}
                    onChange={(e) => handleFilterChange('user_name', e.target.value)}
                    className="filter-input"
                  />
                </div>
              </div>
              {/* Temporarily hidden - Week filter */}
              {/* <div className="filter-item">
                <input
                  type="number"
                  placeholder="Tuần"
                  value={filters.week}
                  onChange={(e) => handleFilterChange('week', e.target.value)}
                  className="filter-input"
                  min="1"
                />
              </div> */}
              <div className="filter-item">
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="filter-select"
                >
                  <option value="created_at">Ngày tạo</option>
                  <option value="week">Tuần</option>
                </select>
              </div>
              <div className="filter-item">
                <select
                  value={filters.sortOrder}
                  onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                  className="filter-select"
                >
                  <option value="ASC">Tăng dần</option>
                  <option value="DESC">Giảm dần</option>
                </select>
              </div>
              <motion.button
                className="btn-reset-filters"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleResetFilters}
                title="Đặt lại bộ lọc"
              >
                <X size={16} />
              </motion.button>
            </div>
          </div>

          {isLoadingPrograms ? (
            <div className="loading-container-full">
              <Loader2 size={48} className="loading-spinner" />
              <p>Đang tải danh sách lịch tập...</p>
            </div>
          ) : trainingPrograms.length === 0 ? (
            <div className="empty-state">
              <Dumbbell size={64} />
              <h3>Chưa có lịch tập nào</h3>
              <p>Bắt đầu tạo lịch tập cho khách hàng của bạn</p>
            </div>
          ) : (
            <div className="training-programs-table-container">
              <table className="training-programs-table">
                <thead>
                  <tr>
                    <th>Khách hàng</th>
                    <th>Tuần</th>
                    <th>Mô tả</th>
                    <th>Số ngày tập</th>
                    <th>Số bài tập</th>
                    <th>Người tạo</th>
                    <th>Ngày tạo</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {trainingPrograms.map((program, index) => (
                    <motion.tr
                      key={program.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="training-program-row"
                    >
                      <td>
                        <div className="program-client-cell">
                          <User size={18} className="client-icon" />
                          <span className="client-name">{program.getClientName()}</span>
                        </div>
                      </td>
                      <td>
                        <span className="week-badge">Tuần {program.week}</span>
                      </td>
                      <td>
                        <span className="program-description-text">
                          {program.description || '-'}
                        </span>
                      </td>
                      <td>
                        <div className="program-stat-cell">
                          <Calendar size={16} />
                          <span>{program.getSectionCount()}</span>
                        </div>
                      </td>
                      <td>
                        <div className="program-stat-cell">
                          <Dumbbell size={16} />
                          <span>{program.getTotalExerciseCount()}</span>
                        </div>
                      </td>
                      <td>
                        <span className="creator-name">{program.getCreatorName()}</span>
                      </td>
                      <td>
                        <div className="program-stat-cell">
                          <Clock size={16} />
                          <span>{program.getFormattedCreatedDate()}</span>
                        </div>
                      </td>
                      <td>
                        <div className="program-actions-cell">
                          <motion.button
                            className="btn-view-program-table"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              navigate(`/dashboard/workout-plan/${program.id}`);
                            }}
                            title="Xem chi tiết"
                          >
                            <Eye size={18} />
                          </motion.button>
                          <motion.button
                            className="btn-send-email-table"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              const clientEmail = program.client?.email || '';
                              setEmailData({ client_email: clientEmail });
                              setSelectedProgram(program);
                              setShowSendEmailModal(true);
                            }}
                            title="Gửi lịch tập qua email"
                          >
                            <Mail size={18} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      )}

      {/* Calendar View */}
      {activeTab === 'calendar' && viewMode === 'calendar' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="workout-calendar-container"
        >
          <div className="workout-calendar-header">
            <motion.button
              className="calendar-nav-btn"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigateMonth(-1)}
            >
              <ChevronLeft size={20} />
            </motion.button>
            
            <div className="calendar-month-year">
              <Calendar size={24} />
              <h2>{monthName} {year}</h2>
            </div>
            
            <motion.button
              className="calendar-nav-btn"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigateMonth(1)}
            >
              <ChevronRight size={20} />
            </motion.button>
            
            <motion.button
              className="btn-secondary today-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={goToToday}
            >
              Hôm nay
            </motion.button>
          </div>

          <div className="workout-calendar-grid">
            {days.map((day, index) => (
              <div key={index} className="calendar-day-header">
                {day}
              </div>
            ))}

            {calendarDays.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="workout-calendar-day empty"></div>;
              }

              const dayWorkouts = getWorkoutsForDate(date);
              const isCurrentDay = isToday(date);

              return (
                <motion.div
                  key={date.getTime()}
                  className={`workout-calendar-day ${isCurrentDay ? 'today' : ''} ${dayWorkouts.length > 0 ? 'has-workouts' : ''}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.01 }}
                  onClick={() => {
                    if (dayWorkouts.length > 0 && dayWorkouts.length === 1) {
                      handleViewWorkout(dayWorkouts[0]);
                    }
                  }}
                >
                  <div className="workout-day-number">{date.getDate()}</div>
                  {dayWorkouts.length > 0 && (
                    <div className="workout-chips-container">
                      {dayWorkouts.slice(0, 3).map((workout) => (
                        <motion.div
                          key={workout.id}
                          className="workout-member-chip"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewWorkout(workout);
                          }}
                        >
                          <User size={12} />
                          <span>{workout.memberName}</span>
                        </motion.div>
                      ))}
                      {dayWorkouts.length > 3 && (
                        <div className="workout-more-chip">
                          +{dayWorkouts.length - 3}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Week View */}
      {activeTab === 'week' && viewMode === 'week' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="workout-week-container"
        >
          <div className="workout-week-header">
            <motion.button
              className="week-nav-btn"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigateWeek(-1)}
            >
              <ChevronLeft size={20} />
              Tuần trước
            </motion.button>
            
            <div className="week-range">
              <Calendar size={24} />
              <h2>
                {weekDates[0].getDate()} - {weekDates[6].getDate()} {months[weekDates[0].getMonth()]} {weekDates[0].getFullYear()}
              </h2>
            </div>
            
            <motion.button
              className="week-nav-btn"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => navigateWeek(1)}
            >
              Tuần sau
              <ChevronRight size={20} />
            </motion.button>
            
            <motion.button
              className="btn-secondary today-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={goToToday}
            >
              Hôm nay
            </motion.button>
          </div>

          <div className="workout-week-grid">
            {weekDates.map((date, index) => {
              const dayWorkouts = getWorkoutsForDate(date);
              const isCurrentDay = isToday(date);
              const dayIndex = date.getDay();

              return (
                <motion.div
                  key={date.getTime()}
                  className={`workout-week-day ${isCurrentDay ? 'today' : ''}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="workout-week-day-header">
                    <div className="workout-week-day-name">{daysFull[dayIndex]}</div>
                    <div className="workout-week-day-number">{date.getDate()}</div>
                    {isCurrentDay && <div className="today-badge">Hôm nay</div>}
                  </div>
                  <div className="workout-week-chips">
                    {dayWorkouts.length > 0 ? (
                      dayWorkouts.map((workout) => (
                        <motion.div
                          key={workout.id}
                          className="workout-member-chip week-chip"
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleViewWorkout(workout)}
                        >
                          <User size={14} />
                          <span>{workout.memberName}</span>
                          <span className="chip-exercises-count">{workout.exercises.length} bài</span>
                        </motion.div>
                      ))
                    ) : (
                      <div className="no-workouts-week">
                        <Calendar size={24} />
                        <p>Chưa có lịch tập</p>
                        <motion.button
                          className="btn-primary small"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleOpenDialog(null, formatDate(date))}
                        >
                          <Plus size={16} />
                          Thêm
                        </motion.button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Create Program Modal */}
      {showCreateModal && (
        <AnimatePresence>
          <motion.div
            className="create-program-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseCreateModal}
          >
            <motion.div
              className="create-program-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="create-program-modal-header">
                <h2>Tạo lịch tập mới</h2>
                <button className="modal-close-btn" onClick={handleCloseCreateModal}>
                  <X size={20} />
                </button>
              </div>

              <div className="create-program-modal-body">
                {!createMode ? (
                  <div className="create-mode-selection">
                    <p className="mode-selection-title">Chọn cách tạo lịch tập:</p>
                    <div className="mode-options">
                      <motion.button
                        className="mode-option"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setCreateMode('new')}
                      >
                        <FileText size={32} />
                        <h3>Tạo mới</h3>
                        <p>Tạo lịch tập từ đầu</p>
                      </motion.button>
                      <motion.button
                        className="mode-option"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setCreateMode('template')}
                      >
                        <Sparkles size={32} />
                        <h3>Chọn mẫu có sẵn</h3>
                        <p>Sử dụng mẫu bài tập đã tạo</p>
                      </motion.button>
                    </div>
                  </div>
                ) : (
                  <div className="create-program-form">
                    <div className="form-group">
                      <label>Khách hàng *</label>
                      {isLoadingOptions ? (
                        <div className="loading-options">
                          <Loader2 size={20} className="spinner" />
                          <span>Đang tải...</span>
                        </div>
                      ) : (
                        <select
                          value={formData.client_id}
                          onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                          className="form-select"
                        >
                          <option value="">Chọn khách hàng</option>
                          {clients.map(client => (
                            <option key={client.id} value={client.id}>
                              {client.fullName}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {createMode === 'template' && (
                      <div className="form-group">
                        <label>Mẫu bài tập *</label>
                        {isLoadingOptions ? (
                          <div className="loading-options">
                            <Loader2 size={20} className="spinner" />
                            <span>Đang tải...</span>
                          </div>
                        ) : (
                          <select
                            value={formData.template_id || ''}
                            onChange={(e) => setFormData({ ...formData, template_id: e.target.value })}
                            className="form-select"
                          >
                            <option value="">Chọn mẫu bài tập</option>
                            {templates.map(template => (
                              <option key={template.id} value={template.id}>
                                {template.name} - Tuần {template.week}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    )}

                    <div className="form-group">
                      <label>Tuần *</label>
                      <input
                        type="number"
                        value={formData.week}
                        onChange={(e) => setFormData({ ...formData, week: parseInt(e.target.value) || 1 })}
                        className="form-input"
                        min="1"
                      />
                    </div>

                    <div className="form-group">
                      <label>Mô tả</label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="form-textarea"
                        rows="3"
                        placeholder="Nhập mô tả cho lịch tập..."
                      />
                    </div>
                  </div>
                )}
              </div>

              {createMode && (
                <div className="create-program-modal-footer">
                  <button
                    className="btn-cancel"
                    onClick={() => setCreateMode(null)}
                    disabled={isSubmitting}
                  >
                    Quay lại
                  </button>
                  <button
                    className="btn-submit"
                    onClick={handleCreateProgram}
                    disabled={isSubmitting || !formData.client_id}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="spinner" />
                        Đang tạo...
                      </>
                    ) : (
                      <>
                        <Plus size={18} />
                        Tạo lịch tập
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}

      <AnimatePresence>
        {showDialog && viewingPlan && !editingPlan && (
          <WorkoutDialog
            date={viewingPlan.date}
            workout={viewingPlan}
            isViewMode={true}
            onClose={handleCloseDialog}
            onSave={handleSavePlan}
            onEdit={(plan) => {
              handleCloseDialog();
              setTimeout(() => handleOpenDialog(plan), 100);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDialog && editingPlan !== null && (
          <WorkoutDialog
            date={editingPlan?.date || formatDate(currentDate)}
            workout={editingPlan}
            isViewMode={false}
            onClose={handleCloseDialog}
            onSave={handleSavePlan}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDialog && !viewingPlan && editingPlan === null && (
          <WorkoutDialog
            date={formatDate(currentDate)}
            workout={null}
            isViewMode={false}
            onClose={handleCloseDialog}
            onSave={handleSavePlan}
          />
        )}
      </AnimatePresence>

      {/* Send Email Modal */}
      {showSendEmailModal && selectedProgram && (
        <AnimatePresence>
          <motion.div
            className="send-email-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setShowSendEmailModal(false);
              setSelectedProgram(null);
              setEmailData({ client_email: '' });
            }}
          >
            <motion.div
              className="send-email-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="send-email-modal-header">
                <h2>Gửi lịch tập qua email</h2>
                <button
                  className="modal-close-btn"
                  onClick={() => {
                    setShowSendEmailModal(false);
                    setSelectedProgram(null);
                    setEmailData({ client_email: '' });
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="send-email-modal-body">
                <div className="send-email-info">
                  <p className="info-text">
                    Gửi lịch tập cho khách hàng: <strong>{selectedProgram.getClientName()}</strong>
                  </p>
                </div>

                <div className="form-group">
                  <label>Email người nhận *</label>
                  <input
                    type="email"
                    value={emailData.client_email}
                    onChange={(e) => setEmailData({ client_email: e.target.value })}
                    placeholder="Nhập email"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="send-email-modal-footer">
                <button
                  className="btn-cancel"
                  onClick={() => {
                    setShowSendEmailModal(false);
                    setSelectedProgram(null);
                    setEmailData({ client_email: '' });
                  }}
                  disabled={isSendingEmail}
                >
                  Hủy
                </button>
                <button
                  className="btn-submit"
                  onClick={async () => {
                    if (!emailData.client_email.trim()) {
                      toast.error('Vui lòng nhập email');
                      return;
                    }

                    // Validate email format
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(emailData.client_email.trim())) {
                      toast.error('Email không hợp lệ');
                      return;
                    }

                    setIsSendingEmail(true);
                    try {
                      const response = await MailService.sendTrainingProgramEmail(
                        selectedProgram.id,
                        emailData.client_email.trim()
                      );

                      if (response.success) {
                        toast.success('Gửi email thành công!');
                        setShowSendEmailModal(false);
                        setSelectedProgram(null);
                        setEmailData({ client_email: '' });
                      }
                    } catch (err) {
                      console.error('Error sending email:', err);
                      if (err instanceof ApiError) {
                        toast.error(err.message || 'Không thể gửi email');
                      } else {
                        toast.error('Đã xảy ra lỗi khi gửi email');
                      }
                    } finally {
                      setIsSendingEmail(false);
                    }
                  }}
                  disabled={isSendingEmail || !emailData.client_email.trim()}
                >
                  {isSendingEmail ? (
                    <>
                      <Loader2 size={18} className="spinner" />
                      Đang gửi...
                    </>
                  ) : (
                    <>
                      <Mail size={18} />
                      Gửi email
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

export default WorkoutPlan;
