import React, { useState } from 'react';
import CommentItem from './CommentItem';
import { useAuth } from '../context/AuthContext';
import { createComment } from '../api/forum';
import CommentForm from './CommentForm';

const CommentList = ({ postId, initialComments }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState(initialComments || []);

  const addComment = async (content) => {
    try {
      const res = await createComment(postId, { content });
      setComments([res.data, ...comments]);
    } catch (err) {
      console.error(err);
    }
  };

  const updateCommentInList = (updated) => {
    setComments(comments.map(c => (c.id === updated.id ? updated : c)));
  };

  const deleteCommentFromList = (id) => {
    setComments(comments.filter(c => c.id !== id));
  };

  return (
    <div className="mt-4">
      {user && (
        <CommentForm
          onSubmit={addComment}
          submitLabel="Post Comment"
        />
      )}

      {comments.length === 0 ? (
        <p>No comments yet.</p>
      ) : (
        comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            onUpdate={updateCommentInList}
            onDelete={deleteCommentFromList}
          />
        ))
      )}
    </div>
  );
};

export default CommentList;
