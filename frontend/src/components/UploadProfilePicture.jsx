// src/components/UploadProfilePicture.jsx

import React, { useState } from 'react';
import axios from 'axios';

const UploadProfilePicture = () => {
    const [image, setImage] = useState(null);
    const [error, setError] = useState(null);

    const handleImageChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const formData = new FormData();
        formData.append('image', image);

        try {
            const response = await axios.post('http://127.0.0.1:8000/api/upload-profile-picture', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,  // Pass token if needed
                },
            });
            alert('Image uploaded successfully!');
        } catch (error) {
            setError('Failed to upload image');
        }
    };

    return (
        <div>
            <h3>Upload Profile Picture</h3>
            {error && <div style={{ color: 'red' }}>{error}</div>}
            <form onSubmit={handleSubmit}>
                <input type="file" onChange={handleImageChange} />
                <button type="submit">Upload</button>
            </form>
        </div>
    );
};

export default UploadProfilePicture;
