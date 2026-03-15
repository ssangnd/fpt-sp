import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Plus, 
  Calendar,
  Apple,
  Flame,
  TrendingUp,
  Loader2,
  X,
  User,
  FileText,
  Mail
} from 'lucide-react';
import MealPlanService from '../services/api/MealPlanService';
import ClientService from '../services/api/ClientService';
import AuthService from '../services/api/AuthService';
import MailService from '../services/api/MailService';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import './MealPlans.css';

const MealPlans = () => {
  useDocumentTitle('Thực đơn');
  const navigate = useNavigate();
  const [mealPlans, setMealPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [clients, setClients] = useState([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    client_id: '',
    week: 1,
    description: '',
  });
  const [showSendEmailModal, setShowSendEmailModal] = useState(false);
  const [selectedMealPlan, setSelectedMealPlan] = useState(null);
  const [emailData, setEmailData] = useState({ client_email: '' });
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const { success: showSuccessToast, error: showErrorToast } = useToast();

  useEffect(() => {
    fetchMealPlans();
  }, []);

  useEffect(() => {
    if (showCreateModal) {
      loadClients();
    }
  }, [showCreateModal]);

  const fetchMealPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await MealPlanService.getMealPlans();
      if (response.success) {
        setMealPlans(response.data);
      }
    } catch (err) {
      const errorMessage = err.message || 'Không thể tải danh sách thực đơn';
      setError(errorMessage);
      showErrorToast(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (planId) => {
    navigate(`/dashboard/meal-plans/${planId}`);
  };

  const loadClients = async () => {
    setLoadingClients(true);
    try {
      const response = await ClientService.getClients();
      if (response.success) {
        setClients(response.data || []);
      }
    } catch (err) {
      console.error('Error loading clients:', err);
      showErrorToast('Không thể tải danh sách khách hàng');
    } finally {
      setLoadingClients(false);
    }
  };

  const handleOpenCreateModal = () => {
    setFormData({
      client_id: '',
      week: 1,
      description: '',
    });
    setShowCreateModal(true);
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setFormData({
      client_id: '',
      week: 1,
      description: '',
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
    
    if (!formData.client_id) {
      showErrorToast('Vui lòng chọn khách hàng');
      return;
    }

    setIsSubmitting(true);
    try {
      const currentUser = AuthService.getCurrentUser();
      const submitData = {
        client_id: parseInt(formData.client_id),
        created_by: currentUser?.id || 1,
        week: parseInt(formData.week) || 1,
        description: formData.description || '',
      };

      const response = await MealPlanService.createMealPlan(submitData);

      if (response.success) {
        showSuccessToast('Tạo thực đơn thành công!');
        handleCloseCreateModal();
        // Navigate to add meal items page
        navigate(`/dashboard/meal-plans/${response.data.id}/add-items`);
      }
    } catch (err) {
      console.error('Error creating meal plan:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          showErrorToast(`${err.message}: ${detailMessages}`);
        } else {
          showErrorToast(err.message || 'Không thể tạo thực đơn');
        }
      } else {
        showErrorToast('Đã xảy ra lỗi khi tạo thực đơn');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredMealPlans = mealPlans.filter(plan => 
    plan.getClientName().toLowerCase().includes(searchTerm.toLowerCase()) ||
    plan.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="meal-plans-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div>
          <h1 className="page-title">Quản lý thực đơn dinh dưỡng</h1>
          <p className="page-subtitle">Theo dõi và quản lý thực đơn ăn uống của khách hàng</p>
        </div>
        <button 
          className="create-meal-plan-btn"
          onClick={handleOpenCreateModal}
        >
          <Plus size={20} />
          Tạo thực đơn
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="meal-plans-filters"
      >
        <div className="search-box">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Tìm kiếm khách hàng hoặc mô tả..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="meal-plans-container"
      >
        {loading ? (
          <div className="meal-plans-loading">
            <Loader2 size={32} className="spinner" />
            <p>Đang tải dữ liệu...</p>
          </div>
        ) : error ? (
          <div className="meal-plans-error">
            <p>{error}</p>
            <button onClick={fetchMealPlans} className="retry-button">
              Thử lại
            </button>
          </div>
        ) : filteredMealPlans.length === 0 ? (
          <div className="empty-state">
            <Apple size={48} />
            <p>Chưa có thực đơn nào</p>
          </div>
        ) : (
          <div className="meal-plans-table-container">
            <table className="meal-plans-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Khách hàng</th>
                  <th>Mô tả</th>
                  <th>Tuần</th>
                  <th>Số ngày</th>
                  <th>Số bữa ăn</th>
                  <th>Tổng calories</th>
                  <th>Tổng protein</th>
                  <th>Người tạo</th>
                  <th>Ngày tạo</th>
                  <th>Gửi email</th>
                </tr>
              </thead>
              <tbody>
                {filteredMealPlans.map((plan, index) => (
                  <motion.tr
                    key={plan.id}
                    className="meal-plan-row"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td>{index + 1}</td>
                    <td>
                      <div className="client-cell">
                        <div className="client-avatar">
                          {plan.client?.avatar ? (
                            <img src={plan.client.avatar} alt={plan.getClientName()} onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }} />
                          ) : null}
                          <span style={{ display: plan.client?.avatar ? 'none' : 'flex' }}>
                            {plan.getClientName().charAt(plan.getClientName().length - 1)}
                          </span>
                          {plan.client?.avatar && (
                            <div className="avatar-zoom-overlay">
                              <img src={plan.client.avatar} alt={plan.getClientName()} />
                            </div>
                          )}
                        </div>
                        <span>{plan.getClientName()}</span>
                      </div>
                    </td>
                    <td className="description-cell">
                      {plan.description || 'Chưa có mô tả'}
                    </td>
                    <td>
                      <div className="week-badge">Tuần {plan.week}</div>
                    </td>
                    <td>
                      <div className="stat-cell">
                        <Apple size={16} />
                        <span>{plan.getDaysCount()}</span>
                      </div>
                    </td>
                    <td>{plan.getTotalMealsCount()}</td>
                    <td>
                      <div className="stat-cell">
                        <Flame size={16} />
                        <span>{plan.getTotalCalories()} kcal</span>
                      </div>
                    </td>
                    <td>
                      <div className="stat-cell">
                        <TrendingUp size={16} />
                        <span>{plan.getTotalProtein()}g</span>
                      </div>
                    </td>
                    <td>{plan.getCreatorName()}</td>
                    <td>{plan.getFormattedCreatedDate()}</td>
                    <td className="meal-plan-actions-cell" onClick={(e) => e.stopPropagation()}>
                      <div className="meal-plan-actions">
                        <motion.button
                          className="btn-view-meal-plan-table"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewDetail(plan.id);
                          }}
                          title="Xem chi tiết"
                        >
                          <FileText size={18} />
                        </motion.button>
                        <motion.button
                          className="btn-send-email-table"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            const clientEmail = plan.client?.email || '';
                            setEmailData({ client_email: clientEmail });
                            setSelectedMealPlan(plan);
                            setShowSendEmailModal(true);
                          }}
                          title="Gửi thực đơn qua email"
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

      {/* Create Meal Plan Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseCreateModal}
          >
            <motion.div
              className="modal-content meal-plan-form-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>Tạo thực đơn mới</h2>
                <button
                  className="modal-close-btn"
                  onClick={handleCloseCreateModal}
                  disabled={isSubmitting}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="meal-plan-form">
                <div className="form-group">
                  <label htmlFor="client_id">
                    <User size={18} />
                    Khách hàng *
                  </label>
                  <select
                    id="client_id"
                    value={formData.client_id}
                    onChange={(e) => handleInputChange('client_id', e.target.value)}
                    required
                    className="form-input"
                    disabled={loadingClients || isSubmitting}
                  >
                    <option value="">Chọn khách hàng</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.fullName || 'Unknown'} - {client.phone || 'N/A'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="week">
                    <Calendar size={18} />
                    Tuần *
                  </label>
                  <input
                    type="number"
                    id="week"
                    value={formData.week}
                    onChange={(e) => handleInputChange('week', e.target.value)}
                    required
                    min="1"
                    className="form-input"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="description">
                    <FileText size={18} />
                    Mô tả
                  </label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="form-input"
                    rows="4"
                    placeholder="Nhập mô tả cho thực đơn..."
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleCloseCreateModal}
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
                        Đang tạo...
                      </>
                    ) : (
                      <>
                        <Plus size={18} />
                        Tạo thực đơn
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Send Email Modal */}
      {showSendEmailModal && selectedMealPlan && (
        <AnimatePresence>
          <motion.div
            className="send-email-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setShowSendEmailModal(false);
              setSelectedMealPlan(null);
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
                <h2>Gửi thực đơn qua email</h2>
                <button
                  className="modal-close-btn"
                  onClick={() => {
                    setShowSendEmailModal(false);
                    setSelectedMealPlan(null);
                    setEmailData({ client_email: '' });
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="send-email-modal-body">
                <div className="send-email-info">
                  <p className="info-text">
                    Gửi thực đơn cho khách hàng: <strong>{selectedMealPlan.getClientName()}</strong>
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
                    setSelectedMealPlan(null);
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
                      showErrorToast('Vui lòng nhập email');
                      return;
                    }

                    // Validate email format
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(emailData.client_email.trim())) {
                      showErrorToast('Email không hợp lệ');
                      return;
                    }

                    setIsSendingEmail(true);
                    try {
                      const response = await MailService.sendMealPlanEmail(
                        selectedMealPlan.id,
                        emailData.client_email.trim()
                      );

                      if (response.success) {
                        showSuccessToast('Gửi email thành công!');
                        setShowSendEmailModal(false);
                        setSelectedMealPlan(null);
                        setEmailData({ client_email: '' });
                      }
                    } catch (err) {
                      console.error('Error sending email:', err);
                      if (err instanceof ApiError) {
                        showErrorToast(err.message || 'Không thể gửi email');
                      } else {
                        showErrorToast('Đã xảy ra lỗi khi gửi email');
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

export default MealPlans;
