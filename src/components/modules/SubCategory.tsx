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
import { SubCategory as SubCategoryType, Category } from "../../types";
import SubCategoryForm from "./SubcategoryForm";
import Modal from "../ui/Modal";
import { apiRequest } from "../../api/apiInstance";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const SubCategory: React.FC = () => {
  const [subCategories, setSubCategories] = useState<SubCategoryType[]>([]);
  const [allSubCategories, setAllSubCategories] = useState<SubCategoryType[]>(
    []
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedSubCategory, setSelectedSubCategory] =
    useState<SubCategoryType | null>(null);
  const [editingSubCategory, setEditingSubCategory] =
    useState<SubCategoryType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubCategories();
    fetchCategories();
  }, []);

  const fetchSubCategories = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("GET", "/admin/listsubcategory");
      const subCategoriesList = response.data || response;
      setAllSubCategories(subCategoriesList);
      setSubCategories(subCategoriesList);
      toast.success("Subcategories fetched successfully!", { autoClose: 2000 });
    } catch (error) {
      console.error("Error fetching sub categories:", error);
      toast.error("Failed to fetch subcategories. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await apiRequest("GET", "/admin/listcategory");
      setCategories(response.data || response);
      toast.success("Categories fetched successfully!", { autoClose: 2000 });
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to fetch categories. Please try again.");
    }
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((cat) => cat._id === categoryId);
    return category ? category.mainCategoryName : "Unknown Category";
  };

  const applyFilters = (
    search: string = searchTerm,
    status: string = filterStatus
  ) => {
    let filtered = allSubCategories;

    if (search) {
      filtered = filtered.filter((subCategory) => {
        const title = subCategory.title || "";
        const subCategoryCode = subCategory.subCategoryCode || "";
        const categoryName = getCategoryName(subCategory.categoryId) || "";
        const searchLower = search.toLowerCase();

        return (
          title.toLowerCase().includes(searchLower) ||
          subCategoryCode.toLowerCase().includes(searchLower) ||
          categoryName.toLowerCase().includes(searchLower)
        );
      });
    }

    if (status !== "all") {
      filtered = filtered.filter((subCategory) =>
        status === "active" ? subCategory.isActive : !subCategory.isActive
      );
    }

    setSubCategories(filtered);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    applyFilters(value, filterStatus);
  };

  const handleStatusFilter = (status: string) => {
    setFilterStatus(status);
    applyFilters(searchTerm, status);
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setFilterStatus("all");
    setSubCategories(allSubCategories);
    toast.info("Filters cleared.", { autoClose: 2000 });
  };

  const getStatusCount = () => {
    const activeCount = allSubCategories.filter((s) => s.isActive).length;
    const inactiveCount = allSubCategories.filter((s) => !s.isActive).length;
    return { activeCount, inactiveCount };
  };

  const { activeCount, inactiveCount } = getStatusCount();
  const totalCount = allSubCategories.length;

  const handleAddSubCategory = async (formData: FormData) => {
    try {
      await apiRequest("POST", "/admin/createsubcategory", formData, {
        "Content-Type": "multipart/form-data",
      });
      await fetchSubCategories();
      setIsFormOpen(false);
      toast.success("Subcategory created successfully!", { autoClose: 2000 });
    } catch (error) {
      console.error("Error creating sub category:", error);
      toast.error("Failed to create subcategory. Please try again.");
    }
  };

  const handleEditSubCategory = async (formData: FormData) => {
    if (editingSubCategory && editingSubCategory._id) {
      try {
        await apiRequest(
          "PUT",
          `/admin/updatesubcategory/${editingSubCategory._id}`,
          formData,
          {
            "Content-Type": "multipart/form-data",
          }
        );
        await fetchSubCategories();
        setEditingSubCategory(null);
        setIsFormOpen(false);
        toast.success("Subcategory updated successfully!", { autoClose: 2000 });
      } catch (error) {
        console.error("Error updating sub category:", error);
        toast.error("Failed to update subcategory. Please try again.");
      }
    }
  };

  const handleDeleteSubCategory = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this sub category?")) {
      try {
        await apiRequest("DELETE", `/admin/removesubcategory/${id}`);
        await fetchSubCategories();
        toast.success("Subcategory deleted successfully!", { autoClose: 2000 });
      } catch (error) {
        console.error("Error deleting sub category:", error);
        toast.error("Failed to delete subcategory. Please try again.");
      }
    }
  };

  const openEditForm = (subCategory: SubCategoryType) => {
    setEditingSubCategory(subCategory);
    setIsFormOpen(true);
  };

  const openViewModal = (subCategory: SubCategoryType) => {
    setSelectedSubCategory(subCategory);
    setIsViewModalOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingSubCategory(null);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedSubCategory(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Container */}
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

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Sub Categories</h2>
          <p className="text-gray-600">
            Manage your product sub categories
            {allSubCategories.length > 0 && (
              <span className="text-sm font-medium text-gray-900">
                ({allSubCategories.length} total)
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Sub Category
        </button>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="relative">
          <Search
            size={20}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search sub categories by title, code, or category..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>
        <div className="flex items-center justify-end">
          <div className="flex items-center space-x-1 bg-white border border-gray-200 rounded-lg p-1">
            <button
              onClick={() => handleStatusFilter("all")}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                filterStatus === "all"
                  ? "bg-purple-50 text-purple-700 border border-purple-200"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-purple-500 mr-2"></div>
              All ({totalCount})
            </button>
            <button
              onClick={() => handleStatusFilter("active")}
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
              onClick={() => handleStatusFilter("inactive")}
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

      {/* Filter Info */}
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
              {filterStatus === "active" ? "Active" : "Inactive"} sub categories
            </span>
          )}
          <button
            onClick={clearAllFilters}
            className="ml-auto text-gray-500 hover:text-gray-700 font-medium"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Sub Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subCategories.map((subCategory) => (
          <div
            key={subCategory._id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {subCategory.title}
                </h3>
                <div className="flex flex-wrap gap-2 mb-2">
                  <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                    {getCategoryName(subCategory.categoryId)}
                  </span>
                  <span className="text-sm text-purple-600 bg-purple-100 px-2 py-1 rounded">
                    {subCategory.subCategoryCode}
                  </span>
                </div>
              </div>
              <span
                className={`px-2 py-1 rounded-lg text-xs font-medium ${
                  subCategory.isActive
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {subCategory.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            {subCategory.image && (
              <div className="mb-4">
                <img
                  src={`https://api.homeshadesuae.com/admin/subcategoryImages/${subCategory.image}`}
                  alt={subCategory.title}
                  className="w-full h-32 object-cover rounded-lg"
                />
              </div>
            )}

            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Pricing:
              </h4>
              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                  Per Window: AED {subCategory.pricePerWindow.toFixed(2)}
                </span>
                <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                  Per Meter: AED {subCategory.pricePerMeter.toFixed(2)}
                </span>
              </div>
            </div>

            {subCategory.highlights && subCategory.highlights.length > 0 && (
              <div className="mb-3">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Highlights:
                </h4>
                <div className="flex flex-wrap gap-1">
                  {subCategory.highlights
                    .slice(0, 3)
                    .map((highlight, index) => (
                      <span
                        key={index}
                        className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
                      >
                        {highlight}
                      </span>
                    ))}
                  {subCategory.highlights.length > 3 && (
                    <span className="text-xs text-gray-500">
                      +{subCategory.highlights.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}

            {subCategory.features && subCategory.features.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Features:
                </h4>
                <div className="flex flex-wrap gap-1">
                  {subCategory.features.slice(0, 3).map((feature, index) => (
                    <span
                      key={index}
                      className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded"
                    >
                      {feature}
                    </span>
                  ))}
                  {subCategory.features.length > 3 && (
                    <span className="text-xs text-gray-500">
                      +{subCategory.features.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <span className="text-xs text-gray-500">
                Created {new Date(subCategory.createdAt).toLocaleDateString()}
              </span>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => openViewModal(subCategory)}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Eye size={16} />
                </button>
                <button
                  onClick={() => openEditForm(subCategory)}
                  className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDeleteSubCategory(subCategory._id)}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty states */}
      {subCategories.length === 0 && allSubCategories.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-12">
          <div className="text-center">
            <Search size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No sub categories found
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm
                ? "Try adjusting your search terms."
                : filterStatus !== "all"
                ? `No ${filterStatus} sub categories found.`
                : "No sub categories match your criteria."}
            </p>
            {(searchTerm || filterStatus !== "all") && (
              <button
                onClick={clearAllFilters}
                className="mt-4 inline-flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>
      )}

      {allSubCategories.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-12">
          <div className="text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No sub categories found
            </h3>
            <p className="text-gray-600 mb-4">
              Get started by creating your first sub category.
            </p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus size={20} className="mr-2" />
              Add Sub Category
            </button>
          </div>
        </div>
      )}

      {/* Sub Category Form Modal */}
      {isFormOpen && (
        <Modal
          onClose={closeForm}
          title={
            editingSubCategory ? "Edit Sub Category" : "Add New Sub Category"
          }
        >
          <SubCategoryForm
            subCategory={editingSubCategory}
            onSubmit={
              editingSubCategory ? handleEditSubCategory : handleAddSubCategory
            }
            onCancel={closeForm}
          />
        </Modal>
      )}

      {/* View Sub Category Modal */}
      {isViewModalOpen && selectedSubCategory && (
        <Modal onClose={closeViewModal} title="Sub Category Details" size="lg">
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {selectedSubCategory.title}
                </h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                    {getCategoryName(selectedSubCategory.categoryId)}
                  </span>
                  <span className="text-sm text-purple-600 bg-purple-100 px-2 py-1 rounded">
                    {selectedSubCategory.subCategoryCode}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-lg text-xs font-medium ${
                      selectedSubCategory.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {selectedSubCategory.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>

            {selectedSubCategory.image && (
              <div className="rounded-lg overflow-hidden">
                <img
                  src={`https://api.homeshadesuae.com/admin/subcategoryImages/${selectedSubCategory.image}`}
                  alt={selectedSubCategory.title}
                  className="w-full h-64 object-cover"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-1">
                  Price Per Window
                </h4>
                <p className="text-lg font-semibold text-gray-900">
                  AED {selectedSubCategory.pricePerWindow.toFixed(2)}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-1">
                  Price Per Meter
                </h4>
                <p className="text-lg font-semibold text-gray-900">
                  AED {selectedSubCategory.pricePerMeter.toFixed(2)}
                </p>
              </div>
            </div>

            {selectedSubCategory.description && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Description
                </h4>
                <p className="text-gray-600">
                  {selectedSubCategory.description}
                </p>
              </div>
            )}

            {selectedSubCategory.highlights &&
              selectedSubCategory.highlights.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Highlights
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedSubCategory.highlights.map((highlight, index) => (
                      <span
                        key={index}
                        className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-lg"
                      >
                        {highlight}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            {selectedSubCategory.features &&
              selectedSubCategory.features.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Features
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedSubCategory.features.map((feature, index) => (
                      <span
                        key={index}
                        className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-lg"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            <div className="pt-4 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Created:</span>
                  <p className="text-gray-900 font-medium">
                    {new Date(
                      selectedSubCategory.createdAt
                    ).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Last Updated:</span>
                  <p className="text-gray-900 font-medium">
                    {new Date(
                      selectedSubCategory.updatedAt
                    ).toLocaleDateString()}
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

export default SubCategory;
