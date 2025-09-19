import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { FaEdit, FaTrash, FaSave, FaTimes } from "react-icons/fa";
import api from "../api/api";
import { updateComment, deleteComment } from "../api/reviews";
import { getCurrentUser } from "../utils/auth";

export default function ReviewComments({ reviewId, comments = [], onUpdate, isAuthenticated }) {
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return isAuthenticated ? getCurrentUser() : null;
    } catch {
      return null;
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await api.post(`/reviews/${reviewId}/comments`, {
        content: newComment.trim()
      });
      setNewComment("");
      onUpdate?.();
    } catch (error) {
      console.error("Failed to post comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle edit comment
  const handleEditComment = (comment) => {
    setEditingCommentId(comment.id);
    setEditContent(comment.content);
  };

  const handleSaveEdit = async (commentId) => {
    if (!editContent.trim()) return;

    try {
      await updateComment(reviewId, commentId, { content: editContent.trim() });
      setEditingCommentId(null);
      setEditContent("");
      onUpdate?.();
    } catch (error) {
      console.error("Failed to update comment:", error);
      alert("Failed to update comment");
    }
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditContent("");
  };

  // Handle delete comment
  const handleDeleteComment = async (commentId) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      try {
        await deleteComment(reviewId, commentId);
        onUpdate?.();
      } catch (error) {
        console.error("Failed to delete comment:", error);
        alert("Failed to delete comment");
      }
    }
  };

  // Check if current user is the comment author
  const isCommentAuthor = (comment) => {
    console.log('Current user:', currentUser);
    console.log('Comment user:', comment.user);
    console.log('Is same user?', currentUser?.id === comment.user?.id);
    return currentUser && comment.user?.id === currentUser.id;
  };

  return (
    <div className="space-y-6">
      {/* Comments list */}
      <AnimatePresence mode="popLayout">
        {comments.length > 0 ? (
          <div className="space-y-4">
            {comments.map((comment) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex gap-3 group"
              >
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500/80 to-purple-500/80 flex items-center justify-center text-white text-sm">
                  {comment.user?.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div className="flex-1">
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 relative group">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {comment.user?.name || 'Anonymous'}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                        </span>
                        
                        {/* Edit and Delete buttons - only show for comment author */}
                        {isAuthenticated && (
                          <div className="flex items-center gap-1 opacity-100 transition-opacity">{/* Temporarily always show */}
                            {editingCommentId === comment.id ? (
                              <>
                                <button
                                  onClick={() => handleSaveEdit(comment.id)}
                                  className="p-2 text-green-600 hover:text-green-700 rounded hover:bg-green-50 dark:hover:bg-green-900/20"
                                  title="Save"
                                >
                                  <FaSave className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="p-2 text-gray-500 hover:text-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-800"
                                  title="Cancel"
                                >
                                  <FaTimes className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => handleEditComment(comment)}
                                  className="p-2 text-blue-600 hover:text-blue-700 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                  title="Edit"
                                >
                                  <FaEdit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteComment(comment.id)}
                                  className="p-2 text-red-600 hover:text-red-700 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                                  title="Delete"
                                >
                                  <FaTrash className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Comment content - editable if in edit mode */}
                    {editingCommentId === comment.id ? (
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={2}
                        autoFocus
                      />
                    ) : (
                      <p className="text-gray-700 dark:text-gray-300">{comment.content}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">
            No comments yet. Be the first to comment!
          </p>
        )}
      </AnimatePresence>

      {/* Comment form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="mt-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 min-w-0 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200/5 dark:border-white/10 px-4 py-2 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
            <button
              type="submit"
              disabled={!newComment.trim() || isSubmitting}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                "Post"
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="text-center py-4">
          <p className="text-gray-500 dark:text-gray-400">Please sign in to comment</p>
        </div>
      )}
    </div>
  );
}