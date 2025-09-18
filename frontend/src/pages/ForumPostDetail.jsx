import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CommentItem from '../components/CommentItem';
import {
  getPost,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  getComments,
  createComment,
} from '../api/forum';

const ForumPostDetail = () => {
  const { postId } = useParams(); // ensure your route param is `postId`
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [editingPost, setEditingPost] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [postLiked, setPostLiked] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await getPost(postId);
        const postData = res.data;
        setPost(postData);
        setPostContent(postData.content || '');
        setPostLiked(postData.user_has_liked || false);

        const commentsRes = await getComments(postId);
        setComments(commentsRes.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchPost();
  }, [postId]);

  if (!post) return <p>Loading...</p>;

  const isPostOwner = user?.id && post.user?.id === user.id;

  const handlePostUpdate = async () => {
    if (!postContent.trim()) return;
    try {
      const res = await updatePost(postId, { content: postContent });
      setPost(res.data);
      setEditingPost(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await deletePost(postId);
      navigate('/forum');
    } catch (err) {
      console.error(err);
    }
  };

  const togglePostLike = async () => {
    try {
      if (postLiked) await unlikePost(postId);
      else await likePost(postId);
      setPostLiked(!postLiked);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentCreate = async () => {
    if (!newComment.trim()) return;
    try {
      const res = await createComment(postId, { content: newComment });
      setComments([res.data, ...comments]);
      setNewComment('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentUpdate = (updatedComment) => {
    setComments(comments.map(c => (c.id === updatedComment.id ? updatedComment : c)));
  };

  const handleCommentDelete = (commentId) => {
    setComments(comments.filter(c => c.id !== commentId));
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Post */}
      <div className="border p-4 rounded mb-4">
        <p className="text-sm text-gray-500">
          {post.user?.username || 'Unknown'} • {new Date(post.created_at).toLocaleString()}
        </p>

        {editingPost ? (
          <textarea
            value={postContent}
            onChange={e => setPostContent(e.target.value)}
            className="w-full border rounded p-2 mb-2"
          />
        ) : (
          <p className="text-gray-800">{post.content}</p>
        )}

        <div className="flex gap-2 mt-2">
          <button onClick={togglePostLike} className="text-sm text-blue-500">
            {postLiked ? 'Unlike' : 'Like'}
          </button>

          {isPostOwner && !editingPost && (
            <>
              <button onClick={() => setEditingPost(true)} className="text-sm text-green-500">
                Edit Post
              </button>
              <button onClick={handlePostDelete} className="text-sm text-red-500">
                Delete Post
              </button>
            </>
          )}

          {editingPost && (
            <button onClick={handlePostUpdate} className="text-sm text-green-500">
              Save
            </button>
          )}
        </div>
      </div>

      {/* New Comment */}
      <div className="mb-4">
        <textarea
          value={newComment}
          onChange={e => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          className="w-full border rounded p-2 mb-2"
        />
        <button onClick={handleCommentCreate} className="text-sm text-blue-500">
          Comment
        </button>
      </div>

      {/* Comments */}
      <div>
        {comments.map(comment => (
          <CommentItem
            key={comment.id}
            comment={comment}
            onUpdate={handleCommentUpdate}
            onDelete={handleCommentDelete}
          />
        ))}
      </div>
    </div>
  );
};

export default ForumPostDetail;
