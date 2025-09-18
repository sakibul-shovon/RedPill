import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QuizQuestion from './QuizQuestion';
import QuizScore from './QuizScore';

export default function QuizModal({ 
  isOpen, 
  onClose, 
  questions, 
  movieTitle,
  onComplete,
  isLoading 
}) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentQuestionIndex(0);
      setScore(0);
      setAnswers([]);
      setIsCompleted(false);
    }
  }, [isOpen]);

  const handleAnswer = (answer) => {
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = answer === currentQuestion.correctAnswer;
    
    setAnswers(prev => [...prev, { 
      question: currentQuestion.question,
      userAnswer: answer,
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect
    }]);

    if (isCorrect) {
      setScore(prev => prev + 1);
    }

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setIsCompleted(true);
      onComplete?.(score + (isCorrect ? 1 : 0));
    }
  };

  const handlePlayAgain = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setAnswers([]);
    setIsCompleted(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm"
        >
          <div className="min-h-screen px-4 text-center">
            {/* Background overlay */}
            <div className="fixed inset-0" aria-hidden="true" onClick={onClose} />

            {/* Modal container */}
            <motion.div
              initial={{ y: 20, scale: 0.95, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 20, scale: 0.95, opacity: 0 }}
              className="inline-block w-full max-w-2xl my-8 overflow-hidden text-left align-middle transition-all transform bg-black dark:bg-black shadow-2xl rounded-2xl relative border border-white/10"
            >
              {/* Decorative elements */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10 pointer-events-none" />
              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" />
              <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />

              {/* Content wrapper */}
              <div className="relative z-10 p-8">
                {/* Close button */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-400 hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                {/* Header */}
                <div className="mb-8">
                  <h3 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text">
                    Movie Quiz: {movieTitle}
                  </h3>
                  {!isCompleted && !isLoading && (
                    <div className="mt-4 flex items-center gap-4">
                      <div className="flex-1 h-2 bg-gray-700/50 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all duration-300 ease-out"
                          style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-400">
                        Question {currentQuestionIndex + 1} of {questions.length}
                      </span>
                    </div>
                  )}
                </div>

                {/* Loading state */}
                {isLoading && (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full border-4 border-purple-500/30 animate-spin">
                        <div className="absolute top-0 left-0 w-16 h-16 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
                      </div>
                    </div>
                    <p className="text-gray-400 animate-pulse">Generating quiz questions...</p>
                  </div>
                )}

                {/* Quiz content */}
                {!isLoading && !isCompleted && questions[currentQuestionIndex] && (
                  <QuizQuestion
                    question={questions[currentQuestionIndex]}
                    onAnswer={handleAnswer}
                  />
                )}

                {/* Quiz completed view */}
                {!isLoading && isCompleted && (
                  <QuizScore
                    score={score}
                    total={questions.length}
                    answers={answers}
                    onPlayAgain={handlePlayAgain}
                  />
                )}
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}