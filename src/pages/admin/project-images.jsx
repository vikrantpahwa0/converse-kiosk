// src/pages/admin/AdminProjectGallery.jsx
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import AdminLayout from "../../components/common/admin-app-layout";
import { Plus, X, Image as ImageIcon, Edit, Video, Play } from "lucide-react";
import {
  getProjectsList,
  getGalleryCategories,
  createUpdateGalleryCategory,
  deleteGalleryCategory,
  clearError,
  clearSuccessMessage,
} from "../../store/slices/project-slice";

// Get backend URL from environment
const BE_URL = import.meta.env.VITE_BE_URL || 'http://localhost:3000';

// Helper function to get proper video URL
const getVideoUrl = (url) => {
  if (!url) return '';
  
  // If it's a full URL (YouTube, Vimeo, etc.) or already has http/https, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // If it's a local path (starts with /), prepend BE_URL
  if (url.startsWith('/')) {
    return `${BE_URL}${url}`;
  }
  
  // If it's a relative path without leading slash, add it
  return `${BE_URL}/${url}`;
};

// Helper function to check if URL is YouTube
const isYouTubeUrl = (url) => {
  if (!url) return false;
  return url.includes('youtube.com/watch') || 
         url.includes('youtu.be/') || 
         url.includes('youtube.com/embed/') ||
         url.includes('youtube.com/shorts/');
};

// Helper function to get YouTube embed URL
const getYouTubeEmbedUrl = (url) => {
  if (!url) return '';
  
  // Handle youtu.be format
  if (url.includes('youtu.be/')) {
    const videoId = url.split('youtu.be/')[1]?.split('?')[0]?.split('&')[0];
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
  }
  
  // Handle youtube.com/watch?v= format
  if (url.includes('youtube.com/watch')) {
    const urlParams = new URLSearchParams(url.split('?')[1]);
    const videoId = urlParams.get('v');
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
  }
  
  // Handle youtube.com/shorts/ format
  if (url.includes('youtube.com/shorts/')) {
    const videoId = url.split('youtube.com/shorts/')[1]?.split('?')[0];
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
  }
  
  // If it's already an embed URL, return as is
  if (url.includes('youtube.com/embed/')) {
    return url;
  }
  
  return url;
};

// Helper function to get YouTube thumbnail
const getYouTubeThumbnail = (url) => {
  if (!url) return '';
  
  let videoId = '';
  
  // Extract video ID from various YouTube URL formats
  if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1]?.split('?')[0]?.split('&')[0];
  } else if (url.includes('youtube.com/watch')) {
    const urlParams = new URLSearchParams(url.split('?')[1]);
    videoId = urlParams.get('v');
  } else if (url.includes('youtube.com/shorts/')) {
    videoId = url.split('youtube.com/shorts/')[1]?.split('?')[0];
  } else if (url.includes('youtube.com/embed/')) {
    videoId = url.split('youtube.com/embed/')[1]?.split('?')[0];
  }
  
  if (videoId) {
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  }
  
  return '';
};

