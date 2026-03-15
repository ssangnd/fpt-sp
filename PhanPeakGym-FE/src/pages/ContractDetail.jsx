import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Calendar,
  DollarSign,
  CreditCard,
  User,
  Package as PackageIcon,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Edit,
  Trash2,
  Phone,
  Mail,
  Clock,
  TrendingUp,
  Info,
  Receipt,
  Plus,
  X,
  Eye,
  Image as ImageIcon,
} from 'lucide-react';
import ContractService from '../services/api/ContractService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import './ContractDetail.css';

const ContractDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success: showSuccessToast, error: showErrorToast } = useToast();
  const [contract, setContract] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info'); // 'info' or 'payments'
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [paymentFormData, setPaymentFormData] = useState({
    amount: '',
    method: 'cash',
    note: '',
  });
  const [selectedPaymentImage, setSelectedPaymentImage] = useState(null);
  const [showUpdatePaymentModal, setShowUpdatePaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [updatePaymentData, setUpdatePaymentData] = useState({
    status: 'pending',
    image: null,
  });
  const [isUpdatingPayment, setIsUpdatingPayment] = useState(false);

  useEffect(() => {
    if (id) {
      loadContractDetail();
    }
  }, [id]);

  const loadContractDetail = async () => {
    setIsLoading(true);
    try {
      const response = await ContractService.getContractById(id);
      if (response.success) {
        setContract(response.data);
      }
    } catch (err) {
      console.error('Error loading contract detail:', err);
      if (err instanceof ApiError) {
        showErrorToast(err.message || 'Không thể tải thông tin hợp đồng');
      } else {
        showErrorToast('Đã xảy ra lỗi khi tải thông tin hợp đồng');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenPaymentModal = () => {
    setPaymentFormData({
      amount: '',
      method: 'cash',
      note: '',
    });
    setShowPaymentModal(true);
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setPaymentFormData({
      amount: '',
      method: 'cash',
      note: '',
    });
  };

  const handlePaymentInputChange = (field, value) => {
    setPaymentFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmitPayment = async (e) => {
    e.preventDefault();

    if (!paymentFormData.amount || parseFloat(paymentFormData.amount) <= 0) {
      showErrorToast('Vui lòng nhập số tiền hợp lệ');
      return;
    }

    setIsSubmittingPayment(true);
    try {
      const response = await ContractService.createPayment(id, {
        amount: parseFloat(paymentFormData.amount),
        method: paymentFormData.method,
        note: paymentFormData.note || null,
      });

      if (response.success) {
        showSuccessToast('Tạo giao dịch thanh toán thành công!');
        handleClosePaymentModal();
        loadContractDetail(); // Reload to get updated payments
      }
    } catch (err) {
      console.error('Error creating payment:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          showErrorToast(`${err.message}: ${detailMessages}`);
        } else {
          showErrorToast(err.message || 'Không thể tạo giao dịch thanh toán');
        }
      } else {
        showErrorToast('Đã xảy ra lỗi khi tạo giao dịch thanh toán');
      }
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const handleOpenUpdatePaymentModal = (payment) => {
    setSelectedPayment(payment);
    setUpdatePaymentData({
      status: payment.status || 'pending',
      image: null,
    });
    setShowUpdatePaymentModal(true);
  };

  const handleCloseUpdatePaymentModal = () => {
    setShowUpdatePaymentModal(false);
    setSelectedPayment(null);
    setUpdatePaymentData({
      status: 'pending',
      image: null,
    });
  };

  const handleUpdatePaymentInputChange = (field, value) => {
    setUpdatePaymentData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setUpdatePaymentData(prev => ({
        ...prev,
        image: file,
      }));
    }
  };

  const handleSubmitUpdatePayment = async (e) => {
    e.preventDefault();

    if (!selectedPayment) return;

    setIsUpdatingPayment(true);
    try {
      const response = await ContractService.updatePayment(id, selectedPayment.id, {
        status: updatePaymentData.status,
        image: updatePaymentData.image,
      });

      if (response.success) {
        showSuccessToast('Cập nhật trạng thái thanh toán thành công!');
        handleCloseUpdatePaymentModal();
        loadContractDetail(); // Reload to get updated payments
      }
    } catch (err) {
      console.error('Error updating payment:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          showErrorToast(`${err.message}: ${detailMessages}`);
        } else {
          showErrorToast(err.message || 'Không thể cập nhật trạng thái thanh toán');
        }
      } else {
        showErrorToast('Đã xảy ra lỗi khi cập nhật trạng thái thanh toán');
      }
    } finally {
      setIsUpdatingPayment(false);
    }
  };

  if (isLoading) {
    return (
      <div className="contract-detail-page">
        <div className="loading-container">
          <Loader2 size={32} className="loading-spinner" />
          <p>Đang tải thông tin hợp đồng...</p>
        </div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="contract-detail-page">
        <div className="error-container">
          <AlertCircle size={48} />
          <p>Không tìm thấy hợp đồng</p>
          <button
            className="btn-back"
            onClick={() => navigate('/dashboard/contracts')}
          >
            <ArrowLeft size={18} />
            Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  const paymentStatus = contract.getPaymentStatus();
  const totalPaid = contract.getTotalPaidAmount();
  const totalPrice = parseFloat(contract.totalPrice) || 0;
  const paidPercentage = totalPrice > 0 ? (totalPaid / totalPrice) * 100 : 0;

  return (
    <div className="contract-detail-page">
      {/* Header */}
      <motion.div
        className="contract-detail-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="header-left">
          <button
            className="back-button"
            onClick={() => navigate('/dashboard/contracts')}
          >
            <ArrowLeft size={20} />
            <span>Quay lại</span>
          </button>
          <div className="header-title-section">
            <div className="header-icon">
              <FileText size={24} />
            </div>
            <div>
              <h1 className="page-title">Chi tiết hợp đồng</h1>
              <p className="page-subtitle">Hợp đồng #{contract.id}</p>
            </div>
          </div>
        </div>
        {/* Temporarily hidden edit and delete buttons */}
        {/* <div className="header-actions">
          <button
            className="btn-edit"
            onClick={() => {
              // TODO: Navigate to edit page
            }}
          >
            <Edit size={18} />
            Chỉnh sửa
          </button>
          <button
            className="btn-delete"
            onClick={() => {
              // TODO: Show delete confirmation
            }}
          >
            <Trash2 size={18} />
            Xóa
          </button>
        </div> */}
      </motion.div>

      {/* Tabs */}
      <div className="contract-detail-tabs">
        <button
          type="button"
          className={`contract-tab ${activeTab === 'info' ? 'active' : ''}`}
          onClick={() => setActiveTab('info')}
        >
          <FileText size={18} />
          <span>Thông tin chung</span>
        </button>
        <button
          type="button"
          className={`contract-tab ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          <CreditCard size={18} />
          <span>Lịch sử thanh toán</span>
          {contract?.payments && contract.payments.length > 0 && (
            <span className="tab-badge">{contract.payments.length}</span>
          )}
        </button>
      </div>

      {/* Content */}
      <motion.div
        className="contract-detail-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        {activeTab === 'info' ? (
          <>
          {/* Payment Progress Bar - Top of Info Tab */}
          <motion.div
            className="payment-progress-section"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
          >
            <div className="payment-progress-header">
              <div className="payment-progress-title">
                <CreditCard size={20} />
                <span>Tiến độ thanh toán</span>
              </div>
              <div className="payment-progress-stats">
                <span className="payment-stat">
                  <span className="payment-stat-label">Đã thanh toán:</span>
                  <span className={`payment-stat-value ${paymentStatus}`}>
                    {contract.getFormattedPaidAmount()}
                  </span>
                </span>
                <span className="payment-stat">
                  <span className="payment-stat-label">Tổng giá trị:</span>
                  <span className="payment-stat-value total">{contract.getFormattedTotalPrice()}</span>
                </span>
              </div>
            </div>
            <div className="payment-progress-bar-large">
              <motion.div
                className={`payment-progress-fill-large ${paymentStatus}`}
                initial={{ width: 0 }}
                animate={{ width: `${paidPercentage}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
            <div className="payment-progress-footer">
              <span className={`payment-status-badge-large ${paymentStatus}`}>
                {contract.getPaymentStatusText()}
              </span>
              <span className="payment-percentage-large">{Math.round(paidPercentage)}%</span>
            </div>
          </motion.div>

          {/* Compact Info Grid */}
          <div className="contract-info-compact">
            {/* Combined Info Section */}
            <motion.div
              className="info-section-compact"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.3 }}
            >
              <div className="info-compact-grid">
                {/* Client Info */}
                <div className="info-compact-column">
                  <h3 className="info-compact-title">
                    <User size={18} />
                    Học viên
                  </h3>
                  <div className="info-compact-items">
                    <div className="info-compact-item">
                      <span className="info-compact-label">Tên</span>
                      <span className="info-compact-value">{contract.getClientName()}</span>
                    </div>
                    {contract.client?.phone && (
                      <div className="info-compact-item">
                        <span className="info-compact-label">SĐT</span>
                        <span className="info-compact-value">{contract.client.phone}</span>
                      </div>
                    )}
                    {contract.client?.email && (
                      <div className="info-compact-item">
                        <span className="info-compact-label">Email</span>
                        <span className="info-compact-value">{contract.client.email}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Package Info */}
                <div className="info-compact-column">
                  <h3 className="info-compact-title">
                    <PackageIcon size={18} />
                    Gói dịch vụ
                  </h3>
                  <div className="info-compact-items">
                    <div className="info-compact-item">
                      <span className="info-compact-label">Tên gói</span>
                      <span className="info-compact-value">{contract.getPackageName()}</span>
                    </div>
                    {contract.package && (
                      <>
                        <div className="info-compact-item">
                          <span className="info-compact-label">Thời hạn</span>
                          <span className="info-compact-value">{contract.package.getDurationText()}</span>
                        </div>
                        <div className="info-compact-item">
                          <span className="info-compact-label">Giá gói</span>
                          <span className="info-compact-value highlight">{contract.package.getFormattedPrice()}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Contract Dates */}
                <div className="info-compact-column">
                  <div className="info-compact-title-with-status">
                    <h3 className="info-compact-title">
                      <Calendar size={18} />
                      Thời gian
                    </h3>
                    <div className={`status-badge-inline contract-status ${contract.getContractStatus()}`}>
                      {contract.isActive() ? <CheckCircle size={14} /> : <XCircle size={14} />}
                      <span>{contract.getContractStatusText()}</span>
                    </div>
                  </div>
                  <div className="info-compact-items">
                    <div className="info-compact-item">
                      <span className="info-compact-label">Bắt đầu</span>
                      <span className="info-compact-value">{contract.getFormattedStartDate()}</span>
                    </div>
                    <div className="info-compact-item">
                      <span className="info-compact-label">Kết thúc</span>
                      <span className="info-compact-value">{contract.getFormattedEndDate()}</span>
                    </div>
                    {contract.paymentMethod && (
                      <div className="info-compact-item">
                        <span className="info-compact-label">Phương thức</span>
                        <span className="info-compact-value">{contract.getPaymentMethodText()}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          </>
        ) : (
          /* Payments History Tab */
          <motion.div
            className="payments-tab-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {contract.payments && contract.payments.length > 0 ? (
              <div className="payments-section">
            <div className="section-header-with-badge">
              <h2 className="section-title">
                <div className="section-title-icon">
                  <CreditCard size={20} />
                </div>
                <span>Lịch sử thanh toán</span>
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span className="section-badge">{contract.payments.length} giao dịch</span>
                <motion.button
                  className="create-payment-btn"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleOpenPaymentModal}
                >
                  <Plus size={18} />
                  Tạo giao dịch
                </motion.button>
              </div>
            </div>
            <div className="payments-table-container">
              <table className="payments-table">
                <thead>
                  <tr>
                    <th>Ngày thanh toán</th>
                    <th>Số tiền</th>
                    <th>Phương thức</th>
                    <th>Trạng thái</th>
                    <th>Hình ảnh</th>
                    <th>Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {contract.payments
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .map((payment, index) => (
                      <motion.tr
                        key={payment.id || index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.65 + index * 0.05 }}
                        className="payment-row"
                      >
                        <td className="payment-date-cell">
                          <div className="payment-date-wrapper">
                            <Calendar size={14} />
                            <span>
                              {new Date(payment.date).toLocaleDateString('vi-VN', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </td>
                        <td className="payment-amount">
                          <div className="payment-amount-wrapper">
                            <DollarSign size={14} />
                            <span>
                              {new Intl.NumberFormat('vi-VN', {
                                style: 'currency',
                                currency: 'VND',
                              }).format(parseFloat(payment.amount) || 0)}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={`payment-method-badge ${payment.method}`}>
                            {payment.method === 'cash' ? 'Tiền mặt' :
                             payment.method === 'card' ? 'Thẻ' :
                             payment.method === 'bank_transfer' ? 'Chuyển khoản' :
                             payment.method || '-'}
                          </span>
                        </td>
                        <td className="payment-status-cell" onClick={(e) => e.stopPropagation()}>
                          <div className="payment-status-wrapper">
                            <span className={`payment-status-badge ${payment.status || 'pending'}`}>
                              {payment.status === 'completed' ? 'Hoàn thành' :
                               payment.status === 'pending' ? 'Đang chờ' :
                               payment.status === 'cancelled' ? 'Đã hủy' :
                               'Đang chờ'}
                            </span>
                            <motion.button
                              className="btn-update-payment-status"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPayment(payment);
                                setUpdatePaymentData({
                                  status: payment.status || 'pending',
                                  image: null,
                                });
                                setShowUpdatePaymentModal(true);
                              }}
                              title="Cập nhật trạng thái"
                            >
                              <Edit size={14} />
                            </motion.button>
                          </div>
                        </td>
                        <td className="payment-image-cell">
                          {payment.image ? (
                            <motion.button
                              className="payment-image-btn"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => setSelectedPaymentImage(payment.image)}
                            >
                              <ImageIcon size={18} />
                              Xem ảnh
                            </motion.button>
                          ) : (
                            <span className="no-image">-</span>
                          )}
                        </td>
                        <td className="payment-note-cell">{payment.note || <span className="no-note">-</span>}</td>
                      </motion.tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="no-payments">
            <CreditCard size={48} />
            <p>Chưa có lịch sử thanh toán</p>
            <p className="no-payments-hint">Các giao dịch thanh toán sẽ hiển thị ở đây</p>
            <motion.button
              className="create-payment-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleOpenPaymentModal}
              style={{ marginTop: '1.5rem' }}
            >
              <Plus size={18} />
              Tạo giao dịch
            </motion.button>
          </div>
        )}
          </motion.div>
        )}

      {/* Create Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClosePaymentModal}
          >
            <motion.div
              className="modal-content payment-form-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>Tạo giao dịch thanh toán</h2>
                <button
                  className="modal-close-btn"
                  onClick={handleClosePaymentModal}
                  disabled={isSubmittingPayment}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmitPayment} className="payment-form">
                <div className="form-group">
                  <label htmlFor="payment-amount">
                    <DollarSign size={18} />
                    Số tiền (VND) *
                  </label>
                  <input
                    type="number"
                    id="payment-amount"
                    value={paymentFormData.amount}
                    onChange={(e) => handlePaymentInputChange('amount', e.target.value)}
                    className="form-input"
                    placeholder="Nhập số tiền"
                    min="0"
                    step="1000"
                    required
                    disabled={isSubmittingPayment}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="payment-method">
                    <CreditCard size={18} />
                    Phương thức thanh toán *
                  </label>
                  <select
                    id="payment-method"
                    value={paymentFormData.method}
                    onChange={(e) => handlePaymentInputChange('method', e.target.value)}
                    className="form-input"
                    required
                    disabled={isSubmittingPayment}
                  >
                    <option value="cash">Tiền mặt</option>
                    <option value="bank_transfer">Chuyển khoản</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="payment-note">
                    <FileText size={18} />
                    Ghi chú
                  </label>
                  <textarea
                    id="payment-note"
                    value={paymentFormData.note}
                    onChange={(e) => handlePaymentInputChange('note', e.target.value)}
                    className="form-input"
                    rows="3"
                    placeholder="Nhập ghi chú (tùy chọn)"
                    disabled={isSubmittingPayment}
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleClosePaymentModal}
                    disabled={isSubmittingPayment}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={isSubmittingPayment}
                  >
                    {isSubmittingPayment ? (
                      <>
                        <Loader2 size={18} className="spinner" />
                        Đang tạo...
                      </>
                    ) : (
                      <>
                        <Plus size={18} />
                        Tạo giao dịch
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Image Modal */}
      <AnimatePresence>
        {selectedPaymentImage && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPaymentImage(null)}
          >
            <motion.div
              className="image-modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="image-modal-header">
                <h3>Hình ảnh thanh toán</h3>
                <button
                  className="modal-close-btn"
                  onClick={() => setSelectedPaymentImage(null)}
                >
                  <X size={20} />
                </button>
              </div>
              <div className="image-modal-body">
                <img
                  src={selectedPaymentImage}
                  alt="Payment receipt"
                  className="payment-image-preview"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Update Payment Status Modal */}
      <AnimatePresence>
        {showUpdatePaymentModal && selectedPayment && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseUpdatePaymentModal}
          >
            <motion.div
              className="modal-content payment-form-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2>Cập nhật trạng thái thanh toán</h2>
                <button
                  className="modal-close-btn"
                  onClick={handleCloseUpdatePaymentModal}
                  disabled={isUpdatingPayment}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmitUpdatePayment} className="payment-form">
                <div className="form-group">
                  <label htmlFor="update-payment-status">
                    <CheckCircle size={18} />
                    Trạng thái *
                  </label>
                  <select
                    id="update-payment-status"
                    value={updatePaymentData.status}
                    onChange={(e) => handleUpdatePaymentInputChange('status', e.target.value)}
                    className="form-input"
                    required
                    disabled={isUpdatingPayment}
                  >
                    <option value="pending">Đang chờ</option>
                    <option value="completed">Hoàn thành</option>
                    <option value="cancelled">Đã hủy</option>
                  </select>
                </div>

                {updatePaymentData.status === 'completed' && (
                  <div className="form-group">
                    <label htmlFor="update-payment-image">
                      <ImageIcon size={18} />
                      Hình ảnh (tùy chọn)
                    </label>
                    <input
                      type="file"
                      id="update-payment-image"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="form-input"
                      disabled={isUpdatingPayment}
                    />
                    {updatePaymentData.image && (
                      <div className="image-preview">
                        <p className="image-preview-text">Đã chọn: {updatePaymentData.image.name}</p>
                      </div>
                    )}
                  </div>
                )}

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleCloseUpdatePaymentModal}
                    disabled={isUpdatingPayment}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={isUpdatingPayment}
                  >
                    {isUpdatingPayment ? (
                      <>
                        <Loader2 size={18} className="spinner" />
                        Đang cập nhật...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={18} />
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

        {/* Note */}
        {contract.note && (
          <motion.div
            className="note-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.3 }}
          >
            <h2 className="section-title">
              <div className="section-title-icon">
                <FileText size={20} />
              </div>
              <span>Ghi chú</span>
            </h2>
            <div className="note-content">
              <Info size={16} className="note-icon" />
              <p>{contract.note}</p>
            </div>
          </motion.div>
        )}

        {/* Creator Info */}
        {contract.createdByUser && (
          <motion.div
            className="creator-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.3 }}
          >
            <div className="creator-info-wrapper">
              <User size={16} className="creator-icon" />
              <div className="creator-info">
                <span className="creator-label">Người tạo</span>
                <span className="creator-name">{contract.getCreatorName()}</span>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default ContractDetail;

