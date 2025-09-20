import React from 'react';
import { motion } from 'framer-motion';

export default function UserProfileAnalysis({ analysis, onClose }) {
  if (!analysis) return null;

  const getPersonalityIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'movie enthusiast':
      case 'movie buff':
        return '🎬';
      case 'casual viewer':
        return '🍿';
      case 'genre specialist':
        return '🎭';
      default:
        return '🎥';
    }
  };

  const getCompatibilityColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getCompatibilityText = (score) => {
    if (score >= 80) return 'Highly Compatible';
    if (score >= 60) return 'Moderately Compatible';
    return 'Different Tastes';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 mb-8"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 text-transparent bg-clip-text">
          🎭 Movie Personality Analysis
        </h3>
        <div className="flex items-center gap-3">
          <div className="text-2xl">{getPersonalityIcon(analysis.personality_type)}</div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Personality Type */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-300 font-medium">Personality Type</span>
          <span className="text-white font-bold">{analysis.personality_type}</span>
        </div>
        <p className="text-gray-400 text-sm">{analysis.summary}</p>
      </div>

      {/* Compatibility Score */}
      <div className="mb-6 p-4 bg-white/5 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-300 font-medium">Movie Compatibility</span>
          <span className={`font-bold text-lg ${getCompatibilityColor(analysis.compatibility_score)}`}>
            {analysis.compatibility_score}%
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${
              analysis.compatibility_score >= 80 ? 'bg-green-500' :
              analysis.compatibility_score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${analysis.compatibility_score}%` }}
          />
        </div>
        <p className={`text-sm ${getCompatibilityColor(analysis.compatibility_score)}`}>
          {getCompatibilityText(analysis.compatibility_score)}
        </p>
      </div>

      {/* Favorite Genres */}
      <div className="mb-6">
        <h4 className="text-gray-300 font-medium mb-3">Favorite Genres</h4>
        <div className="flex flex-wrap gap-2">
          {analysis.favorite_genres.map((genre, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-purple-600/20 text-purple-300 rounded-full text-sm border border-purple-500/30"
            >
              {genre}
            </span>
          ))}
        </div>
      </div>

      {/* Personality Traits */}
      <div className="mb-6">
        <h4 className="text-gray-300 font-medium mb-3">Personality Traits</h4>
        <div className="flex flex-wrap gap-2">
          {analysis.personality_traits.map((trait, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-blue-600/20 text-blue-300 rounded-full text-sm border border-blue-500/30"
            >
              {trait}
            </span>
          ))}
        </div>
      </div>

      {/* Viewing Patterns */}
      <div className="mb-6">
        <h4 className="text-gray-300 font-medium mb-2">Viewing Patterns</h4>
        <p className="text-gray-400 text-sm">{analysis.viewing_patterns}</p>
      </div>

      {/* Taste Analysis */}
      <div className="mb-6">
        <h4 className="text-gray-300 font-medium mb-2">Taste Analysis</h4>
        <p className="text-gray-400 text-sm">{analysis.taste_analysis}</p>
      </div>

      {/* Recommendations */}
      <div className="p-4 bg-gradient-to-r from-purple-600/10 to-blue-600/10 rounded-lg border border-purple-500/20">
        <h4 className="text-purple-300 font-medium mb-2">Movie Recommendations</h4>
        <p className="text-gray-300 text-sm">{analysis.recommendations}</p>
      </div>
    </motion.div>
  );
}