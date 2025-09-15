import React from 'react';
import { motion } from 'framer-motion';

export default function StarRating({ value, onChange, disabled = false }) {
  const stars = Array.from({ length: 5 });

  return (
    <div className="flex items-center gap-1">
      {stars.map((_, index) => {
        const starValue = index + 1;
        const isFilled = starValue <= value;
        
        return (
          <motion.button
            key={index}
            type="button"
            onClick={() => !disabled && onChange(starValue)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className={`h-8 w-8 focus:outline-none ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
            disabled={disabled}
          >
            <svg
              className={`w-full h-full transition-colors ${
                isFilled ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'
              }`}
              fill={isFilled ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={isFilled ? 0 : 2}
                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
              />
            </svg>
          </motion.button>
        );
      })}
      {value > 0 && (
        <span className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          {value} of 5
        </span>
      )}
    </div>
  );
}