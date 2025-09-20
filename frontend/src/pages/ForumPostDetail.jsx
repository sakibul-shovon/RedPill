import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getPost,
  updatePost,
  deletePost,
  likePost,
  unlikePost,
  getComments,
  createComment,
  updateComment,
  deleteComment,
  likeComment,
  unlikeComment,
} from "../api/forum";
import { FaEdit, FaTrash, FaSave, FaTimes, FaHeart } from "react-icons/fa";

const ForumPostDetail = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [postLiked, setPostLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [loadingLike, setLoadingLike] = useState(false);

  // Fetch post and comments
  useEffect(() => {
    const fetchPostData = async () => {
      try {
        const postRes = await getPost(postId);
        const postData = postRes.data;
        setPost(postData);
        setEditTitle(postData.title || "");
        setEditContent(postData.content || "");
        setPostLiked(postData.user_has_liked || false);
        setLikesCount(postData.likes_count || 0);

        const commentsRes = await getComments(postId);
        // Add editing & liked state to each comment
        const enhancedComments = (commentsRes.data || []).map((c) => ({
          ...c,
          editing: false,
          liked: c.user_has_liked || false,
        }));
        setComments(enhancedComments);
      } catch (err) {
        console.error(err);
      }
    };
    fetchPostData();
  }, [postId]);

  if (!post)
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );

  const isPostOwner = user?.id && post.user?.id === user.id;

  const handlePostUpdate = async () => {
    if (!editTitle.trim() || !editContent.trim()) return;
    setSaving(true);
    try {
      const res = await updatePost(postId, { title: editTitle, content: editContent });
      setPost(res.data);
      setEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handlePostDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await deletePost(postId);
      navigate("/forum");
    } catch (err) {
      console.error(err);
    }
  };

  const togglePostLike = async () => {
    if (loadingLike) return;
    setLoadingLike(true);
    try {
      if (postLiked) {
        await unlikePost(postId);
        setLikesCount((prev) => prev - 1);
      } else {
        await likePost(postId);
        setLikesCount((prev) => prev + 1);
      }
      setPostLiked(!postLiked);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLike(false);
    }
  };

  const handleCommentCreate = async () => {
    if (!newComment.trim()) return;
    try {
      const res = await createComment(postId, { content: newComment });
      const newC = { ...res.data, editing: false, liked: false };
      setComments([newC, ...comments]);
      setNewComment("");
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentUpdate = async (commentId, updatedContent) => {
    if (!updatedContent.trim()) return;
    try {
      const res = await updateComment(commentId, { content: updatedContent });
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...res.data, editing: false, liked: c.liked } : c))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentDelete = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleCommentLike = async (commentId) => {
    const comment = comments.find((c) => c.id === commentId);
    if (!comment) return;

    try {
      if (comment.liked) await unlikeComment(commentId);
      else await likeComment(commentId);
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, liked: !c.liked } : c))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100/60 dark:bg-white/5 backdrop-blur-md pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Post Card */}
        <div className="bg-white/90 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200/10 dark:border-white/10 rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6">
            {/* Author and Title */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {editing ? (
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200"
                    />
                  ) : (
                    post.title
                  )}
                </h1>
                <p className="text-gray-700 dark:text-gray-300 font-medium">
                  {post.user?.name || "Unknown"}{" "}
                  <span className="text-gray-500 dark:text-gray-400">
                    @{post.user?.username}
                  </span>
                </p>
                <p className="text-gray-400 text-sm">
                  {new Date(post.created_at).toLocaleString()}
                </p>
              </div>

              {isPostOwner && (
                <div className="flex gap-2">
                  {!editing ? (
                    <>
                      <button
                        onClick={() => setEditing(true)}
                        className="text-green-500 hover:text-green-400"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={handlePostDelete}
                        className="text-red-500 hover:text-red-400"
                      >
                        <FaTrash />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handlePostUpdate}
                        disabled={saving}
                        className="text-green-500 hover:text-green-400 disabled:opacity-50"
                      >
                        <FaSave />
                      </button>
                      <button
                        onClick={() => setEditing(false)}
                        className="text-gray-400 hover:text-gray-300"
                      >
                        <FaTimes />
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Content */}
            {editing ? (
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200"
                rows={5}
              />
            ) : (
              <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                {post.content}
              </p>
            )}

            {/* Actions */}
            <div className="flex items-center gap-4 mt-4">
              <button
                onClick={togglePostLike}
                disabled={loadingLike}
                className={`flex items-center gap-1 px-3 py-1 rounded text-sm font-semibold transition ${postLiked
                  ? "bg-red-500 text-white"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                  }`}
              >
                <FaHeart /> {likesCount} {likesCount === 1 ? "Like" : "Likes"}
              </button>
            </div>
          </div>
        </div>

        {/* New Comment */}
        <div className="bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm border border-gray-200/10 dark:border-white/10 rounded-2xl p-4 shadow-md">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-3 mb-2 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            rows={3}
          />
          <button
            onClick={handleCommentCreate}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-400 transition text-sm font-semibold"
          >
            Comment
          </button>
        </div>

        {/* Comments List */}
        <div className="space-y-2 mt-4">
          {comments.map((comment) => {
            const isOwner = user?.id === comment.user?.id;
            return (
              <div
                key={comment.id}
                className="flex flex-col p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
              >
                {/* Header */}
                <div className="flex justify-between items-center mb-1">
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                    <span className="font-semibold">{comment.user?.username || "Unknown"}</span> •{" "}
                    <span className="text-xs">{comment.created_at ? new Date(comment.created_at).toLocaleString() : ""}</span>
                  </p>
                  {isOwner && !comment.editing && (
                    <div className="flex gap-2 text-gray-500">
                      <button
                        onClick={() =>
                          setComments((prev) =>
                            prev.map((c) => (c.id === comment.id ? { ...c, editing: true } : c))
                          )
                        }
                        title="Edit"
                        className="hover:text-green-500 transition"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleCommentDelete(comment.id)}
                        title="Delete"
                        className="hover:text-red-500 transition"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  )}
                </div>

                {/* Content */}
                {comment.editing ? (
                  <textarea
                    value={comment.content}
                    onChange={(e) =>
                      setComments((prev) =>
                        prev.map((c) => (c.id === comment.id ? { ...c, content: e.target.value } : c))
                      )
                    }
                    className="w-full border border-gray-300 dark:border-gray-600 rounded-lg p-2 mb-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200"
                    rows={3}
                  />
                ) : (
                  <p className="text-gray-800 dark:text-gray-200 mb-2 whitespace-pre-wrap">{comment.content}</p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-4 text-sm">
                  <button
                    onClick={() => toggleCommentLike(comment.id)}
                    className={`flex items-center gap-1 font-semibold ${comment.liked ? "text-red-500" : "text-blue-500"}`}
                  >
                    <FaHeart /> {comment.liked ? "Unlike" : "Like"}
                  </button>
                  {comment.editing && (
                    <button
                      onClick={() => handleCommentUpdate(comment.id, comment.content)}
                      className="flex items-center gap-1 text-green-500 font-semibold"
                    >
                      <FaSave /> Save
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};

export default ForumPostDetail;
