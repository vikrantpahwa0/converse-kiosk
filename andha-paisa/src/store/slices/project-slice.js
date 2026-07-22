// src/store/slices/project-slice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { logout } from "./auth-slice";
import { fetchWithAuth } from "../../utils/retry-api-calls";

// Fetch all projects
export const getProjectsList = createAsyncThunk(
  "project/getProjectsList",
  async (_, { rejectWithValue, dispatch, getState }) => {
    try {
      const response = await fetchWithAuth(
        "/projects/list-projects",
        { method: "GET" },
        { rejectWithValue, dispatch, getState }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        return rejectWithValue(data.message || "Failed to fetch projects");
      }
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Create or update project - using JSON payload
export const createUpdateProject = createAsyncThunk(
  "project/createUpdateProject",
  async (projectData, { rejectWithValue, dispatch, getState }) => {
    try {
      const payload = {
        name: projectData.name,
        description: projectData.description || "",
        location: projectData.location || "",
        is_active: true,
      };

      if (projectData.id) {
        payload.id = projectData.id;
      }

      if (projectData.thumbnail) {
        if (typeof projectData.thumbnail === 'string') {
          payload.thumbnail = projectData.thumbnail;
        } else if (projectData.thumbnail instanceof File) {
          const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(projectData.thumbnail);
            reader.onload = () => resolve(reader.result);
            reader.onerror = (error) => reject(error);
          });
          payload.thumbnail = base64;
        }
      }

      const response = await fetchWithAuth(
        "/projects/create-update",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
        { rejectWithValue, dispatch, getState }
      );
      
      const data = await response.json();
      if (!response.ok || !data.success) {
        return rejectWithValue(data.message || "Failed to save project");
      }
      
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Delete project (soft delete)
export const deleteProject = createAsyncThunk(
  "project/deleteProject",
  async (projectId, { rejectWithValue, dispatch, getState }) => {
    try {
      const response = await fetchWithAuth(
        "/projects/create-update",
        {
          method: "POST",
          body: JSON.stringify({
            id: projectId,
            is_active: false,
          }),
        },
        { rejectWithValue, dispatch, getState }
      );
      
      const data = await response.json();
      if (!response.ok || !data.success) {
        return rejectWithValue(data.message || "Failed to delete project");
      }
      
      return projectId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ============= GALLERY CATEGORY APIS =============

// Get all gallery categories
export const getGalleryCategories = createAsyncThunk(
  "project/getGalleryCategories",
  async (_, { rejectWithValue, dispatch, getState }) => {
    try {
      const response = await fetchWithAuth(
        "/projects/gallery-category/list-all",
        { method: "GET" },
        { rejectWithValue, dispatch, getState }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        return rejectWithValue(data.message || "Failed to fetch gallery categories");
      }
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Create or update gallery category
export const createUpdateGalleryCategory = createAsyncThunk(
  "project/createUpdateGalleryCategory",
  async (categoryData, { rejectWithValue, dispatch, getState }) => {
    try {
      const response = await fetchWithAuth(
        "/projects/gallery-category/create-update",
        {
          method: "POST",
          body: JSON.stringify(categoryData),
        },
        { rejectWithValue, dispatch, getState }
      );
      
      const data = await response.json();
      if (!response.ok || !data.success) {
        return rejectWithValue(data.message || "Failed to save gallery category");
      }
      
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Delete gallery category (soft delete)
export const deleteGalleryCategory = createAsyncThunk(
  "project/deleteGalleryCategory",
  async (categoryId, { rejectWithValue, dispatch, getState }) => {
    try {
      const response = await fetchWithAuth(
        `/projects/gallery-category/${categoryId}`,
        {
          method: "DELETE",
        },
        { rejectWithValue, dispatch, getState }
      );
      
      const data = await response.json();
      if (!response.ok || !data.success) {
        return rejectWithValue(data.message || "Failed to delete gallery category");
      }
      
      return categoryId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ============= INVENTORY APIS =============

// Get all inventories
export const getInventories = createAsyncThunk(
  "project/getInventories",
  async (_, { rejectWithValue, dispatch, getState }) => {
    try {
      const response = await fetchWithAuth(
        "/projects/inventory/list-all",
        { method: "GET" },
        { rejectWithValue, dispatch, getState }
      );
      const data = await response.json();
      if (!response.ok || !data.success) {
        return rejectWithValue(data.message || "Failed to fetch inventories");
      }
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Create or update inventory
export const createUpdateInventory = createAsyncThunk(
  "project/createUpdateInventory",
  async (inventoryData, { rejectWithValue, dispatch, getState }) => {
    try {
      const response = await fetchWithAuth(
        "/projects/inventory/create-update",
        {
          method: "POST",
          body: JSON.stringify(inventoryData),
        },
        { rejectWithValue, dispatch, getState }
      );
      
      const data = await response.json();
      if (!response.ok || !data.success) {
        return rejectWithValue(data.message || "Failed to save inventory");
      }
      
      return data.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Delete inventory (soft delete)
export const deleteInventory = createAsyncThunk(
  "project/deleteInventory",
  async (inventoryId, { rejectWithValue, dispatch, getState }) => {
    try {
      const response = await fetchWithAuth(
        `/projects/inventory/${inventoryId}`,
        {
          method: "DELETE",
        },
        { rejectWithValue, dispatch, getState }
      );
      
      const data = await response.json();
      if (!response.ok || !data.success) {
        return rejectWithValue(data.message || "Failed to delete inventory");
      }
      
      return inventoryId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  projects: [],
  galleryCategories: [],
  inventories: [],
  isLoading: false,
  error: null,
  successMessage: null,
};

const projectSlice = createSlice({
  name: "project",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    clearProjects: (state) => {
      state.projects = [];
      state.galleryCategories = [];
      state.inventories = [];
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Projects List
      .addCase(getProjectsList.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getProjectsList.fulfilled, (state, action) => {
        state.isLoading = false;
        state.projects = action.payload || [];
      })
      .addCase(getProjectsList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Create/Update Project
      .addCase(createUpdateProject.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createUpdateProject.fulfilled, (state, action) => {
        state.isLoading = false;
        state.successMessage = action.payload?.message || "Project saved successfully!";
      })
      .addCase(createUpdateProject.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Delete Project
      .addCase(deleteProject.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.isLoading = false;
        state.successMessage = "Project deleted successfully!";
        state.projects = state.projects.filter(
          (project) => project.id !== action.payload
        );
      })
      .addCase(deleteProject.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // ============= GALLERY CATEGORY REDUCERS =============
      
      // Get Gallery Categories
      .addCase(getGalleryCategories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getGalleryCategories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.galleryCategories = action.payload || [];
      })
      .addCase(getGalleryCategories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Create/Update Gallery Category
      .addCase(createUpdateGalleryCategory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createUpdateGalleryCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.successMessage = action.payload?.message || "Gallery category saved successfully!";
      })
      .addCase(createUpdateGalleryCategory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Delete Gallery Category
      .addCase(deleteGalleryCategory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteGalleryCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.successMessage = "Gallery category deleted successfully!";
        state.galleryCategories = state.galleryCategories.filter(
          (category) => category.id !== action.payload
        );
      })
      .addCase(deleteGalleryCategory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // ============= INVENTORY REDUCERS =============
      
      // Get Inventories
      .addCase(getInventories.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getInventories.fulfilled, (state, action) => {
        state.isLoading = false;
        state.inventories = action.payload || [];
      })
      .addCase(getInventories.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Create/Update Inventory
      .addCase(createUpdateInventory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createUpdateInventory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.successMessage = action.payload?.message || "Inventory saved successfully!";
      })
      .addCase(createUpdateInventory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Delete Inventory
      .addCase(deleteInventory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteInventory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.successMessage = "Inventory deleted successfully!";
        state.inventories = state.inventories.filter(
          (inventory) => inventory.id !== action.payload
        );
      })
      .addCase(deleteInventory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Clear state on logout
      .addCase(logout, (state) => {
        state.projects = [];
        state.galleryCategories = [];
        state.inventories = [];
        state.isLoading = false;
        state.error = null;
        state.successMessage = null;
      });
  },
});

export const { clearError, clearSuccessMessage, clearProjects } = projectSlice.actions;
export default projectSlice.reducer;