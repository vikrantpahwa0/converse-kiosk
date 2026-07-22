import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import AdminLayout from "../components/common/admin-app-layout";
import {
  getProjectsList,
  createUpdateProject,
  deleteProject,
  clearError,
  clearSuccessMessage,
} from "../store/slices/project-slice";

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { projects, isLoading, error, successMessage } = useSelector(
    (state) => state.project
  );

  const [form, setForm] = useState({
    name: "",
    description: "",
    location: "",
    thumbnail: null,
  });
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [openProjectId, setOpenProjectId] = useState(null);
  const fileInputRef = useRef(null);

  // Fetch projects on component mount
  useEffect(() => {
    dispatch(getProjectsList());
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

  const toggleProject = (projectId) => {
    setOpenProjectId(openProjectId === projectId ? null : projectId);
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, thumbnail: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setForm({
      name: project.name,
      description: project.description || "",
      location: project.location || "",
      thumbnail: null,
    });
    setThumbnailPreview(project.thumbnail);
    setIsEditMode(true);
    document
      .getElementById("project-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDeleteProject = async (projectId, projectName) => {
    if (window.confirm(`Are you sure you want to delete "${projectName}"?`)) {
      try {
        await dispatch(deleteProject(projectId)).unwrap();
      } catch (err) {
        console.error("Error deleting project:", err);
      }
    }
  };

  const cancelEdit = () => {
    setEditingProject(null);
    setForm({
      name: "",
      description: "",
      location: "",
      thumbnail: null,
    });
    setThumbnailPreview(null);
    setIsEditMode(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    if (!form.name.trim()) {
      // Set error locally or handle via state
      return;
    }

    try {
      const projectData = {
        name: form.name,
        description: form.description || "",
        location: form.location || "",
        thumbnail: "", // Default to empty string
      };

      // If there's a thumbnail file, use it
      if (form.thumbnail && typeof form.thumbnail === 'object') {
        projectData.thumbnail = form.thumbnail;
      }

      if (isEditMode && editingProject) {
        projectData.id = editingProject.id;
        // If no new thumbnail selected, keep the existing one
        if (!form.thumbnail) {
          projectData.thumbnail = editingProject.thumbnail || "";
        }
      }

      const result = await dispatch(createUpdateProject(projectData)).unwrap();
      
      // Refetch the list to get updated data
      await dispatch(getProjectsList());
      
      cancelEdit();
    } catch (err) {
      console.error("Error saving project:", err);
    }
  };

  return (
    <AdminLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">
          Manage Projects
        </h1>
        <p className="text-sm text-gray-500">
          Create and manage your projects
        </p>
      </div>

      {/* Success/Error Messages */}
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
        {/* CREATE/EDIT FORM */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-xl shadow p-5 sticky top-4">
            <h3 className="text-lg font-semibold mb-4 text-slate-700">
              {isEditMode ? "Edit Project" : "Create New Project"}
            </h3>

            <form
              id="project-form"
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Project Name *
                </label>
                <input
                  type="text"
                  placeholder="Enter project name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  placeholder="Enter project description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows="3"
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Location (Google Maps URL)
                </label>
                <input
                  type="url"
                  placeholder="https://maps.google.com/..."
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Thumbnail Image
                </label>
                <div className="flex items-center gap-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailChange}
                    className="flex-1 text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                  />
                </div>
                {thumbnailPreview && (
                  <div className="mt-3">
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="w-32 h-32 object-cover rounded-lg border border-gray-200"
                    />
                  </div>
                )}
                {!thumbnailPreview && (
                  <p className="text-xs text-gray-400 mt-1">
                    Upload a thumbnail image for the project (optional)
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-emerald-500 text-white py-2 rounded-lg hover:bg-emerald-600 transition mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading
                    ? "Saving..."
                    : isEditMode
                    ? "Update Project"
                    : "Create Project"}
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

        {/* LIST - Existing Projects */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-xl shadow p-5">
            <h3 className="text-lg font-semibold mb-4 text-slate-700">
              Existing Projects
            </h3>

            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {isLoading && projects.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8">
                  Loading projects...
                </p>
              )}

              {!isLoading && projects.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8">
                  No projects created yet. Create your first project!
                </p>
              )}

              {projects.map((project) => (
                <div
                  key={project.id}
                  className="border rounded-lg overflow-hidden bg-white hover:shadow-md transition-shadow duration-200"
                >
                  {/* Project Header */}
                  <div className="p-4 bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => toggleProject(project.id)}
                        className="flex-1 text-left group"
                      >
                        <div className="flex items-center gap-3">
                          <svg
                            className={`w-5 h-5 text-gray-400 transition-transform duration-300 group-hover:text-gray-600 ${
                              openProjectId === project.id ? "rotate-180" : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                          <h4 className="font-semibold text-slate-800 text-lg">
                            {project.name}
                          </h4>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              project.is_active
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {project.is_active ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-1 ml-7">
                          <p className="text-xs text-gray-400 line-clamp-1">
                            {project.description || "No description"}
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(project.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </button>

                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleEditProject(project)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                          title="Edit Project"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteProject(project.id, project.name)
                          }
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                          title="Delete Project"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Project Details - Collapsible */}
                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${
                      openProjectId === project.id
                        ? "max-h-[500px]"
                        : "max-h-0"
                    }`}
                  >
                    <div className="p-4 border-t bg-gray-50">
                      {project.thumbnail && (
                        <div className="mb-3">
                          <h5 className="text-sm font-medium text-slate-600 mb-2">
                            Thumbnail:
                          </h5>
                          <img
                            src={project.thumbnail}
                            alt={project.name}
                            className="w-full max-h-48 object-cover rounded-lg"
                            onError={(e) => {
                              e.target.src =
                                "https://via.placeholder.com/300x200?text=No+Image";
                            }}
                          />
                        </div>
                      )}

                      {project.description && (
                        <div className="mb-3">
                          <h5 className="text-sm font-medium text-slate-600 mb-1">
                            Description:
                          </h5>
                          <p className="text-sm text-slate-700">
                            {project.description}
                          </p>
                        </div>
                      )}

                      {project.location && (
                        <div>
                          <h5 className="text-sm font-medium text-slate-600 mb-1">
                            Location:
                          </h5>
                          <a
                            href={project.location}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-emerald-600 hover:text-emerald-700 underline break-all"
                          >
                            View on Google Maps
                          </a>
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
    </AdminLayout>
  );
}