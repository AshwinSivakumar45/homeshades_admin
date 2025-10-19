import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Category } from "../../types";
import CategoryForm from "./CategoryForm";
import Modal from "../ui/Modal";
import { apiRequest } from "../../api/apiInstance";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all"); // "all", "active", "inactive"
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("GET", "/admin/listallcategory");
      setCategories(response.data || response);
      toast.success("Categories fetched successfully!", { autoClose: 2000 });
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to fetch categories. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter((category) => {
    const matchesSearch =
      category.mainCategoryName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      category.categoryCode?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && category.isActive) ||
      (filterStatus === "inactive" && !category.isActive);

    return matchesSearch && matchesStatus;
  });

  const getStatusCount = () => {
    const activeCount = categories.filter((c) => c.isActive).length;
    const inactiveCount = categories.filter((c) => !c.isActive).length;
    return { activeCount, inactiveCount };
  };

  const handleAddCategory = async (formData: FormData) => {
    try {
      const response = await apiRequest(
        "POST",
        "/admin/createcategory",
        formData,
        {
          "Content-Type": "multipart/form-data",
        }
      );
      setCategories((prev) => [...prev, response.data || response]);
      setIsFormOpen(false);
      toast.success("Category created successfully!", { autoClose: 2000 });
    } catch (error) {
      console.error("Error creating category:", error);
      toast.error("Failed to create category. Please try again.");
    }
  };

  const handleEditCategory = async (formData: FormData) => {
    if (editingCategory && editingCategory._id) {
      try {
        const response = await apiRequest(
          "PUT",
          `/admin/updatecategory/${editingCategory._id}`,
          formData,
          {
            "Content-Type": "multipart/form-data",
          }
        );
        setCategories((prev) =>
          prev.map((c) =>
            c._id === editingCategory._id ? response.data || response : c
          )
        );
        setEditingCategory(null);
        setIsFormOpen(false);
        toast.success("Category updated successfully!", { autoClose: 2000 });
      } catch (error) {
        console.error("Error updating category:", error);
        toast.error("Failed to update category. Please try again.");
      }
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm("Are you sure you want to delete this category?")) {
      try {
        await apiRequest("DELETE", `/admin/removecategory/${id}`);
        setCategories((prev) => prev.filter((c) => c._id !== id));
        toast.success("Category deleted successfully!", { autoClose: 2000 });
      } catch (error) {
        console.error("Error deleting category:", error);
        toast.error("Failed to delete category. Please try again.");
      }
    }
  };

  const openEditForm = (category: Category) => {
    setEditingCategory(category);
    setIsFormOpen(true);
  };

  const openViewModal = (category: Category) => {
    setSelectedCategory(category);
    setIsViewModalOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingCategory(null);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedCategory(null);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterStatus("all");
    toast.info("Filters cleared.", { autoClose: 2000 });
  };

  const { activeCount, inactiveCount } = getStatusCount();
  const totalCount = categories.length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Categories</h2>
          <p className="text-gray-600">
            Organize your products by categories
            {categories.length > 0 && (
              <span className="text-sm font-medium text-gray-900">
                ({categories.length} total)
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="relative">
          <Search
            size={20}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          />
        </div>

        <div className="flex items-center justify-end">
          <div className="flex items-center space-x-1 bg-white border border-gray-200 rounded-lg p-1">
            <button
              onClick={() => setFilterStatus("all")}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                filterStatus === "all"
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
              All ({totalCount})
            </button>
            <button
              onClick={() => setFilterStatus("active")}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                filterStatus === "active"
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <CheckCircle size={16} className="mr-2 text-green-500" />
              Active ({activeCount})
            </button>
            <button
              onClick={() => setFilterStatus("inactive")}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                filterStatus === "inactive"
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <XCircle size={16} className="mr-2 text-red-500" />
              Inactive ({inactiveCount})
            </button>
          </div>
        </div>
      </div>

      {(searchTerm || filterStatus !== "all") && (
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
          {searchTerm && (
            <span className="flex items-center">
              <Search size={14} className="mr-1" />
              Showing results for "{searchTerm}"
            </span>
          )}
          {filterStatus !== "all" && (
            <span className="flex items-center">
              {filterStatus === "active" ? (
                <CheckCircle size={14} className="mr-1 text-green-500" />
              ) : (
                <XCircle size={14} className="mr-1 text-red-500" />
              )}
              {filterStatus === "active" ? "Active" : "Inactive"} categories
            </span>
          )}
          <button
            onClick={clearFilters}
            className="ml-auto text-gray-500 hover:text-gray-700 font-medium"
          >
            Clear filters
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories.map((category) => (
          <div
            key={category._id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {category.mainCategoryName}
                </h3>
                {category.categoryCode && (
                  <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                    {category.categoryCode}
                  </span>
                )}
              </div>
              <div className="flex flex-col items-end gap-1">
                <span
                  className={`px-2 py-1 rounded-lg text-xs font-medium ${
                    category.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {category.isActive ? "Active" : "Inactive"}
                </span>
                <span
                  className={`px-2 py-1 rounded-lg text-xs font-medium ${
                    category.isShopCategory
                      ? "bg-blue-100 text-blue-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {category.isShopCategory ? "Shop" : "Non-Shop"}
                </span>
              </div>
            </div>

            {category.mainCategoryImage && (
              <div className="mb-4">
                <img
                  src={`https://api.homeshadesuae.com/admin/categoryImages/${category.mainCategoryImage}`}
                  alt={category.mainCategoryName}
                  className="w-full h-32 object-cover rounded-lg"
                />
              </div>
            )}

            <p className="text-gray-600 text-sm mb-4 line-clamp-3">
              {category.description}
            </p>

            {category.features && category.features.length > 0 && (
              <div className="mb-4">
                <div className="flex flex-wrap gap-1">
                  {category.features.slice(0, 3).map((feature, index) => (
                    <span
                      key={index}
                      className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
                    >
                      {feature}
                    </span>
                  ))}
                  {category.features.length > 3 && (
                    <span className="text-xs text-gray-500">
                      +{category.features.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <span className="text-xs text-gray-500">
                Created {new Date(category.createdAt!).toLocaleDateString()}
              </span>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => openViewModal(category)}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="View details"
                >
                  <Eye size={16} />
                </button>
                <button
                  onClick={() => openEditForm(category)}
                  className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                  title="Edit category"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDeleteCategory(category._id!)}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete category"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCategories.length === 0 && categories.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-12">
          <div className="text-center">
            <Search size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No categories found
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm
                ? "Try adjusting your search terms."
                : filterStatus !== "all"
                ? `No ${filterStatus} categories found.`
                : "No categories match your criteria."}
            </p>
            <button
              onClick={clearFilters}
              className="inline-flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Clear all filters
            </button>
          </div>
        </div>
      )}

      {categories.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-12">
          <div className="text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No categories found
            </h3>
            <p className="text-gray-600 mb-4">
              Get started by creating your first category.
            </p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus size={20} className="mr-2" />
              Add Category
            </button>
          </div>
        </div>
      )}

      {isFormOpen && (
        <Modal
          onClose={closeForm}
          title={editingCategory ? "Edit Category" : "Add New Category"}
        >
          <CategoryForm
            category={editingCategory}
            onSubmit={editingCategory ? handleEditCategory : handleAddCategory}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {isViewModalOpen && selectedCategory && (
        <Modal onClose={closeViewModal} title="Category Details" size="lg">
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {selectedCategory.mainCategoryName}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedCategory.categoryCode && (
                    <span className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded">
                      Code: {selectedCategory.categoryCode}
                    </span>
                  )}
                  <span
                    className={`text-sm px-3 py-1 rounded ${
                      selectedCategory.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {selectedCategory.isActive ? "Active" : "Inactive"}
                  </span>
                  <span
                    className={`text-sm px-3 py-1 rounded ${
                      selectedCategory.isShopCategory
                        ? "bg-blue-100 text-blue-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {selectedCategory.isShopCategory
                      ? "Shop Category"
                      : "Non-Shop Category"}
                  </span>
                </div>
              </div>
            </div>

            {selectedCategory.mainCategoryImage && (
              <div className="rounded-lg overflow-hidden">
                <img
                  src={`https://api.homeshadesuae.com/admin/categoryImages/${selectedCategory.mainCategoryImage}`}
                  alt={selectedCategory.mainCategoryName}
                  className="w-full h-64 object-cover"
                />
              </div>
            )}

            {selectedCategory.description && (
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  Description
                </h4>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
                  {selectedCategory.description}
                </p>
              </div>
            )}

            {selectedCategory.features &&
              selectedCategory.features.length > 0 && (
                <div>
                  <h4 className="text-lg font-medium text-gray-900 mb-2">
                    Features
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedCategory.features.map((feature, index) => (
                      <div
                        key={index}
                        className="flex items-center bg-blue-50 rounded-lg p-3"
                      >
                        <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                        <span className="text-blue-800">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="pt-4 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Created:</span>
                  <p className="text-gray-900 font-medium">
                    {selectedCategory.createdAt &&
                      new Date(selectedCategory.createdAt).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Last Updated:</span>
                  <p className="text-gray-900 font-medium">
                    {selectedCategory.updatedAt &&
                      new Date(selectedCategory.updatedAt).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Categories;
