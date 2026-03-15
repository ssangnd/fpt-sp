import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
} from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import RevenueService from '../services/api/RevenueService';
import { useToast } from '../hooks/useToast';
import './Revenue.css';

const Revenue = () => {
  useDocumentTitle('Doanh thu');
  const { error: showError } = useToast();
  const [timeFilter, setTimeFilter] = useState('day'); // 'day', 'week', 'month', 'year'
  const [dateRange, setDateRange] = useState({
    start: '2025-01-01',
    end: '2026-01-31',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [revenueData, setRevenueData] = useState(null);

  // Load revenue data from API
  useEffect(() => {
    loadRevenueData();
  }, [timeFilter, dateRange.start, dateRange.end]);

  const loadRevenueData = async () => {
    try {
      setIsLoading(true);
      const response = await RevenueService.getRevenue({
        time_filter: timeFilter,
        start_date: dateRange.start,
        end_date: dateRange.end,
        top_customers_limit: 10,
      });
      setRevenueData(response.data);
    } catch (err) {
      console.error('Error loading revenue data:', err);
      showError('Không thể tải dữ liệu doanh thu. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  // Get timeseries data from API
  const filteredData = useMemo(() => {
    if (!revenueData?.revenue_timeseries) return [];
    return revenueData.revenue_timeseries.map(item => ({
      label: item.label,
      amount: item.amount || 0,
      contracts: item.contracts || 0,
    }));
  }, [revenueData]);

  // Get statistics from API
  const stats = useMemo(() => {
    if (!revenueData?.statistics) {
      return {
        totalRevenue: 0,
        totalContracts: 0,
        avgRevenue: 0,
        growth: 0,
      };
    }
    
    const statistics = revenueData.statistics;
    return {
      totalRevenue: statistics.total_revenue?.value || 0,
      totalContracts: statistics.total_contracts?.value || 0,
      avgRevenue: statistics.average_revenue?.value || 0,
      growth: statistics.growth_rate?.value || 0,
    };
  }, [revenueData]);

  // Get top customers from API
  const topCustomers = useMemo(() => {
    if (!revenueData?.top_customers) return [];
    return revenueData.top_customers.map(customer => ({
      name: customer.client_name || 'N/A',
      revenue: customer.total_revenue || 0,
      contracts: customer.contracts_count || 0,
      avgContract: customer.average_contract_value || 0,
    }));
  }, [revenueData]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(value);
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('vi-VN').format(value);
  };

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#10b981', '#6366f1'];

  if (isLoading) {
    return (
      <div className="revenue-page">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <Loader2 size={32} className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      </div>
    );
  }

  if (!revenueData) {
    return (
      <div className="revenue-page">
        <h1 className="page-title">Doanh thu</h1>
        <p className="page-subtitle" style={{ color: 'var(--text-secondary)' }}>
          Không thể tải dữ liệu. Vui lòng thử lại sau.
        </p>
      </div>
    );
  }

  return (
    <div className="revenue-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="page-header"
      >
        <div>
          <h1 className="page-title">Doanh thu</h1>
          <p className="page-subtitle">Theo dõi và phân tích doanh thu của phòng gym</p>
        </div>
        <motion.button
          className="btn-primary"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Download size={20} />
          Xuất báo cáo
        </motion.button>
      </motion.div>

      {/* Time Filter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="revenue-filters"
      >
        <div className="filter-group">
          <Filter size={18} />
          <span className="filter-label">Lọc theo:</span>
          <div className="time-filter-buttons">
            {['day', 'week', 'month', 'year'].map((filter) => (
              <motion.button
                key={filter}
                className={`time-filter-btn ${timeFilter === filter ? 'active' : ''}`}
                onClick={() => setTimeFilter(filter)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {filter === 'day' && 'Ngày'}
                {filter === 'week' && 'Tuần'}
                {filter === 'month' && 'Tháng'}
                {filter === 'year' && 'Năm'}
              </motion.button>
            ))}
          </div>
        </div>
        <div className="date-range-picker">
          <Calendar size={18} />
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            className="date-input"
          />
          <span>đến</span>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            className="date-input"
          />
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="revenue-stats-grid">
        <motion.div
          className="revenue-stat-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="stat-icon revenue-icon">
            <DollarSign size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-label">Tổng doanh thu</div>
            <div className="stat-value">{formatCurrency(stats.totalRevenue)}</div>
          </div>
        </motion.div>

        <motion.div
          className="revenue-stat-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="stat-icon contracts-icon">
            <Calendar size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-label">Tổng hợp đồng</div>
            <div className="stat-value">{formatNumber(stats.totalContracts)}</div>
          </div>
        </motion.div>

        <motion.div
          className="revenue-stat-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <div className="stat-icon avg-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-label">Doanh thu trung bình</div>
            <div className="stat-value">{formatCurrency(stats.avgRevenue)}</div>
          </div>
        </motion.div>

        <motion.div
          className="revenue-stat-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <div className={`stat-icon growth-icon ${stats.growth >= 0 ? 'positive' : 'negative'}`}>
            {stats.growth >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
          </div>
          <div className="stat-content">
            <div className="stat-label">Tăng trưởng</div>
            <div className={`stat-value ${stats.growth >= 0 ? 'positive' : 'negative'}`}>
              {stats.growth >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              {Math.abs(stats.growth).toFixed(1)}%
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="revenue-charts-grid">
        {/* Line Chart - Doanh thu theo thời gian */}
        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          <div className="chart-header">
            <h3>Doanh thu theo thời gian</h3>
            <p>Biểu đồ xu hướng doanh thu</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`} />
              <Tooltip
                formatter={(value) => formatCurrency(value)}
                contentStyle={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#22c55e"
                strokeWidth={3}
                name="Doanh thu"
                dot={{ fill: '#22c55e', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Top Khách hàng tiềm năng */}
        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
        >
          <div className="chart-header">
            <h3>Top khách hàng tiềm năng</h3>
            <p>Danh sách khách hàng có doanh thu cao nhất</p>
          </div>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={topCustomers}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
              <YAxis dataKey="name" type="category" width={90} />
              <Tooltip
                formatter={(value, name) => {
                  if (name === 'revenue') return formatCurrency(value);
                  if (name === 'contracts') return `${value} hợp đồng`;
                  if (name === 'avgContract') return formatCurrency(value);
                  return value;
                }}
                contentStyle={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)' }}
              />
              <Legend />
              <Bar
                dataKey="revenue"
                fill="#22c55e"
                name="Tổng doanh thu"
                radius={[0, 8, 8, 0]}
              >
                {topCustomers.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="top-customers-table">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Khách hàng</th>
                  <th>Số hợp đồng</th>
                  <th>Tổng doanh thu</th>
                  <th>TB/Hợp đồng</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.map((customer, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td className="customer-name">{customer.name}</td>
                    <td>{customer.contracts}</td>
                    <td className="revenue-cell">{formatCurrency(customer.revenue)}</td>
                    <td className="avg-cell">{formatCurrency(customer.avgContract)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default Revenue;

