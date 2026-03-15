import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, Eye, Loader2, User, X, Save } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ClientService from '../services/api/ClientService';
import { ApiError } from '../services/api/ApiClient';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import './Members.css';

const Members = () => {
  useDocumentTitle('Học viên');
  const navigate = useNavigate();
  const toast = useToast();
  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setIsLoading(true);
    try {
      const response = await ClientService.getClients();
      if (response.success) {
        setClients(response.data || []);
      }
    } catch (err) {
      console.error('Error loading clients:', err);
      if (err instanceof ApiError) {
        toast.error(err.message || 'Không thể tải danh sách học viên');
      } else {
        toast.error('Đã xảy ra lỗi khi tải danh sách học viên');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const filteredMembers = clients.filter(client =>
    client.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.phone.includes(searchTerm) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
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
        assigned_pt_id: null,
      };

      const response = await ClientService.createClient(submitData);

      if (response.success) {
        toast.success('Tạo học viên thành công!');
        handleCloseModal();
        loadClients();
      }
    } catch (err) {
      console.error('Error creating client:', err);
      if (err instanceof ApiError) {
        if (err.details && Array.isArray(err.details) && err.details.length > 0) {
          const detailMessages = err.details.map(d => d.message).join(', ');
          toast.error(`${err.message}: ${detailMessages}`);
        } else {
          toast.error(err.message || 'Không thể tạo học viên');
        }
      } else {
        toast.error('Đã xảy ra lỗi khi tạo học viên');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="members-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div>
          <h1 className="page-title">Quản lý học viên</h1>
          <p className="page-subtitle">Quản lý thông tin và trạng thái của học viên</p>
        </div>
        <motion.button
          className="btn-primary"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={20} />
          Thêm học viên
        </motion.button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="members-filters"
      >
        <div className="search-box">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Tìm kiếm học viên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <motion.button
          className="btn-secondary"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Filter size={20} />
          Lọc
        </motion.button>
      </motion.div>

      {isLoading ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="loading-container"
        >
          <Loader2 size={32} className="loading-spinner" />
          <p>Đang tải danh sách học viên...</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="members-table-container"
        >
          {filteredMembers.length === 0 ? (
            <div className="empty-state">
              <User size={48} />
              <p>{searchTerm ? 'Không tìm thấy học viên nào' : 'Chưa có học viên nào'}</p>
            </div>
          ) : (
            <table className="members-table">
              <thead>
                <tr>
                  <th>Họ tên</th>
                  <th>Số điện thoại</th>
                  <th>Email</th>
                  <th>Giới tính</th>
                  {/* <th>PT được gán</th> */}
                  <th>Ngày tham gia</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((client, index) => (
                  <motion.tr
                    key={client.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="table-row"
                  >
                    <td>
                      <div 
                        className="member-cell clickable"
                        onClick={() => navigate(`/dashboard/members/${client.id}`)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="member-avatar-small">
                          {client.avatar ? (
                            <img src={client.avatar} alt={client.fullName} onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }} />
                          ) : null}
                          <span style={{ display: client.avatar ? 'none' : 'flex' }}>
                            {client.fullName.charAt(client.fullName.length - 1)}
                          </span>
                          {client.avatar && (
                            <div className="avatar-zoom-overlay">
                              <img src={client.avatar} alt={client.fullName} />
                            </div>
                          )}
                        </div>
                        {client.fullName}
                      </div>
                    </td>
                    <td>{client.phone}</td>
                    <td>{client.email}</td>
                    <td>
                      <span className="gender-badge">
                        {client.getGenderText()}
                      </span>
                    </td>
                    {/* <td>
                      {client.hasAssignedPt() ? (
                        <span className="pt-badge">
                          {client.getAssignedPtName()}
                        </span>
                      ) : (
                        <span className="no-pt-badge">Chưa gán</span>
                      )}
                    </td> */}
                    <td>{client.getFormattedCreatedDate()}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="action-btn view-btn" 
                          title="Xem chi tiết"
                          onClick={() => navigate(`/dashboard/members/${client.id}`)}
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </motion.div>
      )}

      <AnimatePresence>
        {showAddModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseModal}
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
                  <h2>Thêm học viên mới</h2>
                  <p className="modal-subtitle">Vui lòng điền thông tin học viên</p>
                </div>
                <button className="modal-close-btn" onClick={handleCloseModal}>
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
                    onClick={handleCloseModal}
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
                        <Save size={18} />
                        Thêm học viên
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

export default Members;

