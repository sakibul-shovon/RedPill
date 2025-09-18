import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PostForm from '../components/PostForm';
import { getPost, createPost, updatePost } from '../api/forum';

const ForumPostCreateEdit = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);

  useEffect(() => {
    if (postId) {
      getPost(postId).then(res => setPost(res.data));
    }
  }, [postId]);

  const handleSubmit = async (data) => {
    if (postId) {
      await updatePost(postId, data);
    } else {
      await createPost(data);
    }
    navigate('/forum');
  };

  return <PostForm post={post} onSubmit={handleSubmit} />;
};

export default ForumPostCreateEdit;
