import { motion } from "framer-motion";

const HolidayBadge = ({ name }) => (
  <motion.div
    initial={{ scale: 0 }}
    animate={{ scale: 1 }}
    className="absolute -top-1 -right-1 bg-amber-500 text-white text-xs px-1.5 py-0.5 rounded-full shadow-md"
    title={name}
  >
    🎉
  </motion.div>
);

export default HolidayBadge;