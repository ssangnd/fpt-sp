import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Edit,
  FileText,
  ClipboardList,
  CheckSquare,
  CreditCard,
  DollarSign,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Loader2,
  X,
  Save,
  Weight,
  Ruler,
  Image as ImageIcon,
  Apple,
  Eye,
  Flame,
  TrendingUp,
  Camera,
  Loader2 as Loader2Icon,
} from 'lucide-react';
import ClientService from '../services/api/ClientService';
import ContractService from '../services/api/ContractService';
import TrainingProgramService from '../services/api/TrainingProgramService';
import CheckInService from '../services/api/CheckInService';
import MealPlanService from '../services/api/MealPlanService';
import MailService from '../services/api/MailService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import './MemberDetail.css';

const MemberDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'contracts', 'workouts', 'checkins', 'meals'
  const [expandedWorkouts, setExpandedWorkouts] = useState({}); // Track which workouts are expanded
  const [showEditModal, setShowEditModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contracts, setContracts] = useState([]);
  const [isLoadingContracts, setIsLoadingContracts] = useState(false);
  const [trainingPrograms, setTrainingPrograms] = useState([]);
  const [isLoadingPrograms, setIsLoadingPrograms] = useState(false);
  const [checkIns, setCheckIns] = useState([]);
  const [isLoadingCheckIns, setIsLoadingCheckIns] = useState(false);
  const [selectedCheckIn, setSelectedCheckIn] = useState(null);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [mealPlans, setMealPlans] = useState([]);
  const [isLoadingMealPlans, setIsLoadingMealPlans] = useState(false);
  const [showSendEmailModal, setShowSendEmailModal] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedMealPlan, setSelectedMealPlan] = useState(null);
  const [emailData, setEmailData] = useState({ client_email: '' });
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailType, setEmailType] = useState(null); // 'training' or 'meal'
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = React.useRef(null);
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    gender: 'male',
    birth_date: '',
    height: '',
    weight: '',
    body_fat: '',
  });

  useDocumentTitle(client ? `Chi tiết học viên - ${client.fullName}` : 'Chi tiết học viên');

  useEffect(() => {
    loadClientDetail();
  }, [id]);

  useEffect(() => {
    if (id) {
      loadContracts();
      loadTrainingPrograms();
      loadCheckIns();
      loadMealPlans();
    }
  }, [id]);

  const loadClientDetail = async () => {
    setIsLoading(true);
    try {
      const response = await ClientService.getClientById(id);
      if (response.success) {
        setClient(response.data);
      }
    } catch (err) {
      console.error('Error loading client detail:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải thông tin học viên');
      } else {
        toast.error('Đã xảy ra lỗi khi tải thông tin học viên');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadContracts = async () => {
    setIsLoadingContracts(true);
    try {
      const response = await ContractService.getContractsByClientId(id);
      if (response.success) {
        setContracts(response.data || []);
      }
    } catch (err) {
      console.error('Error loading contracts:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải danh sách hợp đồng');
      } else {
        toast.error('Đã xảy ra lỗi khi tải danh sách hợp đồng');
      }
    } finally {
      setIsLoadingContracts(false);
    }
  };

  const loadTrainingPrograms = async () => {
    setIsLoadingPrograms(true);
    try {
      const response = await TrainingProgramService.getPrograms({
        params: { client_id: id },
      });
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

  const loadCheckIns = async () => {
    setIsLoadingCheckIns(true);
    try {
      const response = await CheckInService.getCheckInsByClient(id);
      if (response.success) {
        setCheckIns(response.data || []);
      }
    } catch (err) {
      console.error('Error loading check-ins:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải lịch sử check-in');
      } else {
        toast.error('Đã xảy ra lỗi khi tải lịch sử check-in');
      }
    } finally {
      setIsLoadingCheckIns(false);
    }
  };

  const loadMealPlans = async () => {
    setIsLoadingMealPlans(true);
    try {
      const response = await MealPlanService.getMealPlansByClient(id);
      if (response.success) {
        setMealPlans(response.data || []);
      }
    } catch (err) {
      console.error('Error loading meal plans:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải thực đơn');
      } else {
        toast.error('Đã xảy ra lỗi khi tải thực đơn');
      }
    } finally {
      setIsLoadingMealPlans(false);
    }
  };

  const handleOpenEditModal = () => {
    if (client) {
      setFormData({
        full_name: client.fullName || '',
        phone: client.phone || '',
        email: client.email || '',
        gender: client.gender || 'male',
        birth_date: client.birthDate ? client.birthDate.split('T')[0] : '',
        height: client.height ? client.height.toString() : '',
        weight: client.weight ? client.weight.toString() : '',
        body_fat: client.bodyFat ? client.bodyFat.toString() : '',
      });
      setShowEditModal(true);
    }
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setFormData({
      full_name: '',
      phone: '',
      email: '',
      gender: 'male',
      birth_date: '',
      height: '',
      weight: '',
      body_fat: '',
    });
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validation
      if (!formData.full_name.trim()) {
        toast.error('Vui lòng nhập họ tên');
        setIsSubmitting(false);
        return;
      }

      if (!formData.phone.trim()) {
        toast.error('Vui lòng nhập số điện thoại');
        setIsSubmitting(false);
        return;
      }

      if (!formData.email.trim()) {
        toast.error('Vui lòng nhập email');
        setIsSubmitting(false);
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        toast.error('Email không hợp lệ');
        setIsSubmitting(false);
        return;
      }

      if (!formData.birth_date) {
        toast.error('Vui lòng chọn ngày sinh');
        setIsSubmitting(false);
        return;
      }

      const submitData = {
        full_name: formData.full_name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        gender: formData.gender,
        birth_date: formData.birth_date,
        avatar: null,
        height: formData.height ? parseFloat(formData.height) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        body_fat: formData.body_fat ? parseFloat(formData.body_fat) : null,
        assigned_pt_id: client?.assignedPtId || null,
      };

      const response = await ClientService.updateClient(id, submitData);

      if (response.success) {
        toast.success('Cập nhật thông tin học viên thành công!');
        handleCloseEditModal();
        loadClientDetail(); // Reload client data
      }
    } catch (err) {
      console.error('Error updating client:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          toast.error(`${err.message}: ${detailMessages}`);
        } else {
          toast.error(err.message || 'Không thể cập nhật thông tin học viên');
        }
      } else {
        toast.error('Đã xảy ra lỗi khi cập nhật thông tin học viên');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn file ảnh');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Kích thước ảnh không được vượt quá 5MB');
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const response = await ClientService.updateAvatar(id, file);
      if (response.success) {
        toast.success('Cập nhật avatar thành công!');
        // Update client state with new avatar - use the Client instance from response
        setClient(response.data);
      }
    } catch (err) {
      console.error('Error updating avatar:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể cập nhật avatar');
      } else {
        toast.error('Đã xảy ra lỗi khi cập nhật avatar');
      }
    } finally {
      setIsUploadingAvatar(false);
      // Reset input
      if (avatarInputRef.current) {
        avatarInputRef.current.value = '';
      }
    }
  };

  // Dữ liệu cho chart phát triển từ checkIns thực tế
  const generateProgressDataFromCheckIns = () => {
    if (!checkIns || checkIns.length === 0) {
      return [];
    }

    // Sort by date (oldest first for chart)
    const sortedCheckIns = [...checkIns].sort((a, b) => {
      const dateA = new Date(a.createdAt || a.date);
      const dateB = new Date(b.createdAt || b.date);
      return dateA - dateB;
    });

    // Transform to chart data format
    return sortedCheckIns.map(checkIn => {
      // Format date: DD/MM
      const date = new Date(checkIn.createdAt || checkIn.date);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const dateStr = `${day}/${month}`;

      return {
        date: dateStr,
        weight: checkIn.weight || 0,
        bmi: checkIn.bmi || 0,
      };
    });
  };

  const progressData = generateProgressDataFromCheckIns();

  // Tính toán interval cho XAxis dựa trên số lượng dữ liệu
  const calculateXAxisInterval = (dataLength) => {
    if (dataLength <= 15) {
      return 0; // Hiển thị tất cả nếu <= 15 ngày
    } else if (dataLength <= 30) {
      return 1; // Cách 1 ngày nếu <= 30 ngày
    } else if (dataLength <= 60) {
      return 4; // Cách 4 ngày nếu <= 60 ngày
    } else if (dataLength <= 90) {
      return 6; // Cách 6 ngày nếu <= 90 ngày
    } else {
      return Math.floor(dataLength / 12); // Cách nhiều ngày hơn nếu > 90 ngày
    }
  };

  const xAxisInterval = calculateXAxisInterval(progressData.length);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      return dateStr;
    }
  };

  const getBMICategory = (bmi) => {
    if (!bmi || bmi === 0) return { label: 'N/A', color: '#6b7280' };
    if (bmi < 18.5) return { label: 'Thiếu cân', color: '#3b82f6' };
    if (bmi < 23) return { label: 'Bình thường', color: '#22c55e' };
    if (bmi < 25) return { label: 'Thừa cân', color: '#f59e0b' };
    return { label: 'Béo phì', color: '#ef4444' };
  };

  const handleCheckInRowClick = (checkIn) => {
    setSelectedCheckIn(checkIn);
    setSelectedImageIndex(0);
    setShowCheckInModal(true);
  };

  const handleThumbnailClick = (index) => {
    setSelectedImageIndex(index);
  };

  if (isLoading) {
    return (
      <div className="member-detail-page">
        <div className="loading-container-full">
          <Loader2 size={48} className="loading-spinner" />
          <p>Đang tải thông tin học viên...</p>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="member-detail-page">
        <div className="error-container">
          <p>Không tìm thấy thông tin học viên</p>
          <motion.button
            className="back-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard/members')}
          >
            <ArrowLeft size={20} />
            Quay lại
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="member-detail-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="member-detail-header"
      >
        <motion.button
          className="back-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/dashboard/members')}
        >
          <ArrowLeft size={20} />
          Quay lại
        </motion.button>
        <h1 className="page-title">Chi tiết học viên</h1>
      </motion.div>

      <div className="member-detail-content">
        {/* Left Side - Member Info */}
        <motion.div
          className="member-info-panel"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <div className="member-info-card">
            <div className="member-header-section">
              <div className="member-avatar-large">
                {client.avatar ? (
                  <img 
                    src={client.avatar} 
                    alt={client.fullName}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const fallback = e.target.nextElementSibling;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                <span style={{ display: client.avatar ? 'none' : 'flex' }}>
                  {client.fullName.charAt(client.fullName.length - 1)}
                </span>
                {client.avatar && (
                  <div className="avatar-zoom-overlay">
                    <img src={client.avatar} alt={client.fullName} />
                  </div>
                )}
                <button
                  className="avatar-edit-btn"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isUploadingAvatar}
                  title="Cập nhật avatar"
                >
                  {isUploadingAvatar ? (
                    <Loader2Icon size={16} className="spinner" />
                  ) : (
                    <Camera size={16} />
                  )}
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleAvatarChange}
                />
              </div>
              <div className="member-header-info">
                <h2 className="member-name">{client.fullName}</h2>
                <div className="member-status-badge active">Đang hoạt động</div>
              </div>
            </div>

            <div className="member-info-list">
              {/* Contact Info */}
              <div className="info-section">
                <div className="info-section-title">Liên hệ</div>
                <div className="info-item-compact">
                  <Phone size={16} className="info-icon" />
                  <span>{client.phone}</span>
                </div>
                <div className="info-item-compact">
                  <Mail size={16} className="info-icon" />
                  <span>{client.email}</span>
                </div>
              </div>

              {/* Personal Info */}
              <div className="info-section">
                <div className="info-section-title">Thông tin cá nhân</div>
                <div className="info-grid">
                  <div className="info-item-compact">
                    <Calendar size={16} className="info-icon" />
                    <div>
                      <div className="info-mini-label">Ngày sinh</div>
                      <div className="info-mini-value">{client.getFormattedBirthDate()}</div>
                    </div>
                  </div>
                  <div className="info-item-compact">
                    <User size={16} className="info-icon" />
                    <div>
                      <div className="info-mini-label">Giới tính</div>
                      <div className="info-mini-value">{client.getGenderText()}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Body Stats - Only if available */}
              {(client.height || client.weight || client.bodyFat || (client.getBMI ? client.getBMI() : null)) && (
                <div className="info-section">
                  <div className="info-section-title">Chỉ số cơ thể</div>
                  <div className="info-grid">
                    {client.height && (
                      <div className="info-item-compact">
                        <Ruler size={16} className="info-icon" />
                        <div>
                          <div className="info-mini-label">Chiều cao</div>
                          <div className="info-mini-value">{client.height} cm</div>
                        </div>
                      </div>
                    )}
                    {client.weight && (
                      <div className="info-item-compact">
                        <Weight size={16} className="info-icon" />
                        <div>
                          <div className="info-mini-label">Cân nặng</div>
                          <div className="info-mini-value">{client.weight} kg</div>
                        </div>
                      </div>
                    )}
                    {client.bodyFat && (
                      <div className="info-item-compact">
                        <BarChart3 size={16} className="info-icon" />
                        <div>
                          <div className="info-mini-label">Mỡ</div>
                          <div className="info-mini-value">{client.bodyFat}%</div>
                        </div>
                      </div>
                    )}
                    {(client.getBMI ? client.getBMI() : null) && (
                      <div className="info-item-compact">
                        <BarChart3 size={16} className="info-icon" />
                        <div>
                          <div className="info-mini-label">BMI</div>
                          <div className="info-mini-value">
                            {client.getBMI ? client.getBMI() : (client.height && client.weight ? ((client.weight / Math.pow(client.height / 100, 2)).toFixed(1)) : '-')}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PT Info */}
              {(client.hasAssignedPt ? client.hasAssignedPt() : (client.assignedPt || client.assignedPtId)) && (
                <div className="info-section">
                  <div className="info-section-title">PT phụ trách</div>
                  <div className="info-item-compact">
                    <User size={16} className="info-icon" />
                    <span>
                      {client.getAssignedPtName ? client.getAssignedPtName() : (client.assignedPt?.full_name || '-')}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <motion.button
              className="edit-member-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleOpenEditModal}
            >
              <Edit size={18} />
              Chỉnh sửa thông tin
            </motion.button>
          </div>
        </motion.div>

        {/* Right Side - Tabs */}
        <motion.div
          className="member-tabs-panel"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="member-tabs">
            <motion.button
              className={`member-tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <BarChart3 size={18} />
              Tổng quan
            </motion.button>
            <motion.button
              className={`member-tab ${activeTab === 'contracts' ? 'active' : ''}`}
              onClick={() => setActiveTab('contracts')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FileText size={18} />
              Hợp đồng ({contracts.length})
            </motion.button>
            <motion.button
              className={`member-tab ${activeTab === 'workouts' ? 'active' : ''}`}
              onClick={() => setActiveTab('workouts')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ClipboardList size={18} />
              Lịch tập ({trainingPrograms.length})
            </motion.button>
            <motion.button
              className={`member-tab ${activeTab === 'meals' ? 'active' : ''}`}
              onClick={() => setActiveTab('meals')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Apple size={18} />
              Thực đơn ({mealPlans.length})
            </motion.button>
            <motion.button
              className={`member-tab ${activeTab === 'checkins' ? 'active' : ''}`}
              onClick={() => setActiveTab('checkins')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <CheckSquare size={18} />
              Check in ({checkIns.length})
            </motion.button>
          </div>

          <div className="member-tab-content">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="tab-panel">
                <div className="tab-header">
                  <h3>Tổng quan phát triển</h3>
                  <p className="tab-subtitle">Theo dõi sự phát triển của học viên qua thời gian</p>
                </div>

                {isLoadingCheckIns ? (
                  <div className="loading-container">
                    <Loader2 size={32} className="loading-spinner" />
                    <p>Đang tải dữ liệu check-in...</p>
                  </div>
                ) : checkIns.length === 0 ? (
                  <div className="empty-state">
                    <CheckSquare size={48} />
                    <p>Chưa có dữ liệu check-in để hiển thị biểu đồ</p>
                  </div>
                ) : (
                  <>
                    <div className="overview-charts-grid">
                  {/* Weight Progress Chart */}
                  <motion.div
                    className="overview-chart-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <div className="chart-card-header">
                      <h4>Cân nặng theo thời gian</h4>
                      <p className="chart-subtitle">Xu hướng thay đổi cân nặng theo ngày</p>
                    </div>
                    <ResponsiveContainer width="100%" height={250}>
                      <AreaChart data={progressData}>
                        <defs>
                          <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          interval={xAxisInterval}
                          angle={-45}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis 
                          domain={['dataMin - 1', 'dataMax + 1']}
                          label={{ value: 'Cân nặng (kg)', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip
                          formatter={(value) => [`${value} kg`, 'Cân nặng']}
                          labelFormatter={(label) => `Ngày: ${label}`}
                          contentStyle={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)' }}
                        />
                        <Legend />
                        <Area
                          type="monotone"
                          dataKey="weight"
                          stroke="#22c55e"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorWeight)"
                          name="Cân nặng (kg)"
                          dot={false}
                          activeDot={{ r: 5 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </motion.div>

                  {/* BMI Progress Chart */}
                  <motion.div
                    className="overview-chart-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="chart-card-header">
                      <h4>Chỉ số BMI</h4>
                      <p className="chart-subtitle">Thay đổi BMI theo ngày</p>
                    </div>
                    <ResponsiveContainer width="100%" height={250}>
                      <LineChart data={progressData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          interval={xAxisInterval}
                          angle={-45}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis 
                          domain={['dataMin - 0.5', 'dataMax + 0.5']}
                          label={{ value: 'BMI', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip
                          formatter={(value) => [value.toFixed(1), 'BMI']}
                          labelFormatter={(label) => `Ngày: ${label}`}
                          contentStyle={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)' }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="bmi"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          name="BMI"
                          dot={false}
                          activeDot={{ r: 5, fill: '#3b82f6' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </motion.div>
                </div>

                {/* Summary Stats */}
                <div className="overview-summary">
                  <motion.div
                    className="summary-card"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="summary-icon weight-icon">
                      <DollarSign size={20} />
                    </div>
                    <div className="summary-content">
                      <div className="summary-label">Giảm cân</div>
                      <div className="summary-value positive">
                        {checkIns.length > 1 && checkIns[0].weight && checkIns[checkIns.length - 1].weight
                          ? checkIns[0].weight < checkIns[checkIns.length - 1].weight
                            ? `${(checkIns[checkIns.length - 1].weight - checkIns[0].weight).toFixed(1)} kg`
                            : `-${(checkIns[0].weight - checkIns[checkIns.length - 1].weight).toFixed(1)} kg`
                          : '0 kg'}
                      </div>
                      <div className="summary-period">
                        {checkIns.length > 1 
                          ? `Từ ${formatDate(checkIns[checkIns.length - 1]?.date)} đến ${formatDate(checkIns[0]?.date)}`
                          : 'Chưa có dữ liệu so sánh'}
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    className="summary-card"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <div className="summary-icon bmi-icon">
                      <BarChart3 size={20} />
                    </div>
                    <div className="summary-content">
                      <div className="summary-label">Cải thiện BMI</div>
                      <div className="summary-value positive">
                        {checkIns.length > 1 && checkIns[0].bmi && checkIns[checkIns.length - 1].bmi
                          ? checkIns[0].bmi < checkIns[checkIns.length - 1].bmi
                            ? `${(checkIns[checkIns.length - 1].bmi - checkIns[0].bmi).toFixed(1)}`
                            : `-${(checkIns[0].bmi - checkIns[checkIns.length - 1].bmi).toFixed(1)}`
                          : '0'}
                      </div>
                      <div className="summary-period">
                        {checkIns.length > 1 && checkIns[0].bmi && checkIns[checkIns.length - 1].bmi
                          ? `Từ ${checkIns[checkIns.length - 1].bmi.toFixed(1)} đến ${checkIns[0].bmi.toFixed(1)}`
                          : 'Chưa có dữ liệu so sánh'}
                      </div>
                    </div>
                  </motion.div>
                </div>
                  </>
                )}
              </div>
            )}

            {/* Contracts Tab */}
            {activeTab === 'contracts' && (
              <div className="tab-panel">
                <div className="tab-header">
                  <h3>Danh sách hợp đồng</h3>
                </div>
                {isLoadingContracts ? (
                  <div className="loading-container">
                    <Loader2 size={32} className="loading-spinner" />
                    <p>Đang tải danh sách hợp đồng...</p>
                  </div>
                ) : contracts.length === 0 ? (
                  <div className="empty-state">
                    <FileText size={48} />
                    <p>Chưa có hợp đồng nào</p>
                  </div>
                ) : (
                  <div className="table-container">
                    <table className="detail-table">
                      <thead>
                        <tr>
                          <th>STT</th>
                          <th>Loại hợp đồng</th>
                          <th>Ngày bắt đầu</th>
                          <th>Ngày kết thúc</th>
                          <th>Giá trị</th>
                          <th>Đã thanh toán</th>
                          <th>Trạng thái</th>
                          <th>Thanh toán</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {contracts.map((contract, index) => {
                          const paymentStatus = contract.getPaymentStatus();
                          return (
                            <motion.tr
                              key={contract.id}
                              className="table-row"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                            >
                              <td>{index + 1}</td>
                              <td className="contract-type-cell">{contract.getPackageName()}</td>
                              <td>{contract.getFormattedStartDate()}</td>
                              <td>{contract.getFormattedEndDate()}</td>
                              <td className="price-cell">{contract.getFormattedTotalPrice()}</td>
                              <td className="paid-cell">{contract.getFormattedPaidAmount()}</td>
                              <td>
                                <span className={`contract-status ${contract.getContractStatus()}`}>
                                  {contract.getContractStatusText()}
                                </span>
                              </td>
                              <td>
                                <span className={`payment-status ${paymentStatus}`}>
                                  {contract.getPaymentStatusText()}
                                </span>
                              </td>
                              <td>
                                <button
                                  className="view-contract-btn"
                                  onClick={() => navigate(`/dashboard/contracts/${contract.id}`)}
                                  title="Xem chi tiết"
                                >
                                  <FileText size={16} />
                                </button>
                              </td>
                            </motion.tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Workouts Tab */}
            {activeTab === 'workouts' && (
              <div className="tab-panel">
                <div className="tab-header">
                  <h3>Lịch tập</h3>
                </div>
                {isLoadingPrograms ? (
                  <div className="loading-container">
                    <Loader2 size={32} className="loading-spinner" />
                    <p>Đang tải danh sách lịch tập...</p>
                  </div>
                ) : trainingPrograms.length === 0 ? (
                  <div className="empty-state">
                    <ClipboardList size={48} />
                    <p>Chưa có lịch tập nào</p>
                  </div>
                ) : (
                  <div className="workouts-collapse-container">
                    {trainingPrograms.map((program, programIndex) => {
                      const programKey = `program-${program.id}`;
                      const isExpanded = expandedWorkouts[programKey] === true;
                      return (
                        <motion.div
                          key={program.id}
                          className="workout-collapse-item"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: programIndex * 0.1 }}
                        >
                          <div
                            className="workout-collapse-header"
                            onClick={() => setExpandedWorkouts({
                              ...expandedWorkouts,
                              [programKey]: !isExpanded
                            })}
                          >
                            <div className="workout-header-left">
                              <span className="workout-number">{programIndex + 1}</span>
                              <Calendar size={18} className="calendar-icon" />
                              <span className="workout-date">
                                Tuần {program.week} - {program.getFormattedCreatedDate()}
                              </span>
                              {program.description && (
                                <span className="workout-description">{program.description}</span>
                              )}
                              <span className="workout-exercises-count">
                                ({program.getSectionCount()} ngày, {program.getTotalExerciseCount()} bài tập)
                              </span>
                            </div>
                            <div className="workout-header-actions" onClick={(e) => e.stopPropagation()}>
                              <motion.button
                                className="btn-send-email-workout"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedProgram(program);
                                  setSelectedMealPlan(null);
                                  setEmailData({ client_email: client?.email || '' });
                                  setEmailType('training');
                                  setShowSendEmailModal(true);
                                }}
                                title="Gửi lịch tập qua email"
                              >
                                <Mail size={16} />
                              </motion.button>
                              <motion.div
                                animate={{ rotate: isExpanded ? 180 : 0 }}
                                transition={{ duration: 0.3 }}
                              >
                                {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                              </motion.div>
                            </div>
                          </div>
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                className="workout-collapse-content"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                              >
                                {program.sections && program.sections.length > 0 ? (
                                  program.sections.map((section, sectionIndex) => {
                                    const sectionKey = `${programKey}-section-${section.id}`;
                                    const isSectionExpanded = expandedWorkouts[sectionKey] === true;
                                    return (
                                      <div key={section.id} className="program-section-item">
                                        <div
                                          className="program-section-header"
                                          onClick={() => setExpandedWorkouts({
                                            ...expandedWorkouts,
                                            [sectionKey]: !isSectionExpanded
                                          })}
                                        >
                                          <div className="section-header-left">
                                            <span className="section-day">{section.getDayOfWeekText()}</span>
                                            <span className="section-name">{section.sectionName}</span>
                                            <span className="section-exercises-count">
                                              ({section.getExerciseCount()} bài tập)
                                            </span>
                                          </div>
                                          <motion.div
                                            animate={{ rotate: isSectionExpanded ? 180 : 0 }}
                                            transition={{ duration: 0.3 }}
                                          >
                                            {isSectionExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                          </motion.div>
                                        </div>
                                        <AnimatePresence>
                                          {isSectionExpanded && section.items && section.items.length > 0 && (
                                            <motion.div
                                              className="section-exercises-content"
                                              initial={{ height: 0, opacity: 0 }}
                                              animate={{ height: 'auto', opacity: 1 }}
                                              exit={{ height: 0, opacity: 0 }}
                                              transition={{ duration: 0.3 }}
                                            >
                                              <div className="workout-exercises-table-container">
                                                <table className="workout-exercises-table">
                                                  <thead>
                                                    <tr>
                                                      <th>STT</th>
                                                      <th>Bài tập</th>
                                                      <th>Sets</th>
                                                      <th>Reps</th>
                                                      <th>RPE</th>
                                                      <th>RIR</th>
                                                      <th>Tempo</th>
                                                      <th>Nghỉ</th>
                                                      <th>Ghi chú</th>
                                                    </tr>
                                                  </thead>
                                                  <tbody>
                                                    {section.items.map((item, itemIndex) => (
                                                      <motion.tr
                                                        key={item.id || itemIndex}
                                                        className="exercise-table-row"
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: itemIndex * 0.05 }}
                                                      >
                                                        <td>{itemIndex + 1}</td>
                                                        <td className="exercise-name-cell">
                                                          {item.exercise ? item.exercise.getName('vi') : '-'}
                                                        </td>
                                                        <td>{item.sets || '-'}</td>
                                                        <td>{item.getRepsText()}</td>
                                                        <td>{item.rpe || '-'}</td>
                                                        <td>{item.rir || '-'}</td>
                                                        <td>{item.getTempoText()}</td>
                                                        <td>{item.getRestTimeText()}</td>
                                                        <td className="exercise-note-cell">{item.note || '-'}</td>
                                                      </motion.tr>
                                                    ))}
                                                  </tbody>
                                                </table>
                                              </div>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                    );
                                  })
                                ) : (
                                  <div className="no-sections">
                                    <p>Chưa có section nào</p>
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Check-ins Tab */}
            {activeTab === 'checkins' && (
              <div className="tab-panel">
                <div className="tab-header">
                  <h3>Lịch sử check in</h3>
                </div>
                {isLoadingCheckIns ? (
                  <div className="loading-container">
                    <Loader2 size={32} className="loading-spinner" />
                    <p>Đang tải lịch sử check-in...</p>
                  </div>
                ) : checkIns.length === 0 ? (
                  <div className="empty-state">
                    <CheckSquare size={48} />
                    <p>Chưa có lịch sử check-in nào</p>
                  </div>
                ) : (
                  <div className="table-container">
                    <table className="detail-table">
                      <thead>
                        <tr>
                          <th>STT</th>
                          <th>Ngày</th>
                          <th>Cân nặng (kg)</th>
                          <th>Chiều cao (cm)</th>
                          <th>BMI</th>
                          <th>Số ảnh</th>
                          <th>Ghi chú</th>
                        </tr>
                      </thead>
                      <tbody>
                        {checkIns.map((checkIn, index) => (
                          <motion.tr
                            key={checkIn.id}
                            className="table-row"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            onClick={() => handleCheckInRowClick(checkIn)}
                            style={{ cursor: 'pointer' }}
                          >
                            <td>{index + 1}</td>
                            <td className="date-cell">{formatDate(checkIn.date)}</td>
                            <td className="weight-cell">{checkIn.weight || 'N/A'} kg</td>
                            <td className="height-cell">{checkIn.height || 'N/A'} cm</td>
                            <td className="bmi-cell">{checkIn.bmi ? checkIn.bmi.toFixed(1) : 'N/A'}</td>
                            <td>
                              <span className="images-badge">{checkIn.images?.length || 0} ảnh</span>
                            </td>
                            <td className="notes-cell">{checkIn.notes || '-'}</td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Meal Plans Tab */}
            {activeTab === 'meals' && (
              <div className="tab-panel">
                <div className="tab-header">
                  <h3>Thực đơn dinh dưỡng</h3>
                </div>
                {isLoadingMealPlans ? (
                  <div className="loading-container">
                    <Loader2 size={32} className="loading-spinner" />
                    <p>Đang tải thực đơn...</p>
                  </div>
                ) : mealPlans.length === 0 ? (
                  <div className="empty-state">
                    <Apple size={48} />
                    <p>Chưa có thực đơn nào</p>
                  </div>
                ) : (
                  <div className="table-container">
                    <table className="detail-table">
                      <thead>
                        <tr>
                          <th>STT</th>
                          <th>Tuần</th>
                          <th>Mô tả</th>
                          <th>Số ngày</th>
                          <th>Số bữa ăn</th>
                          <th>Tổng calories</th>
                          <th>Tổng protein</th>
                          <th>Người tạo</th>
                          <th>Ngày tạo</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mealPlans.map((plan, index) => (
                          <motion.tr
                            key={plan.id}
                            className="table-row"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <td>{index + 1}</td>
                            <td>
                              <span className="week-badge">Tuần {plan.week}</span>
                            </td>
                            <td className="description-cell">
                              {plan.description || 'Chưa có mô tả'}
                            </td>
                            <td>{plan.getDaysCount()}</td>
                            <td>{plan.getTotalMealsCount()}</td>
                            <td>
                              <div className="stat-cell">
                                <Flame size={16} />
                                {plan.getTotalCalories()} kcal
                              </div>
                            </td>
                            <td>
                              <div className="stat-cell">
                                <TrendingUp size={16} />
                                {plan.getTotalProtein()}g
                              </div>
                            </td>
                            <td>{plan.getCreatorName()}</td>
                            <td>{plan.getFormattedCreatedDate()}</td>
                            <td>
                              <div className="meal-plan-actions">
                                <motion.button
                                  className="view-detail-btn"
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/dashboard/meal-plans/${plan.id}`);
                                  }}
                                  title="Xem chi tiết"
                                >
                                  <Eye size={16} />
                                  Xem
                                </motion.button>
                                <motion.button
                                  className="btn-send-email-meal"
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedMealPlan(plan);
                                    setSelectedProgram(null);
                                    setEmailData({ client_email: client?.email || '' });
                                    setEmailType('meal');
                                    setShowSendEmailModal(true);
                                  }}
                                  title="Gửi thực đơn qua email"
                                >
                                  <Mail size={16} />
                                </motion.button>
                              </div>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseEditModal}
          >
            <motion.div
              className="modal-content client-form-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <div>
                  <h2>Chỉnh sửa thông tin học viên</h2>
                  <p className="modal-subtitle">Cập nhật thông tin học viên</p>
                </div>
                <button className="modal-close-btn" onClick={handleCloseEditModal}>
                  <X size={20} />
                </button>
              </div>

              <form className="member-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Họ tên *</label>
                  <input
                    type="text"
                    placeholder="Nhập họ tên"
                    value={formData.full_name}
                    onChange={(e) => handleInputChange('full_name', e.target.value)}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Số điện thoại *</label>
                    <input
                      type="tel"
                      placeholder="0912345678"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      placeholder="email@example.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Giới tính *</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className="form-select"
                    >
                      <option value="male">Nam</option>
                      <option value="female">Nữ</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Ngày sinh *</label>
                    <input
                      type="date"
                      value={formData.birth_date}
                      onChange={(e) => handleInputChange('birth_date', e.target.value)}
                      required
                      max={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Chiều cao (cm)</label>
                    <input
                      type="number"
                      placeholder="175"
                      min="0"
                      step="0.1"
                      value={formData.height}
                      onChange={(e) => handleInputChange('height', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Cân nặng (kg)</label>
                    <input
                      type="number"
                      placeholder="70"
                      min="0"
                      step="0.1"
                      value={formData.weight}
                      onChange={(e) => handleInputChange('weight', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Tỷ lệ mỡ cơ thể (%)</label>
                  <input
                    type="number"
                    placeholder="15.5"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.body_fat}
                    onChange={(e) => handleInputChange('body_fat', e.target.value)}
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleCloseEditModal}
                    disabled={isSubmitting}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="spinner" />
                        Đang cập nhật...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Cập nhật
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Check-in Detail Modal */}
      <AnimatePresence>
        {showCheckInModal && selectedCheckIn && (
          <motion.div
            className="checkin-image-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCheckInModal(false)}
          >
            <motion.div
              className="checkin-image-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="image-modal-header">
                <div>
                  <h2>Chi tiết check-in</h2>
                  <div className="image-modal-date">
                    <Calendar size={16} />
                    <span>{formatDate(selectedCheckIn.date)}</span>
                  </div>
                </div>
                <button className="modal-close-btn" onClick={() => setShowCheckInModal(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="image-modal-body">
                {/* Left Side - Images */}
                <div className="image-modal-left">
                  {selectedCheckIn.images && selectedCheckIn.images.length > 0 ? (
                    <>
                      {/* Main Image */}
                      <div className="image-modal-main">
                        <motion.img
                          key={selectedImageIndex}
                          src={selectedCheckIn.images[selectedImageIndex]}
                          alt={`Check in ${selectedImageIndex + 1}`}
                          className="main-image"
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3 }}
                        />
                        <div className="main-image-number">
                          Ảnh {selectedImageIndex + 1} / {selectedCheckIn.images.length}
                        </div>
                      </div>

                      {/* Thumbnail Gallery */}
                      {selectedCheckIn.images.length > 1 && (
                        <div className="image-thumbnail-gallery">
                          {selectedCheckIn.images.map((image, index) => (
                            <motion.div
                              key={index}
                              className={`thumbnail-item ${index === selectedImageIndex ? 'active' : ''}`}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.05 }}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleThumbnailClick(index)}
                            >
                              <img src={image} alt={`Thumbnail ${index + 1}`} />
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="no-images-message">
                      <ImageIcon size={48} />
                      <p>Không có ảnh check-in</p>
                    </div>
                  )}
                </div>

                {/* Right Side - Stats */}
                <div className="image-modal-right">
                  {/* Stats Cards */}
                  <div className="image-modal-stats">
                    <motion.div
                      className="stat-card weight-card"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <div className="stat-icon">
                        <Weight size={24} />
                      </div>
                      <div className="stat-content">
                        <div className="stat-label">Cân nặng</div>
                        <div className="stat-value">{selectedCheckIn.weight || 'N/A'} <span className="stat-unit">kg</span></div>
                      </div>
                    </motion.div>

                    <motion.div
                      className="stat-card height-card"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <div className="stat-icon">
                        <Ruler size={24} />
                      </div>
                      <div className="stat-content">
                        <div className="stat-label">Chiều cao</div>
                        <div className="stat-value">{selectedCheckIn.height || 'N/A'} <span className="stat-unit">cm</span></div>
                      </div>
                    </motion.div>

                    <motion.div
                      className="stat-card bmi-card"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <div className="stat-icon" style={{ color: getBMICategory(selectedCheckIn.bmi).color }}>
                        <span className="bmi-icon-text">BMI</span>
                      </div>
                      <div className="stat-content">
                        <div className="stat-label">Chỉ số BMI</div>
                        <div className="stat-value" style={{ color: getBMICategory(selectedCheckIn.bmi).color }}>
                          {selectedCheckIn.bmi ? selectedCheckIn.bmi.toFixed(1) : 'N/A'}
                        </div>
                        <div className="stat-category" style={{ color: getBMICategory(selectedCheckIn.bmi).color }}>
                          {getBMICategory(selectedCheckIn.bmi).label}
                        </div>
                      </div>
                    </motion.div>

                    {/* Additional Measurements */}
                    {(selectedCheckIn.bodyFat || selectedCheckIn.neck || selectedCheckIn.chest || selectedCheckIn.waist || selectedCheckIn.hip || selectedCheckIn.thigh) && (
                      <div className="measurements-section">
                        <h4>Chỉ số đo lường</h4>
                        <div className="measurements-grid">
                          {selectedCheckIn.bodyFat && (
                            <div className="measurement-item">
                              <span className="measurement-label">Tỷ lệ mỡ:</span>
                              <span className="measurement-value">{selectedCheckIn.bodyFat}%</span>
                            </div>
                          )}
                          {selectedCheckIn.neck && (
                            <div className="measurement-item">
                              <span className="measurement-label">Vòng cổ:</span>
                              <span className="measurement-value">{selectedCheckIn.neck} cm</span>
                            </div>
                          )}
                          {selectedCheckIn.chest && (
                            <div className="measurement-item">
                              <span className="measurement-label">Vòng ngực:</span>
                              <span className="measurement-value">{selectedCheckIn.chest} cm</span>
                            </div>
                          )}
                          {selectedCheckIn.waist && (
                            <div className="measurement-item">
                              <span className="measurement-label">Vòng eo:</span>
                              <span className="measurement-value">{selectedCheckIn.waist} cm</span>
                            </div>
                          )}
                          {selectedCheckIn.hip && (
                            <div className="measurement-item">
                              <span className="measurement-label">Vòng hông:</span>
                              <span className="measurement-value">{selectedCheckIn.hip} cm</span>
                            </div>
                          )}
                          {selectedCheckIn.thigh && (
                            <div className="measurement-item">
                              <span className="measurement-label">Vòng đùi:</span>
                              <span className="measurement-value">{selectedCheckIn.thigh} cm</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {selectedCheckIn.notes && (
                    <div className="image-modal-notes">
                      <h4>Ghi chú</h4>
                      <p>{selectedCheckIn.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Send Email Modal */}
      <AnimatePresence>
        {showSendEmailModal && (selectedProgram || selectedMealPlan) && (
          <motion.div
            className="send-email-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setShowSendEmailModal(false);
              setSelectedProgram(null);
              setSelectedMealPlan(null);
              setEmailData({ client_email: '' });
              setEmailType(null);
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
                <h2>{emailType === 'training' ? 'Gửi lịch tập qua email' : 'Gửi thực đơn qua email'}</h2>
                <button
                  className="modal-close-btn"
                  onClick={() => {
                    setShowSendEmailModal(false);
                    setSelectedProgram(null);
                    setSelectedMealPlan(null);
                    setEmailData({ client_email: '' });
                    setEmailType(null);
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="send-email-modal-body">
                <div className="send-email-info">
                  <p className="info-text">
                    {emailType === 'training' 
                      ? `Gửi lịch tập cho khách hàng: ${selectedProgram?.getClientName() || client?.fullName || ''}`
                      : `Gửi thực đơn cho khách hàng: ${selectedMealPlan?.getClientName() || client?.fullName || ''}`
                    }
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
                    setSelectedMealPlan(null);
                    setEmailData({ client_email: '' });
                    setEmailType(null);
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
                      let response;
                      if (emailType === 'training' && selectedProgram) {
                        response = await MailService.sendTrainingProgramEmail(
                          selectedProgram.id,
                          emailData.client_email.trim()
                        );
                      } else if (emailType === 'meal' && selectedMealPlan) {
                        response = await MailService.sendMealPlanEmail(
                          selectedMealPlan.id,
                          emailData.client_email.trim()
                        );
                      }

                      if (response && response.success) {
                        toast.success('Gửi email thành công!');
                        setShowSendEmailModal(false);
                        setSelectedProgram(null);
                        setSelectedMealPlan(null);
                        setEmailData({ client_email: '' });
                        setEmailType(null);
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
        )}
      </AnimatePresence>
    </div>
  );
};

export default MemberDetail;

