import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  FileText,
  Calendar,
  Dumbbell,
  ClipboardList,
  CheckSquare,
  DollarSign,
  Package,
  BookOpen,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Lock,
  Apple
} from 'lucide-react';
import { useState } from 'react';
import AuthService from '../../services/api/AuthService';

const menuItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Tổng quan' },
  { path: '/dashboard/members', icon: Users, label: 'Quản lý học viên' },
  { path: '/dashboard/contracts', icon: FileText, label: 'Hợp đồng' },
  { path: '/dashboard/schedule', icon: Calendar, label: 'Lịch dạy', locked: true },
  { path: '/dashboard/exercises', icon: Dumbbell, label: 'Quản lý bài tập' },
  { path: '/dashboard/workout-plan', icon: ClipboardList, label: 'Lịch tập khách hàng' },
  { path: '/dashboard/training-templates', icon: BookOpen, label: 'Quản lý kho lịch tập' },
  { path: '/dashboard/meal-plans', icon: Apple, label: 'Quản lý thực đơn' },
  { path: '/dashboard/checkin', icon: CheckSquare, label: 'Quản lý check in' },
  { path: '/dashboard/packages', icon: Package, label: 'Gói dịch vụ' },
  { path: '/dashboard/revenue', icon: DollarSign, label: 'Doanh thu' },
];

const Sidebar = ({ onCollapseChange }) => {
  const navigate = useNavigate();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const user = AuthService.getCurrentUser();

  const handleToggleCollapse = () => {
    const newCollapsed = !isCollapsed;
    setIsCollapsed(newCollapsed);
    if (onCollapseChange) {
      onCollapseChange(newCollapsed);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await AuthService.logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      // Clear storage and redirect even if API call fails
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const userInitials = user?.full_name
    ? user.full_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.[0].toUpperCase() || 'A';

  return (
    <>
      {/* Mobile menu button */}
      <button
        className="mobile-menu-btn"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        aria-label="Toggle menu"
      >
        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <motion.aside
        className={`sidebar ${isMobileOpen ? 'mobile-open' : ''} ${isCollapsed ? 'collapsed' : ''}`}
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="sidebar-header">
          <motion.div
            className="logo"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
          >
            <img src="/logo.png" alt="PHAN PEAK GYM Logo" className="logo-image" />
          </motion.div>
          <motion.button
            className="collapse-toggle"
            onClick={handleToggleCollapse}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title={isCollapsed ? 'Mở rộng' : 'Thu gọn'}
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </motion.button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item, index) => (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
              className="nav-item-wrapper"
            >
              {item.locked ? (
                <div className={`nav-item locked ${isCollapsed ? 'collapsed' : ''}`}>
                  <item.icon className="nav-item-icon" size={20} />
                  <motion.span
                    animate={{ opacity: isCollapsed ? 0 : 1, width: isCollapsed ? 0 : 'auto' }}
                    transition={{ duration: 0.2 }}
                    style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
                  >
                    {item.label}
                  </motion.span>
                  {!isCollapsed && (
                    <motion.span
                      className="coming-soon-badge"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      <Lock size={12} />
                    </motion.span>
                  )}
                </div>
              ) : (
                <NavLink
                  to={item.path}
                  end={item.path === '/dashboard'}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'active' : ''} ${isCollapsed ? 'collapsed' : ''}`
                  }
                  onClick={() => setIsMobileOpen(false)}
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className="nav-item-icon" size={20} />
                      <motion.span
                        animate={{ opacity: isCollapsed ? 0 : 1, width: isCollapsed ? 0 : 'auto' }}
                        transition={{ duration: 0.2 }}
                        style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
                      >
                        {item.label}
                      </motion.span>
                      {isActive && (
                        <motion.div
                          className="nav-indicator"
                          layoutId="activeIndicator"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              )}
              {isCollapsed && (
                <motion.div
                  className="nav-tooltip"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {item.label}
                  {item.locked && <span className="tooltip-locked"> (Coming Soon)</span>}
                </motion.div>
              )}
            </motion.div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <motion.div
            className="user-info"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="user-avatar">{userInitials}</div>
            <motion.div
              className="user-details"
              animate={{ opacity: isCollapsed ? 0 : 1, width: isCollapsed ? 0 : 'auto' }}
              transition={{ duration: 0.2 }}
              style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
            >
              <p className="user-name">{user?.full_name || user?.email || 'User'}</p>
              <p className="user-role">{user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}</p>
            </motion.div>
          </motion.div>
          <motion.button
            className="logout-button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            whileHover={{ scale: isCollapsed ? 1 : 1.02 }}
            whileTap={{ scale: 0.98 }}
            animate={{ opacity: isCollapsed ? 0 : 1, width: isCollapsed ? 0 : 'auto' }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
            title={isCollapsed ? 'Đăng xuất' : ''}
          >
            <LogOut size={18} />
            {!isCollapsed && (
              <motion.span
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
              </motion.span>
            )}
          </motion.button>
        </div>
      </motion.aside>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <motion.div
          className="mobile-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;