export default function AdminProjectGallery() {
  const dispatch = useDispatch();
  const { projects, galleryCategories, isLoading, error, successMessage } = useSelector(
    (state) => state.project || {
      projects: [],
      galleryCategories: [],
      isLoading: false,
      error: null,
      successMessage: null,
    },
  );

  const [form, setForm] = useState({
    project_id: "",
    gallery_category_name: "",
    media_type: "image", // "image" or "video"
  });
  
  // Image states
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  
  // Video states - each video is an object with thumbnail, file/url
  const [videos, setVideos] = useState([]);
  const [existingVideos, setExistingVideos] = useState([]);
  const [currentVideo, setCurrentVideo] = useState({
    thumbnail: null,
    thumbnailPreview: null,
    file: null,
    url: "",
    type: "url", // "url" or "file"
  });
  
  const [editingItem, setEditingItem] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [openItemId, setOpenItemId] = useState(null);
  const [previewMedia, setPreviewMedia] = useState(null);
  const [previewType, setPreviewType] = useState(null);

  // Fetch projects and gallery categories on mount
  useEffect(() => {
    dispatch(getProjectsList());
    dispatch(getGalleryCategories());
  }, [dispatch]);

  // Clear messages after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        dispatch(clearSuccessMessage());
      }, 3000);
      return () => clearTimeout(timer);
    }
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error, dispatch]);

  const toggleItem = (itemId) => {
    setOpenItemId(openItemId === itemId ? null : itemId);
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setForm({
      project_id: item.project_id || "",
      gallery_category_name: item.gallery_category_name || "",
      media_type: item.media_type || "image",
    });

    if (item.media_type === "image") {
      if (item.images && Array.isArray(item.images)) {
        setExistingImages(item.images.map((img) => ({
          id: img.id,
          path: img.path,
          display_order: img.display_order || 0,
        })));
      } else {
        setExistingImages([]);
      }
      setImageFiles([]);
      setImagePreviews([]);
      setVideos([]);
      setExistingVideos([]);
    } else {
      // Video
      if (item.videos && Array.isArray(item.videos)) {
        setExistingVideos(item.videos.map((video) => ({
          id: video.id,
          url: video.url,
          thumbnail: video.thumbnail,
          display_order: video.display_order || 0,
        })));
      } else {
        setExistingVideos([]);
      }
      setVideos([]);
      setImageFiles([]);
      setImagePreviews([]);
      setExistingImages([]);
    }

    setIsEditMode(true);
    document
      .getElementById("gallery-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingItem(null);
    setForm({
      project_id: "",
      gallery_category_name: "",
      media_type: "image",
    });
    setImageFiles([]);
    setImagePreviews([]);
    setExistingImages([]);
    setVideos([]);
    setExistingVideos([]);
    setCurrentVideo({
      thumbnail: null,
      thumbnailPreview: null,
      file: null,
      url: "",
      type: "url",
    });
    setIsEditMode(false);
  };

  // Image handlers
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const validFiles = files.filter((file) => file.type.startsWith("image/"));
    if (validFiles.length !== files.length) {
      alert("Please upload only image files");
      return;
    }

    const newPreviews = validFiles.map((file) => URL.createObjectURL(file));
    setImagePreviews([...imagePreviews, ...newPreviews]);
    setImageFiles([...imageFiles, ...validFiles]);
    e.target.value = "";
  };

  const removeNewImage = (index) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
    setImageFiles(imageFiles.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index) => {
    setExistingImages(existingImages.filter((_, i) => i !== index));
  };

  // Video handlers
  const handleVideoThumbnailUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file for thumbnail");
      return;
    }

    setCurrentVideo({
      ...currentVideo,
      thumbnail: file,
    });
    const reader = new FileReader();
    reader.onloadend = () => {
      setCurrentVideo(prev => ({
        ...prev,
        thumbnailPreview: reader.result
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleVideoFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      alert("Please upload a video file");
      return;
    }

    setCurrentVideo({
      ...currentVideo,
      file: file,
      type: "file",
      url: URL.createObjectURL(file),
    });
    e.target.value = "";
  };

  const handleVideoUrlChange = (e) => {
    setCurrentVideo({
      ...currentVideo,
      url: e.target.value,
      type: "url",
      file: null,
    });
  };

  const addVideo = () => {
    if (!currentVideo.url && !currentVideo.file) {
      alert("Please add a video URL or upload a video file");
      return;
    }

    // Validate URL if it's a URL type
    if (currentVideo.type === "url" && currentVideo.url) {
      try {
        new URL(currentVideo.url);
      } catch {
        alert("Please enter a valid URL");
        return;
      }
    }

    setVideos([...videos, {
      id: Date.now(),
      url: currentVideo.url,
      file: currentVideo.file,
      thumbnail: currentVideo.thumbnail,
      thumbnailPreview: currentVideo.thumbnailPreview,
      type: currentVideo.type,
    }]);

    // Reset current video
    setCurrentVideo({
      thumbnail: null,
      thumbnailPreview: null,
      file: null,
      url: "",
      type: "url",
    });
  };

  const removeVideo = (index) => {
    setVideos(videos.filter((_, i) => i !== index));
  };

  const removeExistingVideo = (index) => {
    setExistingVideos(existingVideos.filter((_, i) => i !== index));
  };

  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.project_id) {
      alert("Please select a project");
      return;
    }
    if (!form.gallery_category_name.trim()) {
      alert("Please enter gallery category name");
      return;
    }

    const mediaData = [];

    if (form.media_type === "image") {
      const totalImages = existingImages.length + imageFiles.length;
      if (totalImages === 0 && !isEditMode) {
        alert("Please upload at least one image");
        return;
      }

      existingImages.forEach((img) => {
        if (img.id) {
          mediaData.push({ id: img.id });
        }
      });

      for (const file of imageFiles) {
        const base64 = await convertFileToBase64(file);
        mediaData.push({ base64String: base64 });
      }
    } else {
      // Video
      const totalVideos = existingVideos.length + videos.length;
      if (totalVideos === 0 && !isEditMode) {
        alert("Please add at least one video");
        return;
      }

      existingVideos.forEach((video) => {
        if (video.id) {
          mediaData.push({ id: video.id });
        }
      });

      for (const video of videos) {
        const videoData = {};
        
        if (video.thumbnail) {
          const base64Thumbnail = await convertFileToBase64(video.thumbnail);
          videoData.thumbnail = base64Thumbnail;
        }
        
        if (video.type === "url") {
          videoData.url = video.url;
        } else if (video.type === "file" && video.file) {
          const base64Video = await convertFileToBase64(video.file);
          videoData.file = base64Video;
        }
        
        mediaData.push(videoData);
      }
    }

    const itemData = {
      project_id: parseInt(form.project_id),
      name: form.gallery_category_name.trim(),
      media_type: form.media_type,
      media: mediaData,
      is_active: true,
    };

    if (isEditMode && editingItem) {
      itemData.id = editingItem.id;
    }

    try {
      const result = await dispatch(createUpdateGalleryCategory(itemData)).unwrap();
      await dispatch(getGalleryCategories()); // Refresh the list
      alert(
        isEditMode
          ? "Gallery updated successfully!"
          : "Gallery created successfully!"
      );
      cancelEdit();
    } catch (error) {
      console.error("Error saving gallery:", error);
      alert(error || "Failed to save gallery");
    }
  };

  const handleDeleteCategory = async (categoryId, categoryName) => {
    if (window.confirm(`Are you sure you want to delete "${categoryName}"?`)) {
      try {
        await dispatch(deleteGalleryCategory(categoryId)).unwrap();
        await dispatch(getGalleryCategories()); // Refresh the list
        alert("Gallery category deleted successfully!");
      } catch (error) {
        console.error("Error deleting gallery category:", error);
        alert(error || "Failed to delete gallery category");
      }
    }
  };

  // Render video player based on URL type
  const renderVideoPlayer = (url, poster, className = "w-full h-20 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition", onClick) => {
    if (!url) return null;
    
    const videoUrl = getVideoUrl(url);
    
    // If it's a YouTube URL, render iframe with click handler
    if (isYouTubeUrl(url)) {
      const embedUrl = getYouTubeEmbedUrl(url);
      const thumbnailUrl = getYouTubeThumbnail(url) || poster;
      
      return (
        <div 
          className={`relative ${className} overflow-hidden bg-black`}
          onClick={onClick}
        >
          <img 
            src={thumbnailUrl} 
            alt="YouTube thumbnail"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = poster || 'https://via.placeholder.com/100/4ade80/1a1a1a?text=YouTube';
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/50 transition">
            <Play className="w-8 h-8 text-white opacity-90 hover:opacity-100 transition" />
          </div>
        </div>
      );
    }
    
    // Otherwise render video tag
    return (
      <video
        src={videoUrl}
        poster={poster}
        className={className}
        onClick={onClick}
      />
    );
  };

  // Render video preview modal content
  const renderVideoPreview = (url) => {
    if (!url) return null;
    
    // If it's a YouTube URL, render iframe
    if (isYouTubeUrl(url)) {
      const embedUrl = getYouTubeEmbedUrl(url);
      return (
        <div className="relative w-full max-w-4xl aspect-video">
          <iframe
            src={`${embedUrl}?autoplay=1&rel=0&modestbranding=1`}
            className="w-full h-full rounded-lg"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="YouTube video"
            frameBorder="0"
          />
        </div>
      );
    }
    
    // Otherwise render video tag
    return (
      <video
        src={url}
        controls
        className="max-w-full max-h-[90vh] rounded-lg"
        autoPlay
      />
    );
  };

  // Cleanup preview URLs
  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => URL.revokeObjectURL(url));
      videos.forEach((video) => {
        if (video.url && video.url.startsWith('blob:')) {
          URL.revokeObjectURL(video.url);
        }
      });
    };
  }, [imagePreviews, videos]);

  // Helper function to get project name by id
  const getProjectName = (projectId) => {
    const project = projects.find((p) => p.id === projectId);
    return project ? project.name : projectId;
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">
          Manage Project Gallery
        </h1>
        <p className="text-sm text-gray-500">
          Add and manage images and videos for your projects
        </p>
      </div>

      {successMessage && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg">
          {successMessage}
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <div className="bg-white rounded-xl shadow p-5 sticky top-4">
            <h3 className="text-lg font-semibold mb-4 text-slate-700">
              {isEditMode ? "Edit Gallery" : "Add to Gallery"}
            </h3>

            <form
              id="gallery-form"
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Project *
                </label>
                <select
                  value={form.project_id}
                  onChange={(e) =>
                    setForm({ ...form, project_id: e.target.value })
                  }
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                >
                  <option value="">Select Project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Gallery Category Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g., Exterior, Interior, Promotional Video"
                  value={form.gallery_category_name}
                  onChange={(e) =>
                    setForm({ ...form, gallery_category_name: e.target.value })
                  }
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Media Type *
                </label>
                <select
                  value={form.media_type}
                  onChange={(e) => {
                    setForm({ ...form, media_type: e.target.value });
                    // Reset media states when switching type
                    setImageFiles([]);
                    setImagePreviews([]);
                    setExistingImages([]);
                    setVideos([]);
                    setExistingVideos([]);
                    setCurrentVideo({
                      thumbnail: null,
                      thumbnailPreview: null,
                      file: null,
                      url: "",
                      type: "url",
                    });
                  }}
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
              </div>

              {/* Image Upload Section */}
              {form.media_type === "image" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Images *
                  </label>

                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="flex-1 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-center cursor-pointer hover:border-emerald-500 transition-colors"
                    >
                      <ImageIcon className="w-5 h-5 mx-auto text-gray-400" />
                      <span className="text-sm text-gray-500">
                        Click to upload images
                      </span>
                    </label>
                  </div>

                  {existingImages.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs text-gray-500 mb-2">
                        Existing Images:
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {existingImages.map((img, index) => (
                          <div
                            key={`existing-${index}`}
                            className="relative group"
                          >
                            <img
                              src={img.path}
                              alt={`Existing ${index + 1}`}
                              className="w-full h-20 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition"
                              onClick={() => {
                                setPreviewMedia(img.path);
                                setPreviewType("image");
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => removeExistingImage(index)}
                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 transition"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {imagePreviews.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs text-gray-500 mb-2">New Images:</p>
                      <div className="grid grid-cols-3 gap-2">
                        {imagePreviews.map((url, index) => (
                          <div key={`new-${index}`} className="relative group">
                            <img
                              src={url}
                              alt={`New ${index + 1}`}
                              className="w-full h-20 object-cover rounded-lg border border-gray-200"
                            />
                            <button
                              type="button"
                              onClick={() => removeNewImage(index)}
                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 transition"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-gray-400 mt-1">
                    {existingImages.length + imagePreviews.length} image
                    {existingImages.length + imagePreviews.length !== 1 ? "s" : ""}
                    {isEditMode &&
                      ` (${existingImages.length} existing, ${imageFiles.length} new)`}
                  </p>
                </div>
              )}

              {/* Video Upload Section */}
              {form.media_type === "video" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Videos *
                  </label>

                  {/* Add Video Button */}
                  <div className="flex items-center gap-2 mb-3">
                    <button
                      type="button"
                      onClick={() => {
                        // Scroll to video form
                        document.getElementById("video-form")?.scrollIntoView({ 
                          behavior: "smooth", 
                          block: "center" 
                        });
                      }}
                      className="flex-1 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-emerald-500 transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus className="w-5 h-5 text-emerald-500" />
                      <span className="text-sm text-gray-600 font-medium">Add Video</span>
                    </button>
                  </div>

                  {/* Video Form */}
                  <div id="video-form" className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-3">
                    <div className="space-y-3">
                      {/* Video Thumbnail */}
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Thumbnail (Optional)
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleVideoThumbnailUpload}
                          className="w-full text-sm text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                        />
                        {currentVideo.thumbnailPreview && (
                          <div className="mt-2">
                            <img
                              src={currentVideo.thumbnailPreview}
                              alt="Video thumbnail"
                              className="w-24 h-16 object-cover rounded-lg border border-gray-200"
                            />
                          </div>
                        )}
                      </div>

                      {/* Video URL Input */}
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Video URL
                        </label>
                        <input
                          type="url"
                          placeholder="Enter video URL (YouTube, Vimeo, etc.)"
                          value={currentVideo.url}
                          onChange={handleVideoUrlChange}
                          className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                        />
                      </div>

                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-center text-xs">
                          <span className="px-3 bg-gray-50 text-gray-400">OR</span>
                        </div>
                      </div>

                      {/* Video File Upload */}
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Upload Video File
                        </label>
                        <input
                          type="file"
                          accept="video/*"
                          onChange={handleVideoFileUpload}
                          className="w-full text-sm text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                        />
                        {currentVideo.file && (
                          <p className="text-xs text-emerald-600 mt-1">
                            Selected: {currentVideo.file.name}
                          </p>
                        )}
                      </div>

                      {/* Add Video Button */}
                      <button
                        type="button"
                        onClick={addVideo}
                        className="w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition flex items-center justify-center gap-2 text-sm font-medium"
                      >
                        <Plus className="w-4 h-4" />
                        Add This Video
                      </button>
                    </div>
                  </div>

                  {/* Existing Videos */}
                  {existingVideos.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs text-gray-500 mb-2">
                        Existing Videos:
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {existingVideos.map((video, index) => (
                          <div
                            key={`existing-video-${index}`}
                            className="relative group"
                          >
                            {renderVideoPlayer(
                              video.url,
                              video.thumbnail,
                              "w-full h-20 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition",
                              () => {
                                setPreviewMedia(getVideoUrl(video.url));
                                setPreviewType("video");
                              }
                            )}
                            <button
                              type="button"
                              onClick={() => removeExistingVideo(index)}
                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 transition"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* New Videos */}
                  {videos.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs text-gray-500 mb-2">New Videos:</p>
                      <div className="grid grid-cols-3 gap-2">
                        {videos.map((video, index) => (
                          <div key={`new-video-${index}`} className="relative group">
                            {renderVideoPlayer(
                              video.url,
                              video.thumbnailPreview,
                              "w-full h-20 object-cover rounded-lg border border-gray-200",
                              () => {
                                setPreviewMedia(getVideoUrl(video.url));
                                setPreviewType("video");
                              }
                            )}
                            <button
                              type="button"
                              onClick={() => removeVideo(index)}
                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 transition"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-gray-400 mt-1">
                    {existingVideos.length + videos.length} video
                    {existingVideos.length + videos.length !== 1 ? "s" : ""}
                    {isEditMode &&
                      ` (${existingVideos.length} existing, ${videos.length} new)`}
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-emerald-500 text-white py-2 rounded-lg hover:bg-emerald-600 transition mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading
                    ? "Saving..."
                    : isEditMode
                      ? "Update"
                      : "Create"}
                </button>

                {isEditMode && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition mt-4"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white rounded-xl shadow p-5">
            <h3 className="text-lg font-semibold mb-4 text-slate-700">
              Existing Gallery Items
            </h3>

            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {isLoading && galleryCategories.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8">
                  Loading...
                </p>
              )}

              {!isLoading && galleryCategories.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8">
                  No gallery items added yet. Add your first item!
                </p>
              )}

              {galleryCategories.map((item) => (
                <div
                  key={item.id}
                  className="border rounded-lg overflow-hidden bg-white hover:shadow-md transition-shadow duration-200"
                >
                  <div className="p-4 bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => toggleItem(item.id)}
                        className="flex-1 text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                            {item.media_type === "image" ? (
                              <img
                                src={
                                  item.images && item.images.length > 0
                                    ? item.images[0].path
                                    : "https://via.placeholder.com/100/4ade80/1a1a1a?text=No+Image"
                                }
                                alt={item.gallery_category_name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.src =
                                    "https://via.placeholder.com/100/4ade80/1a1a1a?text=No+Image";
                                }}
                              />
                            ) : (
                              renderVideoPlayer(
                                item.videos && item.videos.length > 0 ? item.videos[0].url : '',
                                item.videos && item.videos.length > 0 ? item.videos[0].thumbnail : '',
                                "w-full h-full object-cover"
                              )
                            )}
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-800 text-lg">
                              {item.gallery_category_name}
                            </h4>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                                {getProjectName(item.project_id)}
                              </span>
                              <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                                {item.media_type === "image" ? "📷 Images" : "🎬 Videos"}
                              </span>
                              <span className="text-xs text-gray-400">
                                {item.media_type === "image" 
                                  ? item.images ? item.images.length : 0
                                  : item.videos ? item.videos.length : 0} items
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>

                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleEditItem(item)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                          title="Edit"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(item.id, item.gallery_category_name)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                          title="Delete"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${
                      openItemId === item.id
                        ? "max-h-[500px]"
                        : "max-h-0"
                    }`}
                  >
                    <div className="p-4 border-t bg-gray-50">
                      {item.media_type === "image" && item.images && item.images.length > 0 && (
                        <div>
                          <h5 className="text-sm font-medium text-slate-600 mb-2">
                            Images:
                          </h5>
                          <div className="grid grid-cols-4 gap-2">
                            {item.images.map((img, idx) => (
                              <div key={idx} className="relative group">
                                <img
                                  src={img.path}
                                  alt={`Image ${idx + 1}`}
                                  className="w-full h-20 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition"
                                  onClick={() => {
                                    setPreviewMedia(img.path);
                                    setPreviewType("image");
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {item.media_type === "video" && item.videos && item.videos.length > 0 && (
                        <div>
                          <h5 className="text-sm font-medium text-slate-600 mb-2">
                            Videos:
                          </h5>
                          <div className="grid grid-cols-4 gap-2">
                            {item.videos.map((video, idx) => (
                              <div key={idx} className="relative group">
                                {renderVideoPlayer(
                                  video.url,
                                  video.thumbnail,
                                  "w-full h-20 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition",
                                  () => {
                                    setPreviewMedia(getVideoUrl(video.url));
                                    setPreviewType("video");
                                  }
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Media Preview Modal */}
      {previewMedia && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={(e) => {
            // Only close if clicking on the backdrop, not the content
            if (e.target === e.currentTarget) {
              setPreviewMedia(null);
              setPreviewType(null);
            }
          }}
        >
          <div className="relative max-w-4xl max-h-[90vh] p-4">
            {previewType === "image" ? (
              <img
                src={previewMedia}
                alt="Preview"
                className="max-w-full max-h-[90vh] object-contain rounded-lg"
              />
            ) : (
              renderVideoPreview(previewMedia)
            )}
            <button
              onClick={() => {
                setPreviewMedia(null);
                setPreviewType(null);
              }}
              className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white rounded-full p-2 transition"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}