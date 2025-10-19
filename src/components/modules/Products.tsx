import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  X,
  Package,
  Image as ImageIcon,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Product, Category } from "../../types";
import ProductForm from "./ProductForm";
import Modal from "../ui/Modal";
import { apiRequest, handleApiError } from "../../api/apiInstance";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AxiosError } from "axios";

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const fetchProducts = async (page = 1, search = "") => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString(),
      });

      if (search) {
        params.append("search", search);
      }

      const response = await apiRequest(
        "GET",
        `/admin/listproduct?${params.toString()}`
      );

      const productsData = response.data.products;
      if (Array.isArray(productsData)) {
        setAllProducts(productsData);
        applyFilters(productsData, search, filterStatus, page);
        toast.success("Products fetched successfully!", { autoClose: 2000 });
      } else {
        throw new Error("Unexpected response format");
      }
    } catch (error) {
      handleApiError(error);
      toast.error("Failed to fetch products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (
    productsList: Product[],
    search: string,
    status: string,
    page: number
  ) => {
    let filtered = productsList;

    if (search) {
      filtered = filtered.filter(
        (product) =>
          product.productName.toLowerCase().includes(search.toLowerCase()) ||
          product.productCode.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (status !== "all") {
      filtered = filtered.filter((product) =>
        status === "active" ? product.isActive : !product.isActive
      );
    }

    const totalPages = Math.ceil(filtered.length / pagination.limit);
    const startIndex = (page - 1) * pagination.limit;
    const paginatedProducts = filtered.slice(
      startIndex,
      startIndex + pagination.limit
    );

    setProducts(paginatedProducts);
    setPagination((prev) => ({
      ...prev,
      page,
      total: filtered.length,
      totalPages,
    }));
  };

  const fetchCategories = async () => {
    try {
      const response = await apiRequest("GET", "/admin/listallcategory");
      const categoriesData = response.data || [];
      if (Array.isArray(categoriesData)) {
        setCategories(categoriesData);
        toast.success("Categories fetched successfully!", { autoClose: 2000 });
      } else {
        throw new Error("Unexpected response format");
      }
    } catch (error) {
      handleApiError(error);
      toast.error("Failed to fetch categories. Please try again.");
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    try {
      await apiRequest("DELETE", `/admin/removeproduct/${productId}`, {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      });
      fetchProducts(pagination.page, searchTerm);
      toast.success("Product deleted successfully!", { autoClose: 2000 });
    } catch (error) {
      handleApiError(error);
      toast.error("Failed to delete product. Please try again.");
    }
  };

  const handleViewProduct = (product: Product) => {
    setViewingProduct(product);
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    applyFilters(allProducts, value, filterStatus, 1);
  };

  const handleStatusFilter = (status: string) => {
    setFilterStatus(status);
    applyFilters(allProducts, searchTerm, status, 1);
  };

  const getStatusCount = () => {
    const activeCount = allProducts.filter((p) => p.isActive).length;
    const inactiveCount = allProducts.filter((p) => !p.isActive).length;
    return { activeCount, inactiveCount };
  };

  const handleAddProduct = async (productData: FormData) => {
    try {
      const response = await apiRequest(
        "POST",
        "/admin/createproduct",
        productData,
        {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        }
      );
      toast.success("Product created successfully!", { autoClose: 2000 });
      setIsFormOpen(false);
      fetchProducts(pagination.page, searchTerm);
    } catch (err: unknown) {
      const error = err as AxiosError<{ message?: string }>;
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to create product";
      toast.error(message);
      handleApiError(error);
      throw error;
    }
  };

  const handleEditProduct = async (
    productData: FormData,
    productId: string
  ) => {
    try {
      const response = await apiRequest(
        "PUT",
        `/admin/updateproduct/${productId}`,
        productData,
        {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        }
      );
      setEditingProduct(null);
      setIsFormOpen(false);
      fetchProducts(pagination.page, searchTerm);
      toast.success("Product updated successfully!", { autoClose: 2000 });
    } catch (error) {
      handleApiError(error);
      toast.error("Failed to update product. Please try again.");
      throw error;
    }
  };

  const openEditForm = async (product: Product) => {
    if (categories.length === 0) {
      try {
        await fetchCategories();
      } catch (error) {
        handleApiError(error);
        toast.error("Failed to load categories. Please try again.");
        return;
      }
    }
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
  };

  const closeViewModal = () => {
    setViewingProduct(null);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      applyFilters(allProducts, searchTerm, filterStatus, newPage);
    }
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setFilterStatus("all");
    fetchProducts(1, "");
    toast.info("Filters cleared.", { autoClose: 2000 });
  };

  const { activeCount, inactiveCount } = getStatusCount();
  const totalCount = allProducts.length;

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
          <h2 className="text-2xl font-bold text-gray-900">Products</h2>
          <p className="text-gray-600">
            Manage your product inventory
            {allProducts.length > 0 && (
              <span className="text-sm font-medium text-gray-900">
                ({allProducts.length} total)
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Product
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
            placeholder="Search products..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="flex items-center justify-end">
          <div className="flex items-center space-x-1 bg-white border border-gray-200 rounded-lg p-1">
            <button
              onClick={() => handleStatusFilter("all")}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                filterStatus === "all"
                  ? "bg-blue-50 text-blue-700 border border-blue-200"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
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
              {filterStatus === "active" ? "Active" : "Inactive"} products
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

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="py-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading products...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-4 px-6 font-semibold text-gray-900">
                      Product
                    </th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-900">
                      Category
                    </th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-900">
                      Price
                    </th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-900">
                      Status
                    </th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.map((product) => (
                    <tr
                      key={product._id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center">
                          {product.productImages &&
                          product.productImages.length > 0 ? (
                            <img
                              src={`https://api.homeshadesuae.com/admin/productImages/${product.productImages[0]}`}
                              alt={product.productName}
                              className="w-12 h-12 object-cover rounded-md mr-3"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-gray-200 rounded-md flex items-center justify-center mr-3">
                              <ImageIcon size={20} className="text-gray-400" />
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-gray-900">
                              {product.productName}
                            </div>
                            <div className="text-sm text-gray-600">
                              {product.productCode}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-lg text-sm">
                          {product.mainCategory?.mainCategoryName ||
                            "Uncategorized"}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <span className="font-semibold text-gray-900">
                            AED {product.price}
                          </span>
                          {product.strikePrice && (
                            <span className="text-sm text-gray-500 line-through">
                              AED {product.strikePrice}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`px-2 py-1 rounded-lg text-xs font-medium ${
                            product.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleViewProduct(product)}
                            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View details"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => openEditForm(product)}
                            className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                            title="Edit product"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product._id)}
                            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete product"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {products.length === 0 && (
              <div className="py-12 text-center">
                <Package size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No products found
                </h3>
                <p className="text-gray-600">
                  {searchTerm
                    ? "Try adjusting your search terms."
                    : filterStatus !== "all"
                    ? `No ${filterStatus} products found.`
                    : "Get started by adding your first product."}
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
            )}

            {pagination.totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  )}{" "}
                  of {pagination.total} results
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="px-3 py-1 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                    className="px-3 py-1 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {isFormOpen && (
        <Modal
          onClose={closeForm}
          title={editingProduct ? "Edit Product" : "Add New Product"}
        >
          <ProductForm
            product={editingProduct}
            categories={categories}
            onSubmit={
              editingProduct
                ? (data) => handleEditProduct(data, editingProduct._id)
                : handleAddProduct
            }
            onCancel={closeForm}
          />
        </Modal>
      )}

      {viewingProduct && (
        <Modal onClose={closeViewModal} title={viewingProduct.productName}>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                Product Details
              </h3>
              <div className="mt-4 space-y-2">
                <p>
                  <strong>Code:</strong> {viewingProduct.productCode}
                </p>
                <p>
                  <strong>Category:</strong>{" "}
                  {viewingProduct.mainCategory?.mainCategoryName ||
                    "Uncategorized"}
                </p>
                <p>
                  <strong>Price:</strong> AED {viewingProduct.price}
                </p>
                {viewingProduct.strikePrice && (
                  <p>
                    <strong>Strike Price:</strong> AED{" "}
                    {viewingProduct.strikePrice}
                  </p>
                )}
                <p>
                  <strong>Status:</strong>{" "}
                  {viewingProduct.isActive ? "Active" : "Inactive"}
                </p>
                {viewingProduct.productDescription && (
                  <p>
                    <strong>Description:</strong>{" "}
                    {viewingProduct.productDescription}
                  </p>
                )}
              </div>
            </div>

            {viewingProduct.productImages &&
              viewingProduct.productImages.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900">Images</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {viewingProduct.productImages.map((image, index) => (
                      <img
                        key={index}
                        src={`https://api.homeshadesuae.com/admin/productImages/${image}`}
                        alt={`${viewingProduct.productName} ${index + 1}`}
                        className="w-24 h-24 object-cover rounded-md"
                      />
                    ))}
                  </div>
                </div>
              )}

            {viewingProduct.features && viewingProduct.features.length > 0 && (
              <div>
                <h3 className="text-lg font-medium text-gray-900">Features</h3>
                <ul className="mt-2 list-disc list-inside">
                  {viewingProduct.features.map((feature, index) => (
                    <li key={index}>{feature}</li>
                  ))}
                </ul>
              </div>
            )}

            {viewingProduct.benefits && viewingProduct.benefits.length > 0 && (
              <div>
                <h3 className="text-lg font-medium text-gray-900">Benefits</h3>
                <ul className="mt-2 list-disc list-inside">
                  {viewingProduct.benefits.map((benefit, index) => (
                    <li key={index}>{benefit}</li>
                  ))}
                </ul>
              </div>
            )}

            {viewingProduct.considerations &&
              viewingProduct.considerations.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    Considerations
                  </h3>
                  <ul className="mt-2 list-disc list-inside">
                    {viewingProduct.considerations.map(
                      (consideration, index) => (
                        <li key={index}>{consideration}</li>
                      )
                    )}
                  </ul>
                </div>
              )}

            <div className="flex justify-end">
              <button
                onClick={closeViewModal}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Products;
