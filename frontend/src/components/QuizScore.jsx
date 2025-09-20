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

export default function QuizScore({ score, total, answers, onPlayAgain }) {
  const percentage = (score / total) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {/* Score display */}
      <div className="text-center relative">
        {/* Background decorative elements */}
        <div className="absolute inset-0 blur-3xl">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-gradient-to-br from-purple-500/30 to-blue-500/30 opacity-50" />
        </div>

        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="relative"
        >
          {/* Score circle */}
          <div className="mb-6">
            <div className="relative inline-flex">
              <div className="absolute inset-0 rounded-full blur-xl bg-gradient-to-r from-purple-500/50 to-blue-500/50" />
              <div className="relative inline-flex items-center justify-center w-32 h-32 rounded-full bg-white dark:bg-white border-4 border-white/10">
                <span className="text-4xl font-bold text-black dark:text-black">{score}/{total}</span>
              </div>
            </div>
          </div>

          {/* Score message */}
          <motion.h4 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text mb-3"
          >
            {percentage >= 80 ? '🎉 Excellent!' :
             percentage >= 60 ? '👏 Good job!' :
             percentage >= 40 ? '🎯 Not bad!' :
             '💪 Keep trying!'}
          </motion.h4>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-gray-400"
          >
            You scored {score} out of {total} ({Math.round(percentage)}%)
          </motion.p>
        </motion.div>
      </div>

      {/* Answer review */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <h5 className="font-semibold text-xl text-gray-200 mb-4">Review Your Answers</h5>
        {answers.map((answer, index) => (
          <motion.div
            key={index}
            variants={item}
            className={`p-6 rounded-xl border ${
              answer.isCorrect
                ? 'border-white/10 bg-white/5'
                : 'border-white/10 bg-white/5'
            }`}
          >
            <p className="font-medium text-gray-200 mb-3 text-lg">
              {index + 1}. {answer.question}
            </p>
            <div className="space-y-2">
              <div className={`p-3 rounded-lg ${
                answer.isCorrect 
                  ? 'bg-white/5 border border-white/10' 
                  : 'bg-white/5 border border-white/10'
              }`}>
                <p className="text-sm font-medium mb-1 text-gray-400">Your answer:</p>
                <p className={`${
                  answer.isCorrect ? 'text-green-400' : 'text-red-400'
                }`}>
                  {answer.userAnswer}
                </p>
              </div>
              
              {!answer.isCorrect && (
                <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-sm font-medium mb-1 text-gray-400">Correct answer:</p>
                  <p className="text-green-400">{answer.correctAnswer}</p>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Action buttons */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="flex justify-center gap-4 pt-4"
      >
        <button
          onClick={onPlayAgain}
          className="px-8 py-3 font-semibold text-black dark:text-black bg-white hover:bg-gray-200 rounded-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-white/50"
        >
          Play Again
        </button>
      </motion.div>
    </motion.div>
  );
}