import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import AdminLayout from "../../components/common/admin-app-layout";
import { Plus, X, Edit, Building2, Home } from "lucide-react";
import {
  getProjectsList,
  getInventories,
  createUpdateInventory,
  deleteInventory,
  clearError,
  clearSuccessMessage,
} from "../../store/slices/project-slice";

export default function AdminProjectInventory() {
  const dispatch = useDispatch();
  const { projects, inventories, isLoading, error, successMessage } = useSelector(
    (state) => state.project || {
      projects: [],
      inventories: [],
      isLoading: false,
      error: null,
      successMessage: null,
    },
  );

  const [form, setForm] = useState({
    project_id: "",
    tower_name: "",
  });
  const [units, setUnits] = useState([]);
  const [currentUnit, setCurrentUnit] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [openItemId, setOpenItemId] = useState(null);

  // Fetch projects and inventories on mount
  useEffect(() => {
    dispatch(getProjectsList());
    dispatch(getInventories());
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
      tower_name: item.tower_name || "",
    });
    setUnits(item.units || []);
    setIsEditMode(true);
    document
      .getElementById("inventory-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingItem(null);
    setForm({
      project_id: "",
      tower_name: "",
    });
    setUnits([]);
    setCurrentUnit("");
    setIsEditMode(false);
  };

  // Unit handlers
  const addUnit = () => {
    if (!currentUnit.trim()) {
      alert("Please enter a unit name");
      return;
    }

    setUnits([...units, { name: currentUnit.trim() }]);
    setCurrentUnit("");
  };

  const removeUnit = (index) => {
    setUnits(units.filter((_, i) => i !== index));
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addUnit();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.project_id) {
      alert("Please select a project");
      return;
    }
    if (!form.tower_name.trim()) {
      alert("Please enter tower name");
      return;
    }

    const itemData = {
      project_id: parseInt(form.project_id),
      tower_name: form.tower_name.trim(),
      units: units,
      is_active: true,
    };

    if (isEditMode && editingItem) {
      itemData.id = editingItem.id;
    }

    try {
      await dispatch(createUpdateInventory(itemData)).unwrap();
      await dispatch(getInventories()); // Refresh the list
      alert(
        isEditMode
          ? "Inventory updated successfully!"
          : "Inventory created successfully!"
      );
      cancelEdit();
    } catch (error) {
      console.error("Error saving inventory:", error);
      alert(error || "Failed to save inventory");
    }
  };

  const handleDeleteItem = async (itemId, itemName) => {
    if (window.confirm(`Are you sure you want to delete "${itemName}"?`)) {
      try {
        await dispatch(deleteInventory(itemId)).unwrap();
        await dispatch(getInventories());
        alert("Inventory deleted successfully!");
      } catch (error) {
        console.error("Error deleting inventory:", error);
        alert(error || "Failed to delete inventory");
      }
    }
  };

  // Helper function to get project name by id
  const getProjectName = (projectId) => {
    const project = projects.find((p) => p.id === projectId);
    return project ? project.name : projectId;
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">
          Manage Project Inventory
        </h1>
        <p className="text-sm text-gray-500">
          Add and manage towers/buildings and their units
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
              {isEditMode ? "Edit Inventory" : "Add to Inventory"}
            </h3>

            <form
              id="inventory-form"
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
                  Tower/Building Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g., Tower A, Building 1, etc."
                  value={form.tower_name}
                  onChange={(e) =>
                    setForm({ ...form, tower_name: e.target.value })
                  }
                  className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  required
                />
              </div>

              {/* Units Section */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Units
                </label>

                {/* Add Unit */}
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    placeholder="Enter unit name (e.g., 1A, 2B, Penthouse)"
                    value={currentUnit}
                    onChange={(e) => setCurrentUnit(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="flex-1 border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  />
                  <button
                    type="button"
                    onClick={addUnit}
                    className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>

                {/* Units List */}
                {units.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-2">
                      {units.length} unit{units.length !== 1 ? "s" : ""}:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {units.map((unit, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                        >
                          <Home className="w-3 h-3" />
                          {unit.name}
                          <button
                            type="button"
                            onClick={() => removeUnit(index)}
                            className="hover:text-red-600 transition"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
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
              Existing Inventory
            </h3>

            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {isLoading && inventories.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8">
                  Loading...
                </p>
              )}

              {!isLoading && inventories.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-8">
                  No inventory added yet. Add your first item!
                </p>
              )}

              {inventories.map((item) => (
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
                          <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-5 h-5 text-emerald-600" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-800 text-lg">
                              {item.tower_name}
                            </h4>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                                {getProjectName(item.project_id)}
                              </span>
                              <span className="text-xs text-gray-400">
                                {item.unit_count || 0} units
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
                          onClick={() => handleDeleteItem(item.id, item.tower_name)}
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
                      {item.units && item.units.length > 0 ? (
                        <div>
                          <h5 className="text-sm font-medium text-slate-600 mb-2">
                            Units:
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {item.units.map((unit, idx) => (
                              <span
                                key={idx}
                                className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm flex items-center gap-1"
                              >
                                <Home className="w-3 h-3" />
                                {unit.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400 italic">
                          No units added
                        </p>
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