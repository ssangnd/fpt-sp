import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, FileText, Calendar, TrendingUp, CheckSquare, Loader2 } from 'lucide-react';
import DashboardService from '../services/api/DashboardService';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import './Dashboard.css';

const Dashboard = () => {
  useDocumentTitle('Tổng quan');
  const { error: showError } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const response = await DashboardService.getOverview({
        checkins_limit: 10,
        pending_payments_limit: 10,
      });
      setDashboardData(response.data);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      showError('Không thể tải dữ liệu tổng quan. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  // Format number with commas
  const formatNumber = (num) => {
    if (num === null || num === undefined) return '0';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  // Format currency (VND)
  const formatCurrency = (amount) => {
    if (!amount) return '0';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return formatNumber(num);
  };

  // Format date to DD/MM/YYYY
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Format change percentage
  const formatChange = (changePercent, changeType) => {
    if (changePercent === null || changePercent === undefined) return '';
    const sign = changeType === 'increase' ? '+' : '';
    return `${sign}${changePercent.toFixed(0)}%`;
  };

  // Get stats array from API data
  const getStats = () => {
    if (!dashboardData?.statistics) return [];
    
    const stats = dashboardData.statistics;
    return [
      {
        title: 'Tổng học viên',
        value: formatNumber(stats.total_members?.value || 0),
        change: formatChange(stats.total_members?.change_percent, stats.total_members?.change_type),
        icon: Users,
        color: '#22c55e',
      },
      {
        title: 'Hợp đồng',
        value: formatNumber(stats.total_contracts?.value || 0),
        change: formatChange(stats.total_contracts?.change_percent, stats.total_contracts?.change_type),
        icon: FileText,
        color: '#3b82f6',
      },
      {
        title: 'Công nợ',
        value: formatNumber(stats.pending_payments_count?.value || 0),
        change: formatChange(stats.pending_payments_count?.change_percent, stats.pending_payments_count?.change_type),
        icon: Calendar,
        color: '#f59e0b',
      },
      {
        title: 'Doanh thu tháng',
        value: stats.monthly_revenue?.formatted_value || formatCurrency(stats.monthly_revenue?.value || 0),
        change: formatChange(stats.monthly_revenue?.change_percent, stats.monthly_revenue?.change_type),
        icon: TrendingUp,
        color: '#8b5cf6',
      },
    ];
  };

  // Get check-ins from API data
  const getRecentCheckIns = () => {
    if (!dashboardData?.recent_checkins) return [];
    return dashboardData.recent_checkins.map((checkIn) => ({
      id: checkIn.id,
      memberName: checkIn.client_name || 'N/A',
      avatar: checkIn.client?.avatar || checkIn.client_avatar || null,
      date: formatDate(checkIn.date || checkIn.created_at),
      weight: checkIn.weight ? checkIn.weight.toFixed(1) : '-',
      height: checkIn.height ? checkIn.height.toFixed(1) : '-',
      bmi: checkIn.bmi ? checkIn.bmi.toFixed(1) : '-',
    }));
  };

  // Get pending payments from API data
  const getPendingPayments = () => {
    if (!dashboardData?.pending_payments) return [];
    return dashboardData.pending_payments.map((payment) => ({
      id: payment.id,
      clientName: payment.client_name || 'N/A',
      avatar: payment.client?.avatar || payment.client_avatar || null,
      amount: formatCurrency(payment.amount),
      date: formatDate(payment.date || payment.created_at),
      daysOverdue: payment.days_overdue || 0,
    }));
  };

  if (isLoading) {
    return (
      <div className="dashboard">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <Loader2 size={32} className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="dashboard">
        <h1 className="page-title">Tổng quan</h1>
        <p className="page-subtitle" style={{ color: 'var(--text-secondary)' }}>
          Không thể tải dữ liệu. Vui lòng thử lại sau.
        </p>
      </div>
    );
  }

  const stats = getStats();
  const recentCheckIns = getRecentCheckIns();
  const pendingPayments = getPendingPayments();

  return (
    <div className="dashboard">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="page-title">Tổng quan</h1>
        <p className="page-subtitle">Chào mừng trở lại! Đây là tổng quan hoạt động của bạn.</p>
      </motion.div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
            whileHover={{ y: -5, boxShadow: '0 10px 25px rgba(0,0,0,0.15)' }}
          >
            <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
              <stat.icon size={24} />
            </div>
            <div className="stat-content">
              <p className="stat-title">{stat.title}</p>
              <h3 className="stat-value">{stat.value}</h3>
              <p className="stat-change" style={{ color: stat.color }}>
                {stat.change} so với tháng trước
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="dashboard-grid">
        <motion.div
          className="dashboard-card"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <h2 className="card-title">Check in mới gần đây của học viên</h2>
          {recentCheckIns.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Chưa có check-in nào
            </div>
          ) : (
            <div className="checkins-list">
              {recentCheckIns.map((checkIn, index) => (
              <motion.div
                key={checkIn.id}
                className="checkin-item"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                whileHover={{ x: 5, backgroundColor: 'var(--bg-secondary)' }}
              >
                <div className="checkin-avatar">
                  {checkIn.avatar ? (
                    <img 
                      src={checkIn.avatar} 
                      alt={checkIn.memberName}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        const fallback = e.target.nextElementSibling;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <span style={{ display: checkIn.avatar ? 'none' : 'flex' }}>
                    {checkIn.memberName.charAt(checkIn.memberName.length - 1)}
                  </span>
                  {checkIn.avatar && (
                    <div className="avatar-zoom-overlay">
                      <img src={checkIn.avatar} alt={checkIn.memberName} />
                    </div>
                  )}
                </div>
                <div className="checkin-info">
                  <p className="checkin-member-name">{checkIn.memberName}</p>
                  <div className="checkin-stats">
                    <span className="checkin-stat">{checkIn.weight} kg</span>
                    <span className="checkin-separator">•</span>
                    <span className="checkin-stat">{checkIn.height} cm</span>
                    <span className="checkin-separator">•</span>
                    <span className="checkin-stat">BMI: {checkIn.bmi}</span>
                  </div>
                </div>
                <div className="checkin-date-wrapper">
                  <CheckSquare size={16} className="checkin-icon" />
                  <p className="checkin-date">{checkIn.date}</p>
                </div>
              </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          className="dashboard-card"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <h2 className="card-title">Công nợ cần xử lý</h2>
          {pendingPayments.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Không có công nợ nào
            </div>
          ) : (
            <div className="pending-payments-list">
              {pendingPayments.map((payment, index) => (
                <motion.div
                  key={payment.id}
                  className="pending-payment-item"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  whileHover={{ x: 5, backgroundColor: 'var(--bg-secondary)' }}
                >
                  <div className="payment-avatar">
                    {payment.avatar ? (
                      <img 
                        src={payment.avatar} 
                        alt={payment.clientName}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          const fallback = e.target.nextElementSibling;
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <span style={{ display: payment.avatar ? 'none' : 'flex' }}>
                      {payment.clientName.charAt(payment.clientName.length - 1)}
                    </span>
                    {payment.avatar && (
                      <div className="avatar-zoom-overlay">
                        <img src={payment.avatar} alt={payment.clientName} />
                      </div>
                    )}
                  </div>
                  <div className="payment-info">
                    <p className="payment-client-name">{payment.clientName}</p>
                    <div className="payment-details">
                      <span className="payment-amount">{payment.amount} VNĐ</span>
                      {payment.daysOverdue > 0 && (
                        <>
                          <span className="payment-separator">•</span>
                          <span className="payment-overdue">Quá hạn {payment.daysOverdue} ngày</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="payment-date-wrapper">
                    <Calendar size={16} className="payment-icon" />
                    <p className="payment-date">{payment.date}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;

