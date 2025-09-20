import React from 'react';
import { motion } from 'framer-motion';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function QuizQuestion({ question, onAnswer }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      {/* Question */}
      <div className="p-6 rounded-xl bg-white/5 border border-white/10">
        <h4 className="text-xl font-medium text-white">
          {question.question}
        </h4>
      </div>

      {/* Options */}
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-4"
      >
        {question.options.map((option, index) => (
          <motion.button
            key={index}
            variants={item}
            onClick={() => onAnswer(option)}
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.1)' }}
            whileTap={{ scale: 0.98 }}
            className="group relative p-4 text-left rounded-xl border border-white/10 hover:border-white/20 bg-white/5 transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-white/5 border border-white/10 group-hover:border-white/20 group-hover:bg-white/10 flex items-center justify-center text-sm font-medium text-gray-300 transition-all duration-300">
                {String.fromCharCode(65 + index)}
              </div>
              <span className="text-gray-300 group-hover:text-white transition-colors duration-300">
                {option}
              </span>
            </div>
            
            {/* Hover effect */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            {/* Border glow effect */}
            <div className="absolute -inset-px rounded-xl bg-gradient-to-r from-purple-500/50 to-blue-500/50 opacity-0 group-hover:opacity-100 blur-sm transition-opacity duration-300" />
          </motion.button>
        ))}
      </motion.div>
    </motion.div>
  );
}