import React, { useEffect, useState } from 'react';
import { getPosts, createPost } from '../api/forum';
import PostCard from '../components/PostCard';
import PostForm from '../components/PostForm';
import { useAuth } from '../context/AuthContext';

const ForumFeed = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPostForm, setShowPostForm] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await getPosts();
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addPost = async (data) => {
    try {
      const res = await createPost(data);
      setPosts([res.data, ...posts]); // add new post on top
      setShowPostForm(false); // collapse form after posting
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p className="text-gray-400 text-center py-10">Loading posts...</p>;

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-white">Forum</h1>

      {/* New Post Box */}
      {user && (
        <div className="mb-6">
          {!showPostForm ? (
            <div
              className="cursor-pointer p-4 bg-gray-800/70 hover:bg-gray-800/90 rounded-lg shadow text-gray-300 transition"
              onClick={() => setShowPostForm(true)}
            >
              What's on your mind? Click to post...
            </div>
          ) : (
            <div className="p-4 bg-gray-900 rounded-lg shadow-lg border border-gray-700">
              <PostForm onSubmit={addPost} />
              <button
                onClick={() => setShowPostForm(false)}
                className="mt-2 text-sm text-gray-400 hover:text-gray-200"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {/* Posts */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <p className="text-gray-400 text-center py-10">No posts yet. Be the first to post!</p>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};

export default ForumFeed;
