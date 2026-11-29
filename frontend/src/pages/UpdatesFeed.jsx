import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const PostCarousel = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images.length === 0) return null;

  if (images.length === 1) {
    return (
      <div className="mt-4 rounded-xl overflow-hidden bg-gray-50 border">
        <img 
          src={images[0]} 
          alt="Post" 
          className="w-full max-h-[480px] object-contain mx-auto" 
        />
      </div>
    );
  }

  const prevSlide = () => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : prev));
  };

  const nextSlide = () => {
    setCurrentIndex(prev => (prev < images.length - 1 ? prev + 1 : prev));
  };

  return (
    <div className="relative mt-4 rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 select-none group">
      {/* Slide Counter (Instagram style) */}
      <div className="absolute top-3 right-3 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full font-medium z-10 backdrop-blur-sm shadow">
        {currentIndex + 1} / {images.length}
      </div>

      {/* Main Slide Image */}
      <div className="w-full h-80 sm:h-96 flex items-center justify-center bg-black">
        <img 
          src={images[currentIndex]} 
          alt={`Slide ${currentIndex + 1}`} 
          className="w-full h-full object-contain"
        />
      </div>

      {/* Previous Button */}
      {currentIndex > 0 && (
        <button 
          type="button"
          onClick={prevSlide}
          className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/90 text-white p-2 rounded-full transition shadow-lg z-10"
          title="Previous image"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      {/* Next Button */}
      {currentIndex < images.length - 1 && (
        <button 
          type="button"
          onClick={nextSlide}
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/90 text-white p-2 rounded-full transition shadow-lg z-10"
          title="Next image"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}

      {/* Bottom Dot Indicators */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10 bg-black/50 px-2.5 py-1 rounded-full backdrop-blur-sm">
        {images.map((_, idx) => (
          <button 
            key={idx}
            type="button"
            onClick={() => setCurrentIndex(idx)}
            className={`transition-all rounded-full ${
              idx === currentIndex ? 'w-2.5 h-2.5 bg-white' : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const UpdatesFeed = () => {
  const { user, token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [imageFiles, setImageFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/posts');
        const data = await res.json();
        setPosts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching posts:', err);
      }
    };
    fetchPosts();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files) {
      const selected = Array.from(e.target.files);
      setImageFiles(prev => [...prev, ...selected]);
    }
  };

  const removeSelectedFile = (indexToRemove) => {
    setImageFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!newPost.trim() || !token) return;

    setSubmitting(true);
    const formData = new FormData();
    formData.append('content', newPost);
    
    imageFiles.forEach(file => {
      formData.append('images', file);
    });

    try {
      const res = await fetch('http://localhost:5000/api/posts', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        // Ensure author name is populated
        data.authorId = { name: user.name, role: user.role };
        setPosts([data, ...posts]);
        setNewPost('');
        setImageFiles([]);
        const fileInput = document.getElementById('image-upload');
        if (fileInput) fileInput.value = '';
      } else {
        alert(data.message || 'Failed to publish post');
      }
    } catch (err) {
      console.error(err);
      alert('Error creating post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Community Feed</h1>
      
      {user ? (
        <form onSubmit={handlePost} className="bg-white p-5 border rounded-xl mb-8 shadow-sm">
          <textarea 
            required 
            className="w-full p-3 border rounded-lg resize-none mb-3 outline-none focus:ring-2 focus:ring-blue-500 text-sm" 
            rows="3" 
            placeholder="Share project updates, milestones, or questions..." 
            value={newPost} 
            onChange={e => setNewPost(e.target.value)}
          ></textarea>

          {/* Previews of selected photos */}
          {imageFiles.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2 p-2 bg-gray-50 rounded-lg border">
              {imageFiles.map((file, idx) => (
                <div key={idx} className="relative group bg-white border rounded p-1 flex items-center gap-1.5 text-xs text-gray-700">
                  <span className="truncate max-w-[140px]">📸 {file.name}</span>
                  <button 
                    type="button" 
                    onClick={() => removeSelectedFile(idx)} 
                    className="text-red-500 hover:text-red-700 font-bold px-1"
                    title="Remove"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between items-center pt-2 border-t">
            <label className="cursor-pointer text-sm font-medium text-gray-600 hover:text-blue-600 flex items-center gap-1.5">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Add Photos {imageFiles.length > 0 && `(${imageFiles.length})`}</span>
              <input 
                type="file" 
                id="image-upload"
                multiple
                accept="image/*"
                className="hidden" 
                onChange={handleFileChange} 
              />
            </label>

            <button 
              type="submit" 
              disabled={submitting}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition text-sm"
            >
              {submitting ? 'Posting...' : 'Post Update'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-gray-100 p-4 rounded-xl text-center mb-8 text-gray-600">
          Please log in to post updates.
        </div>
      )}

      <div className="space-y-6">
        {posts.map(post => {
          // Normalize images array (support both new images array and single imageUrl)
          const postImages = (post.images && post.images.length > 0)
            ? post.images
            : (post.imageUrl ? [post.imageUrl] : []);

          return (
            <div key={post._id} className="bg-white p-5 border rounded-xl shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm uppercase">
                    {(post.authorId?.name || 'U').charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 leading-tight">
                      {post.authorId?.name || 'Community Member'}
                    </h3>
                    <p className="text-xs text-gray-400">
                      {post.authorId?.role && <span className="mr-2 text-gray-500 font-medium">{post.authorId.role}</span>}
                      {new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-gray-800 whitespace-pre-wrap text-sm leading-relaxed mb-1">{post.content}</p>
              
              {/* Instagram-style swipeable carousel for photos */}
              <PostCarousel images={postImages} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UpdatesFeed;