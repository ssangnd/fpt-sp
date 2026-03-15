import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, FileText, Calendar, DollarSign, CheckCircle, XCircle, Edit, Eye, Trash2, CreditCard, Loader2, Search, X, Save, User, Package as PackageIcon } from 'lucide-react';
import ContractService from '../services/api/ContractService';
import ClientService from '../services/api/ClientService';
import PackageService from '../services/api/PackageService';
import AuthService from '../services/api/AuthService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import './Contracts.css';

const Contracts = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [contracts, setContracts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Create contract modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clients, setClients] = useState([]);
  const [packages, setPackages] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [formData, setFormData] = useState({
    client_id: '',
    package_id: '',
    start_date: '',
    end_date: '',
    total_price: '',
    payment_status: 'pending',
    payment_method: 'cash',
    note: '',
  });

  useEffect(() => {
    loadContracts();
  }, []);

  useEffect(() => {
    if (showCreateModal) {
      loadFormOptions();
    }
  }, [showCreateModal]);

  const loadContracts = async () => {
    setIsLoading(true);
    try {
      const response = await ContractService.getContracts();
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
      setIsLoading(false);
    }
  };

  const loadFormOptions = async () => {
    setIsLoadingOptions(true);
    try {
      const [clientsResponse, packagesResponse] = await Promise.all([
        ClientService.getClients(),
        PackageService.getPackages(),
      ]);

      if (clientsResponse.success) {
        setClients(clientsResponse.data || []);
      }

      if (packagesResponse.success) {
        setPackages(packagesResponse.data || []);
      }
    } catch (err) {
      console.error('Error loading form options:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải dữ liệu form');
      } else {
        toast.error('Đã xảy ra lỗi khi tải dữ liệu form');
      }
    } finally {
      setIsLoadingOptions(false);
    }
  };

  const handleOpenCreateModal = () => {
    setFormData({
      client_id: '',
      package_id: '',
      start_date: '',
      end_date: '',
      total_price: '',
      payment_status: 'pending',
      payment_method: 'cash',
      note: '',
    });
    setShowCreateModal(true);
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setFormData({
      client_id: '',
      package_id: '',
      start_date: '',
      end_date: '',
      total_price: '',
      payment_status: 'pending',
      payment_method: 'cash',
      note: '',
    });
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));

    // Auto-calculate end_date based on package duration
    if (field === 'package_id' && value) {
      const selectedPackage = packages.find(pkg => pkg.id === parseInt(value));
      if (selectedPackage && formData.start_date) {
        const startDate = new Date(formData.start_date);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + selectedPackage.durationDays);
        setFormData(prev => ({
          ...prev,
          end_date: endDate.toISOString().split('T')[0],
        }));
      }
    }

    // Auto-calculate end_date when start_date changes
    if (field === 'start_date' && value && formData.package_id) {
      const selectedPackage = packages.find(pkg => pkg.id === parseInt(formData.package_id));
      if (selectedPackage) {
        const startDate = new Date(value);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + selectedPackage.durationDays);
        setFormData(prev => ({
          ...prev,
          end_date: endDate.toISOString().split('T')[0],
        }));
      }
    }

    // Auto-fill total_price from package
    if (field === 'package_id' && value) {
      const selectedPackage = packages.find(pkg => pkg.id === parseInt(value));
      if (selectedPackage) {
        setFormData(prev => ({
          ...prev,
          total_price: selectedPackage.price || '',
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validation
      if (!formData.client_id) {
        toast.error('Vui lòng chọn học viên');
        setIsSubmitting(false);
        return;
      }

      if (!formData.package_id) {
        toast.error('Vui lòng chọn gói dịch vụ');
        setIsSubmitting(false);
        return;
      }

      if (!formData.start_date) {
        toast.error('Vui lòng chọn ngày bắt đầu');
        setIsSubmitting(false);
        return;
      }

      if (!formData.end_date) {
        toast.error('Vui lòng chọn ngày kết thúc');
        setIsSubmitting(false);
        return;
      }

      if (!formData.total_price || parseFloat(formData.total_price) <= 0) {
        toast.error('Vui lòng nhập giá trị hợp đồng hợp lệ');
        setIsSubmitting(false);
        return;
      }

      // Get current user ID
      const currentUser = AuthService.getCurrentUser();
      if (!currentUser || !currentUser.id) {
        toast.error('Không thể lấy thông tin người dùng');
        setIsSubmitting(false);
        return;
      }
      const createdBy = currentUser.id;

      const contractData = {
        client_id: parseInt(formData.client_id),
        package_id: parseInt(formData.package_id),
        start_date: formData.start_date,
        end_date: formData.end_date,
        total_price: parseFloat(formData.total_price),
        payment_status: formData.payment_status,
        payment_method: formData.payment_method,
        created_by: createdBy,
        note: formData.note || null,
      };

      const response = await ContractService.createContract(contractData);

      if (response.success) {
        toast.success('Tạo hợp đồng thành công!');
        handleCloseCreateModal();
        await loadContracts();
      }
    } catch (err) {
      console.error('Error creating contract:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          toast.error(`${err.message}: ${detailMessages}`);
        } else {
          toast.error(err.message || 'Không thể tạo hợp đồng');
        }
      } else {
        toast.error('Đã xảy ra lỗi khi tạo hợp đồng');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter contracts
  const filteredContracts = contracts.filter(contract => {
    // Status filter
    if (filter === 'active' && !contract.isActive()) return false;
    if (filter === 'expired' && contract.isActive()) return false;

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const clientName = contract.getClientName().toLowerCase();
      const packageName = contract.getPackageName().toLowerCase();
      return clientName.includes(searchLower) || packageName.includes(searchLower);
    }

    return true;
  });

  // Calculate stats
  const totalContracts = contracts.length;
  const activeContracts = contracts.filter(c => c.isActive()).length;
  const expiredContracts = contracts.filter(c => !c.isActive()).length;
  
  const totalPaid = contracts.reduce((sum, c) => sum + c.getTotalPaidAmount(), 0);
  const totalPrice = contracts.reduce((sum, c) => sum + (parseFloat(c.totalPrice) || 0), 0);
  
  const paidContracts = contracts.filter(c => c.getPaymentStatus() === 'paid').length;
  const partialContracts = contracts.filter(c => c.getPaymentStatus() === 'partial').length;
  const pendingContracts = contracts.filter(c => c.getPaymentStatus() === 'pending').length;

  const stats = [
    { 
      label: 'Tổng hợp đồng', 
      value: totalContracts, 
      icon: FileText 
    },
    { 
      label: 'Đang hoạt động', 
      value: activeContracts, 
      icon: CheckCircle 
    },
    { 
      label: 'Đã hết hạn', 
      value: expiredContracts, 
      icon: XCircle 
    },
    { 
      label: 'Đã thanh toán', 
      value: `${(totalPaid / 1000000).toFixed(1)}M`, 
      icon: CreditCard, 
      color: '#22c55e' 
    },
    { 
      label: 'Tổng doanh thu', 
      value: `${(totalPrice / 1000000).toFixed(1)}M`, 
      icon: DollarSign 
    },
  ];

  if (isLoading) {
    return (
      <div className="contracts-page">
        <div className="loading-container">
          <Loader2 size={32} className="loading-spinner" />
          <p>Đang tải danh sách hợp đồng...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="contracts-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div>
          <h1 className="page-title">Quản lý hợp đồng</h1>
          <p className="page-subtitle">Theo dõi và quản lý các hợp đồng của học viên</p>
        </div>
        <motion.button
          className="btn-primary"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleOpenCreateModal}
        >
          <Plus size={20} />
          Tạo hợp đồng mới
        </motion.button>
      </motion.div>

      <div className="contracts-stats">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            className="contract-stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            whileHover={{ y: -5, boxShadow: '0 10px 25px rgba(0,0,0,0.15)' }}
          >
            <div className="contract-stat-icon" style={stat.color ? { backgroundColor: `${stat.color}20`, color: stat.color } : {}}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="contract-stat-label">{stat.label}</p>
              <h3 className="contract-stat-value">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="contracts-filters-section"
      >
        <div className="contracts-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên học viên hoặc gói dịch vụ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="contracts-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Tất cả
          </button>
          <button
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Đang hoạt động
          </button>
          <button
            className={`filter-btn ${filter === 'expired' ? 'active' : ''}`}
            onClick={() => setFilter('expired')}
          >
            Đã hết hạn
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="contracts-table-container"
      >
        {filteredContracts.length === 0 ? (
          <div className="no-contracts">
            <FileText size={48} />
            <p>Không tìm thấy hợp đồng nào</p>
          </div>
        ) : (
          <table className="contracts-table">
            <thead>
              <tr>
                <th>Học viên</th>
                <th>Loại hợp đồng</th>
                <th>Ngày bắt đầu</th>
                <th>Ngày kết thúc</th>
                <th>Giá trị</th>
                <th>Đã thanh toán</th>
                <th>Trạng thái thanh toán</th>
                <th>Trạng thái hợp đồng</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredContracts.map((contract, index) => {
                const paidAmount = contract.getTotalPaidAmount();
                const totalPrice = parseFloat(contract.totalPrice) || 0;
                const paidPercentage = totalPrice > 0 ? (paidAmount / totalPrice) * 100 : 0;

                return (
                  <motion.tr
                    key={contract.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="contract-table-row"
                  >
                    <td>
                      <div className="contract-member-cell">
                        <div className="contract-avatar-small">
                          {contract.client?.avatar ? (
                            <img 
                              src={contract.client.avatar} 
                              alt={contract.getClientName()}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                const fallback = e.target.nextElementSibling;
                                if (fallback) fallback.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <span style={{ display: contract.client?.avatar ? 'none' : 'flex' }}>
                            {contract.getClientName().charAt(0).toUpperCase()}
                          </span>
                          {contract.client?.avatar && (
                            <div className="avatar-zoom-overlay">
                              <img src={contract.client.avatar} alt={contract.getClientName()} />
                            </div>
                          )}
                        </div>
                        <span className="contract-member-name">{contract.getClientName()}</span>
                      </div>
                    </td>
                    <td>
                      <span className="contract-type-text">{contract.getPackageName()}</span>
                    </td>
                    <td>
                      <div className="contract-date-cell">
                        <Calendar size={14} />
                        <span>{contract.getFormattedStartDate()}</span>
                      </div>
                    </td>
                    <td>
                      <div className="contract-date-cell">
                        <Calendar size={14} />
                        <span>{contract.getFormattedEndDate()}</span>
                      </div>
                    </td>
                    <td>
                      <div className="contract-price-cell">
                        <DollarSign size={14} />
                        <span className="contract-price">{contract.getFormattedTotalPrice()}</span>
                      </div>
                    </td>
                    <td>
                      <div className="contract-paid-cell">
                        <div className="contract-paid-amount">
                          <CreditCard size={14} />
                          <span className={contract.getPaymentStatus() === 'paid' ? 'paid-full' : contract.getPaymentStatus() === 'partial' ? 'paid-partial' : 'paid-unpaid'}>
                            {contract.getFormattedPaidAmount()}
                          </span>
                        </div>
                        {contract.getPaymentStatus() === 'partial' && (
                          <div className="contract-paid-progress">
                            <div className="contract-paid-progress-bar">
                              <motion.div
                                className="contract-paid-progress-fill"
                                initial={{ width: 0 }}
                                animate={{ width: `${paidPercentage}%` }}
                                transition={{ duration: 0.5 }}
                              />
                            </div>
                            <span className="contract-paid-percentage">
                              {Math.round(paidPercentage)}%
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`contract-paid-status-badge ${contract.getPaymentStatusBadgeClass()}`}>
                        {contract.getPaymentStatusText()}
                      </span>
                    </td>
                    <td>
                      <span className={`contract-status-badge ${contract.getContractStatus()}`}>
                        {contract.getContractStatusText()}
                      </span>
                    </td>
                    <td>
                      <div className="contract-action-buttons">
                        <button
                          className="contract-action-btn view-btn"
                          title="Xem chi tiết"
                          onClick={() => navigate(`/dashboard/contracts/${contract.id}`)}
                        >
                          <Eye size={16} />
                        </button>
                        <button className="contract-action-btn contract-row-edit-btn" title="Chỉnh sửa">
                          <Edit size={16} />
                        </button>
                        <button className="contract-action-btn delete-btn" title="Xóa">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        )}
      </motion.div>

      {/* Create Contract Modal */}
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
              className="modal-content create-contract-modal"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <div className="modal-header-left">
                  <div className="modal-icon">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h2>Tạo hợp đồng mới</h2>
                    <p>Điền thông tin để tạo hợp đồng mới</p>
                  </div>
                </div>
                <button
                  className="modal-close-btn"
                  onClick={handleCloseCreateModal}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="create-contract-form">
                <div className="form-grid">
                  <div className="form-group">
                    <label>
                      <User size={16} />
                      Học viên *
                    </label>
                    <select
                      value={formData.client_id}
                      onChange={(e) => handleInputChange('client_id', e.target.value)}
                      required
                      className="form-input"
                      disabled={isLoadingOptions}
                    >
                      <option value="">Chọn học viên</option>
                      {clients.map(client => (
                        <option key={client.id} value={client.id}>
                          {client.fullName} - {client.phone}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>
                      <PackageIcon size={16} />
                      Gói dịch vụ *
                    </label>
                    <select
                      value={formData.package_id}
                      onChange={(e) => handleInputChange('package_id', e.target.value)}
                      required
                      className="form-input"
                      disabled={isLoadingOptions}
                    >
                      <option value="">Chọn gói dịch vụ</option>
                      {packages.map(pkg => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.name} - {pkg.getFormattedPrice()} ({pkg.getDurationText()})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>
                      <Calendar size={16} />
                      Ngày bắt đầu *
                    </label>
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => handleInputChange('start_date', e.target.value)}
                      required
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Calendar size={16} />
                      Ngày kết thúc *
                    </label>
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => handleInputChange('end_date', e.target.value)}
                      required
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <DollarSign size={16} />
                      Tổng giá trị (VNĐ) *
                    </label>
                    <input
                      type="number"
                      value={formData.total_price}
                      onChange={(e) => handleInputChange('total_price', e.target.value)}
                      required
                      min="0"
                      step="1000"
                      className="form-input"
                      placeholder="Nhập giá trị hợp đồng"
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <CreditCard size={16} />
                      Trạng thái thanh toán *
                    </label>
                    <select
                      value={formData.payment_status}
                      onChange={(e) => handleInputChange('payment_status', e.target.value)}
                      required
                      className="form-input"
                    >
                      <option value="pending">Chưa thanh toán</option>
                      <option value="partial">Thanh toán một phần</option>
                      <option value="paid">Đã thanh toán</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>
                      <CreditCard size={16} />
                      Phương thức thanh toán *
                    </label>
                    <select
                      value={formData.payment_method}
                      onChange={(e) => handleInputChange('payment_method', e.target.value)}
                      required
                      className="form-input"
                    >
                      <option value="cash">Tiền mặt</option>
                      <option value="card">Thẻ</option>
                      <option value="bank_transfer">Chuyển khoản</option>
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <label>
                      <FileText size={16} />
                      Ghi chú
                    </label>
                    <textarea
                      value={formData.note}
                      onChange={(e) => handleInputChange('note', e.target.value)}
                      className="form-input"
                      rows="3"
                      placeholder="Nhập ghi chú (tùy chọn)"
                    />
                  </div>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={handleCloseCreateModal}
                    disabled={isSubmitting}
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="btn-submit"
                    disabled={isSubmitting || isLoadingOptions}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={18} className="spinner" />
                        Đang tạo...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Tạo hợp đồng
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Contracts;
