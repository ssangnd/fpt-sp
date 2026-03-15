import { motion } from 'framer-motion';

const Header = () => {
  return (
    <motion.header
      className="header"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header content removed - search and user dropdown */}
    </motion.header>
  );
};

export default Header;

