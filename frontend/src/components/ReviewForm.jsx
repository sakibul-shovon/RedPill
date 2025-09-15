import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { isLoggedIn } from '../utils/auth';
import StarRating from './StarRating';

const ReviewForm = ({ onSubmit, initialRating = 0, initialContent = '', submitLabel = 'Post review' }) => {
  const [rating, setRating] = useState(initialRating);
  const [content, setContent] = useState(initialContent);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ rating, content: content.trim() });
      setContent('');
      setRating(0);
    } catch (error) {
      console.error('Failed to submit review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isLoggedIn()) {
    return (
      <div className="rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-4">
        <p className="text-gray-700 dark:text-gray-300">
          Want to share your thoughts?{' '}
          <Link to="/login" className="text-blue-600 dark:text-blue-400 underline">
            Sign in
          </Link>{' '}
          to post a review.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="rounded-xl border border-gray-200/5 dark:border-white/10 bg-gray-100/6 dark:bg-white/5 p-4">
        <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
          Share your review
        </label>
        
        <div className="mb-3">
          <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
            Rating
          </label>
          <StarRating 
            value={rating} 
            onChange={setRating}
            disabled={isSubmitting}
          />
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          placeholder="Write what you thought — be thoughtful and kind."
          className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm placeholder-gray-400 dark:placeholder-gray-500"
        />

        <div className="flex justify-end mt-3">
          <button
            type="submit"
            disabled={!content.trim() || isSubmitting || rating === 0}
            className="px-4 py-2 rounded bg-fuchsia-600 text-white font-semibold disabled:opacity-60"
          >
            {isSubmitting ? 'Posting...' : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ReviewForm;