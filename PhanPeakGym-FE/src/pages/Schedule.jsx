import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, User, Plus, ChevronLeft, ChevronRight, X, CalendarDays } from 'lucide-react';
import './Schedule.css';

const Schedule = () => {
  const [viewMode, setViewMode] = useState('week'); // 'month' or 'week'
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [selectedDaySessions, setSelectedDaySessions] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]); // Filter by session types

  const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const daysFull = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const months = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 
                  'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];

  // Dữ liệu mẫu các buổi dạy
  const sessions = [
    // Tháng 1
    { id: 1, date: '2025-01-15', time: '06:00', duration: 60, student: 'Nguyễn Văn A', type: 'Cardio', color: '#ef4444' },
    { id: 2, date: '2025-01-15', time: '08:00', duration: 60, student: 'Trần Thị B', type: 'Strength', color: '#3b82f6' },
    { id: 3, date: '2025-01-15', time: '18:00', duration: 90, student: 'Lê Văn C', type: 'Yoga', color: '#22c55e' },
    { id: 4, date: '2025-01-16', time: '07:00', duration: 60, student: 'Phạm Thị D', type: 'Pilates', color: '#8b5cf6' },
    { id: 5, date: '2025-01-16', time: '19:00', duration: 60, student: 'Hoàng Văn E', type: 'Cardio', color: '#ef4444' },
    { id: 6, date: '2025-01-17', time: '09:00', duration: 60, student: 'Vũ Thị F', type: 'Strength', color: '#3b82f6' },
    { id: 7, date: '2025-01-18', time: '17:00', duration: 90, student: 'Nguyễn Văn A', type: 'Yoga', color: '#22c55e' },
    { id: 8, date: '2025-01-20', time: '08:00', duration: 60, student: 'Trần Thị B', type: 'Cardio', color: '#ef4444' },
    { id: 9, date: '2025-01-20', time: '10:00', duration: 60, student: 'Lê Văn C', type: 'Strength', color: '#3b82f6' },
    { id: 10, date: '2025-01-20', time: '18:00', duration: 60, student: 'Phạm Thị D', type: 'Pilates', color: '#8b5cf6' },
    
    // Tháng 12 - Dữ liệu mẫu phong phú
    { id: 11, date: '2025-12-01', time: '06:00', duration: 60, student: 'Nguyễn Văn A', type: 'Cardio', color: '#ef4444' },
    { id: 12, date: '2025-12-01', time: '18:00', duration: 90, student: 'Trần Thị B', type: 'Yoga', color: '#22c55e' },
    { id: 13, date: '2025-12-02', time: '08:00', duration: 60, student: 'Lê Văn C', type: 'Strength', color: '#3b82f6' },
    { id: 14, date: '2025-12-02', time: '19:00', duration: 60, student: 'Phạm Thị D', type: 'Pilates', color: '#8b5cf6' },
    { id: 15, date: '2025-12-03', time: '07:00', duration: 60, student: 'Hoàng Văn E', type: 'Cardio', color: '#ef4444' },
    { id: 16, date: '2025-12-03', time: '17:00', duration: 90, student: 'Vũ Thị F', type: 'Yoga', color: '#22c55e' },
    { id: 17, date: '2025-12-04', time: '09:00', duration: 60, student: 'Nguyễn Văn A', type: 'Strength', color: '#3b82f6' },
    { id: 18, date: '2025-12-05', time: '08:00', duration: 60, student: 'Trần Thị B', type: 'Cardio', color: '#ef4444' },
    { id: 19, date: '2025-12-05', time: '10:00', duration: 60, student: 'Lê Văn C', type: 'Strength', color: '#3b82f6' },
    { id: 20, date: '2025-12-05', time: '18:00', duration: 60, student: 'Phạm Thị D', type: 'Pilates', color: '#8b5cf6' },
    { id: 21, date: '2025-12-06', time: '07:00', duration: 60, student: 'Hoàng Văn E', type: 'Cardio', color: '#ef4444' },
    { id: 22, date: '2025-12-07', time: '09:00', duration: 60, student: 'Vũ Thị F', type: 'Strength', color: '#3b82f6' },
    { id: 23, date: '2025-12-07', time: '19:00', duration: 90, student: 'Nguyễn Văn A', type: 'Yoga', color: '#22c55e' },
    { id: 24, date: '2025-12-09', time: '06:00', duration: 60, student: 'Trần Thị B', type: 'Cardio', color: '#ef4444' },
    { id: 25, date: '2025-12-09', time: '08:00', duration: 60, student: 'Lê Văn C', type: 'Strength', color: '#3b82f6' },
    { id: 26, date: '2025-12-09', time: '17:00', duration: 60, student: 'Phạm Thị D', type: 'Pilates', color: '#8b5cf6' },
    { id: 27, date: '2025-12-10', time: '07:00', duration: 60, student: 'Hoàng Văn E', type: 'Cardio', color: '#ef4444' },
    { id: 28, date: '2025-12-10', time: '18:00', duration: 90, student: 'Vũ Thị F', type: 'Yoga', color: '#22c55e' },
    { id: 29, date: '2025-12-11', time: '09:00', duration: 60, student: 'Nguyễn Văn A', type: 'Strength', color: '#3b82f6' },
    { id: 30, date: '2025-12-12', time: '08:00', duration: 60, student: 'Trần Thị B', type: 'Cardio', color: '#ef4444' },
    { id: 31, date: '2025-12-12', time: '10:00', duration: 60, student: 'Lê Văn C', type: 'Strength', color: '#3b82f6' },
    { id: 32, date: '2025-12-12', time: '19:00', duration: 60, student: 'Phạm Thị D', type: 'Pilates', color: '#8b5cf6' },
    { id: 33, date: '2025-12-13', time: '07:00', duration: 60, student: 'Hoàng Văn E', type: 'Cardio', color: '#ef4444' },
    { id: 34, date: '2025-12-14', time: '09:00', duration: 60, student: 'Vũ Thị F', type: 'Strength', color: '#3b82f6' },
    { id: 35, date: '2025-12-14', time: '18:00', duration: 90, student: 'Nguyễn Văn A', type: 'Yoga', color: '#22c55e' },
    { id: 36, date: '2025-12-16', time: '06:00', duration: 60, student: 'Trần Thị B', type: 'Cardio', color: '#ef4444' },
    { id: 37, date: '2025-12-16', time: '08:00', duration: 60, student: 'Lê Văn C', type: 'Strength', color: '#3b82f6' },
    { id: 38, date: '2025-12-16', time: '17:00', duration: 60, student: 'Phạm Thị D', type: 'Pilates', color: '#8b5cf6' },
    { id: 39, date: '2025-12-17', time: '07:00', duration: 60, student: 'Hoàng Văn E', type: 'Cardio', color: '#ef4444' },
    { id: 40, date: '2025-12-17', time: '19:00', duration: 90, student: 'Vũ Thị F', type: 'Yoga', color: '#22c55e' },
    { id: 41, date: '2025-12-18', time: '09:00', duration: 60, student: 'Nguyễn Văn A', type: 'Strength', color: '#3b82f6' },
    { id: 42, date: '2025-12-19', time: '08:00', duration: 60, student: 'Trần Thị B', type: 'Cardio', color: '#ef4444' },
    { id: 43, date: '2025-12-19', time: '10:00', duration: 60, student: 'Lê Văn C', type: 'Strength', color: '#3b82f6' },
    { id: 44, date: '2025-12-19', time: '18:00', duration: 60, student: 'Phạm Thị D', type: 'Pilates', color: '#8b5cf6' },
    { id: 45, date: '2025-12-20', time: '07:00', duration: 60, student: 'Hoàng Văn E', type: 'Cardio', color: '#ef4444' },
    { id: 46, date: '2025-12-21', time: '09:00', duration: 60, student: 'Vũ Thị F', type: 'Strength', color: '#3b82f6' },
    { id: 47, date: '2025-12-21', time: '17:00', duration: 90, student: 'Nguyễn Văn A', type: 'Yoga', color: '#22c55e' },
    { id: 48, date: '2025-12-23', time: '06:00', duration: 60, student: 'Trần Thị B', type: 'Cardio', color: '#ef4444' },
    { id: 49, date: '2025-12-23', time: '08:00', duration: 60, student: 'Lê Văn C', type: 'Strength', color: '#3b82f6' },
    { id: 50, date: '2025-12-23', time: '19:00', duration: 60, student: 'Phạm Thị D', type: 'Pilates', color: '#8b5cf6' },
    { id: 51, date: '2025-12-24', time: '07:00', duration: 60, student: 'Hoàng Văn E', type: 'Cardio', color: '#ef4444' },
    { id: 52, date: '2025-12-24', time: '18:00', duration: 90, student: 'Vũ Thị F', type: 'Yoga', color: '#22c55e' },
    { id: 53, date: '2025-12-26', time: '09:00', duration: 60, student: 'Nguyễn Văn A', type: 'Strength', color: '#3b82f6' },
    { id: 54, date: '2025-12-27', time: '08:00', duration: 60, student: 'Trần Thị B', type: 'Cardio', color: '#ef4444' },
    { id: 55, date: '2025-12-27', time: '10:00', duration: 60, student: 'Lê Văn C', type: 'Strength', color: '#3b82f6' },
    { id: 56, date: '2025-12-27', time: '17:00', duration: 60, student: 'Phạm Thị D', type: 'Pilates', color: '#8b5cf6' },
    { id: 57, date: '2025-12-28', time: '07:00', duration: 60, student: 'Hoàng Văn E', type: 'Cardio', color: '#ef4444' },
    { id: 58, date: '2025-12-28', time: '19:00', duration: 90, student: 'Vũ Thị F', type: 'Yoga', color: '#22c55e' },
    { id: 59, date: '2025-12-30', time: '09:00', duration: 60, student: 'Nguyễn Văn A', type: 'Strength', color: '#3b82f6' },
    { id: 60, date: '2025-12-31', time: '08:00', duration: 60, student: 'Trần Thị B', type: 'Cardio', color: '#ef4444' },
    { id: 61, date: '2025-12-31', time: '18:00', duration: 60, student: 'Lê Văn C', type: 'Strength', color: '#3b82f6' },
  ];

  // Lấy các loại session unique
  const sessionTypes = [
    { type: 'Cardio', color: '#ef4444' },
    { type: 'Strength', color: '#3b82f6' },
    { type: 'Yoga', color: '#22c55e' },
    { type: 'Pilates', color: '#8b5cf6' },
  ];

  // Lấy tuần hiện tại (từ thứ 2 đến chủ nhật)
  const getWeekDates = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
    const monday = new Date(d.setDate(diff));
    const week = [];
    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(monday);
      dayDate.setDate(monday.getDate() + i);
      week.push(dayDate);
    }
    return week;
  };

  // Lấy các giờ trong ngày (06:00 - 22:00)
  const getTimeSlots = () => {
    const slots = [];
    for (let hour = 6; hour <= 22; hour++) {
      slots.push(`${String(hour).padStart(2, '0')}:00`);
    }
    return slots;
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

  const getSessionsForDate = (date) => {
    if (!date) return [];
    const dateStr = formatDateForKey(date);
    let filtered = sessions.filter(s => s.date === dateStr);
    
    // Filter by selected types
    if (selectedTypes.length > 0) {
      filtered = filtered.filter(s => selectedTypes.includes(s.type));
    }
    
    return filtered;
  };

  const getSessionsForTimeSlot = (date, timeSlot) => {
    const dateSessions = getSessionsForDate(date);
    return dateSessions.filter(s => s.time === timeSlot);
  };

  const formatDateForKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatWeekRange = (weekDates) => {
    const first = weekDates[0];
    const last = weekDates[6];
    const monthName = months[first.getMonth()];
    return `Tuần ${first.getDate()} - ${last.getDate()} ${monthName} ${first.getFullYear()}`;
  };

  const isToday = (date) => {
    if (!date) return false;
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const handleDateClick = (date) => {
    if (!date) return;
    setSelectedDate(date);
    const daySessions = getSessionsForDate(date);
    setSelectedDaySessions(daySessions);
    setShowSessionModal(true);
  };

  const handleSessionClick = (session) => {
    setSelectedDate(new Date(session.date));
    setSelectedDaySessions([session]);
    setShowSessionModal(true);
  };

  const navigateWeek = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction * 7));
    setCurrentDate(newDate);
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const toggleSessionType = (type) => {
    setSelectedTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const weekDates = getWeekDates(new Date(currentDate));
  const timeSlots = getTimeSlots();
  const calendarDays = getDaysInMonth(currentDate);
  const monthName = months[currentDate.getMonth()];
  const year = currentDate.getFullYear();

  return (
    <div className="schedule-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div>
          <h1 className="page-title">Lịch dạy</h1>
          <p className="page-subtitle">Quản lý lịch dạy và các buổi tập của học viên</p>
        </div>
        <div className="page-header-actions">
          <div className="view-mode-toggle">
            <motion.button
              className={`view-mode-btn ${viewMode === 'month' ? 'active' : ''}`}
              onClick={() => setViewMode('month')}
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
          <motion.button
            className="btn-primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setSelectedDate(new Date());
              setSelectedDaySessions([]);
              setShowSessionModal(true);
            }}
          >
            <Plus size={20} />
            Thêm buổi dạy
          </motion.button>
        </div>
      </motion.div>

      {/* Session Types Filter - chỉ hiển thị ở week view */}
      {viewMode === 'week' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="session-types-filter"
        >
          <span className="filter-label">Loại buổi dạy:</span>
          <div className="filter-buttons">
            {sessionTypes.map((type) => (
              <motion.button
                key={type.type}
                className={`filter-type-btn ${selectedTypes.includes(type.type) ? 'active' : ''}`}
                style={{
                  backgroundColor: selectedTypes.includes(type.type) ? type.color : 'var(--bg-primary)',
                  borderColor: type.color,
                  color: selectedTypes.includes(type.type) ? 'white' : type.color,
                }}
                onClick={() => toggleSessionType(type.type)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {type.type}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Week View */}
      {viewMode === 'week' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="week-view-container"
        >
          <div className="week-header">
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
              <h2>{formatWeekRange(weekDates)}</h2>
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

          <div className="week-grid">
            {/* Empty corner */}
            <div className="week-grid-header-empty"></div>
            
            {/* Day headers */}
            {weekDates.map((date, index) => {
              const isCurrentDay = isToday(date);
              const dayIndex = date.getDay();
              return (
                <div
                  key={index}
                  className={`week-day-header ${isCurrentDay ? 'today' : ''}`}
                >
                  <div className="week-day-name">{daysFull[dayIndex]}</div>
                  <div className="week-day-number">{date.getDate()}</div>
                  {isCurrentDay && <div className="today-indicator">Hôm nay</div>}
                </div>
              );
            })}

            {/* Time slots and sessions */}
            {timeSlots.map((timeSlot, timeIndex) => (
              <React.Fragment key={timeSlot}>
                {/* Time label */}
                <div className="week-time-label">{timeSlot}</div>
                
                {/* Day cells */}
                {weekDates.map((date, dayIndex) => {
                  const cellSessions = getSessionsForTimeSlot(date, timeSlot);
                  return (
                    <div
                      key={`${timeSlot}-${dayIndex}`}
                      className="week-cell"
                      onClick={() => {
                        // Click vào cell trống để thêm buổi dạy
                        setSelectedDate(date);
                        setSelectedDaySessions([]);
                        setShowSessionModal(true);
                      }}
                    >
                      {cellSessions.map((session) => {
                        const cellHeight = 60; // Height of each cell in pixels
                        const sessionHeight = (session.duration / 60) * cellHeight;
                        return (
                          <motion.div
                            key={session.id}
                            className="week-session-block"
                            style={{
                              backgroundColor: session.color,
                              height: `${sessionHeight}px`,
                              minHeight: `${sessionHeight}px`,
                            }}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSessionClick(session);
                            }}
                            whileHover={{ scale: 1.02, zIndex: 10 }}
                          >
                            <div className="session-block-student">{session.student}</div>
                            <div className="session-block-type">{session.type}</div>
                            <div className="session-block-time">{session.time}</div>
                          </motion.div>
                        );
                      })}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </motion.div>
      )}

      {/* Month View */}
      {viewMode === 'month' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="calendar-container"
        >
          <div className="calendar-header">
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

          <div className="calendar-grid">
            {days.map((day, index) => (
              <div key={index} className="calendar-day-header">
                {day}
              </div>
            ))}

            {calendarDays.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="calendar-day empty"></div>;
              }

              const daySessions = getSessionsForDate(date);
              const isCurrentDay = isToday(date);

              return (
                <motion.div
                  key={date.getTime()}
                  className={`calendar-day ${isCurrentDay ? 'today' : ''} ${daySessions.length > 0 ? 'has-sessions' : ''}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.01 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => handleDateClick(date)}
                >
                  <div className="calendar-day-number">{date.getDate()}</div>
                  {daySessions.length > 0 && (
                    <div className="calendar-sessions-preview">
                      {daySessions.slice(0, 3).map((session) => (
                        <div
                          key={session.id}
                          className="session-dot"
                          style={{ backgroundColor: session.color }}
                          title={`${session.time} - ${session.student}`}
                        />
                      ))}
                      {daySessions.length > 3 && (
                        <div className="session-more">+{daySessions.length - 3}</div>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Session Modal */}
      <AnimatePresence>
        {showSessionModal && (
          <motion.div
            className="session-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSessionModal(false)}
          >
            <motion.div
              className="session-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="session-modal-header">
                <div>
                  <h2>Buổi dạy</h2>
                  <p className="session-modal-date">
                    {selectedDate && `${daysFull[selectedDate.getDay()]}, ${selectedDate.getDate()} ${months[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`}
                  </p>
                </div>
                <button
                  className="modal-close-btn"
                  onClick={() => setShowSessionModal(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="session-modal-body">
                {selectedDaySessions.length > 0 ? (
                  <div className="sessions-list">
                    {selectedDaySessions.map((session) => (
                      <motion.div
                        key={session.id}
                        className="session-item"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        whileHover={{ x: 5 }}
                        style={{ borderLeftColor: session.color }}
                      >
                        <div className="session-time">
                          <Clock size={16} />
                          <span>{session.time}</span>
                          <span className="session-duration">({session.duration} phút)</span>
                        </div>
                        <div className="session-info">
                          <div className="session-student">
                            <User size={16} />
                            <span>{session.student}</span>
                          </div>
                          <div className="session-type" style={{ color: session.color }}>
                            {session.type}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="no-sessions">
                    <Calendar size={48} />
                    <p>Chưa có buổi dạy nào trong ngày này</p>
                    <motion.button
                      className="btn-primary"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        console.log('Add new session');
                      }}
                    >
                      <Plus size={20} />
                      Thêm buổi dạy
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Schedule;
