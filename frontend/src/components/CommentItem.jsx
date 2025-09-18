import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateComment, deleteComment, likeComment, unlikeComment } from '../api/forum';

const CommentItem = ({ comment, onUpdate, onDelete }) => {
  if (!comment || !comment.user) return null; // Guard against undefined

  const { user } = useAuth();
  const isOwner = user?.id === comment.user.id;
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(comment.content || '');
  const [liked, setLiked] = useState(comment.user_has_liked || false);

  const handleUpdate = async () => {
    if (!content.trim()) return;
    try {
      const res = await updateComment(comment.id, { content });
      onUpdate(res.data);
      setEditing(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await deleteComment(comment.id);
      onDelete(comment.id);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleLike = async () => {
    try {
      if (liked) {
        await unlikeComment(comment.id);
      } else {
        await likeComment(comment.id);
      }
      setLiked(!liked);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="border p-2 rounded mb-2">
      <p className="text-sm text-gray-500">
        {comment.user.username || 'Unknown'} •{' '}
        {comment.created_at ? new Date(comment.created_at).toLocaleString() : ''}
      </p>

      {editing ? (
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full border rounded p-1 mb-1"
        />
      ) : (
        <p className="text-gray-700">{comment.content}</p>
      )}

      <div className="flex gap-2 mt-1">
        <button onClick={toggleLike} className="text-sm text-blue-500">
          {liked ? 'Unlike' : 'Like'}
        </button>
        {isOwner && !editing && (
          <>
            <button onClick={() => setEditing(true)} className="text-sm text-green-500">
              Edit
            </button>
            <button onClick={handleDelete} className="text-sm text-red-500">
              Delete
            </button>
          </>
        )}
        {editing && (
          <button onClick={handleUpdate} className="text-sm text-green-500">
            Save
          </button>
        )}
      </div>
    </div>
  );
};

export default CommentItem;
