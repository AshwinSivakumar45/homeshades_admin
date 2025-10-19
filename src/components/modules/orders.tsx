import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Eye,
  X,
  CheckCircle,
  Clock,
  AlertCircle,
  Truck,
  Package,
  User,
  MapPin,
  Phone,
  Mail,
  ShoppingBag,
  Ruler,
  FileText,
} from "lucide-react";
import Modal from "../ui/Modal";
import { apiRequest } from "../../api/apiInstance";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface OrderProduct {
  productId: string;
  productName: string;
  quantity: number;
  priceOfOneProduct: number;
  totalPriceOfProduct: number;
  _id: string;
}

interface BaseOrder {
  _id: string;
  totalPrice: number;
  status: "Ordered" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  createdAt: string;
  updatedAt: string;
  type: "readymade" | "custom";
  __v: number;
}

interface ReadymadeOrder extends BaseOrder {
  type: "readymade";
  sessionId: string;
  orderCode: string;
  customerName: string;
  phoneNumber: string;
  address: string;
  orderedProducts: OrderProduct[];
  isActive: boolean;
}

interface CustomOrder extends BaseOrder {
  type: "custom";
  categoryId?: {
    _id: string;
    mainCategoryName: string;
  };
  customerName?: string;
  phoneNumber?: string;
  address?: string;
  notes?: string;
  orderedProducts?: OrderProduct[];
  subCategories: Array<{
    _id: string;
    subCategoryId: {
      _id: string;
      title: string;
    };
    measurement: {
      windowCount: number;
      windows: Array<{
        widthCm: number;
        heightCm: number;
        widthM: number;
        heightM: number;
        areaM2: number;
        _id: string;
      }>;
    };
    selectedOptions: {
      trackType?: Array<{
        _id: string;
        type: string;
        title: string;
        pricePerMeter: number;
      }>;
      headingOption?: Array<{
        _id: string;
        type: string;
        title: string;
        pricePerMeter: number;
      }>;
      remoteOption?: Array<{
        _id: string;
        type: string;
        title: string;
        pricePerMeter: number;
      }>;
      polingOption?: Array<{
        _id: string;
        type: string;
        title: string;
        pricePerMeter: number;
      }>;
      motorCapacity?: Array<any>;
    };
    subTotal: number;
  }>;
}

type Order = ReadymadeOrder | CustomOrder;

const Orders: React.FC = () => {
  const [readymadeOrders, setReadymadeOrders] = useState<ReadymadeOrder[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState<"readymade" | "custom">(
    "readymade"
  );
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  // Type guards
  const isReadymadeOrder = (order: Order): order is ReadymadeOrder => {
    return order.type === "readymade";
  };

  const isCustomOrder = (order: Order): order is CustomOrder => {
    return order.type === "custom";
  };

  // Fetch orders for active tab
  const fetchOrders = async (page = 1, search = "") => {
    try {
      setLoading(true);
      if (activeTab === "readymade") {
        const readymadeResponse = await apiRequest(
          "GET",
          `/admin/listorder?type=readymade&page=${page}&limit=${pagination.limit}&search=${search}`
        );

        const readymadeData = readymadeResponse.data?.data || [];
        const readymadeOrdersWithType = readymadeData.map((order: any) => ({
          ...order,
          type: "readymade",
        }));

        setReadymadeOrders(readymadeOrdersWithType);
        setPagination(
          readymadeResponse.data?.meta || {
            page,
            limit: pagination.limit,
            total: readymadeData.length,
            totalPages: 1,
          }
        );
        toast.success(`${activeTab} orders fetched successfully!`, {
          autoClose: 2000,
        });
      } else {
        const customResponse = await apiRequest(
          "GET",
          `/admin/listorder?type=custom&page=${page}&limit=${pagination.limit}&search=${search}`
        );

        const customData = customResponse.data?.data || [];
        const customOrdersWithType = customData.map((order: any) => ({
          ...order,
          type: "custom",
        }));

        setCustomOrders(customOrdersWithType);
        setPagination(
          customResponse.data?.meta || {
            page,
            limit: pagination.limit,
            total: customData.length,
            totalPages: 1,
          }
        );
        toast.success(`${activeTab} orders fetched successfully!`, {
          autoClose: 2000,
        });
      }
    } catch (error: any) {
      console.error(`Error fetching ${activeTab} orders:`, error);
      toast.error(
        error.message ||
          `Failed to fetch ${activeTab} orders. Please try again.`,
        { autoClose: 3000 }
      );
      if (activeTab === "readymade") {
        setReadymadeOrders([]);
      } else {
        setCustomOrders([]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Update order status with type parameter
  const updateOrderStatus = async (
    orderId: string,
    newStatus: Order["status"],
    orderType: "readymade" | "custom"
  ) => {
    try {
      const response = await apiRequest(
        "PUT",
        `/admin/updateorder?type=${orderType}`,
        {
          orderId,
          status: newStatus,
        }
      );

      if (response.success) {
        if (orderType === "readymade") {
          setReadymadeOrders((prev) =>
            prev.map((order) =>
              order._id === orderId
                ? {
                    ...order,
                    status: newStatus,
                    updatedAt: new Date().toISOString(),
                  }
                : order
            )
          );
        } else {
          setCustomOrders((prev) =>
            prev.map((order) =>
              order._id === orderId
                ? {
                    ...order,
                    status: newStatus,
                    updatedAt: new Date().toISOString(),
                  }
                : order
            )
          );
        }
        toast.success(`Order status updated to ${newStatus}!`, {
          autoClose: 2000,
        });
      }
    } catch (error: any) {
      console.error("Error updating order status:", error);
      toast.error(
        error.message || "Failed to update order status. Please try again.",
        { autoClose: 3000 }
      );
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [activeTab]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    fetchOrders(1, e.target.value);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    fetchOrders(1, "");
    toast.info("Filters cleared.", { autoClose: 2000 });
  };

  const closeViewModal = () => {
    setViewingOrder(null);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchOrders(newPage, searchTerm);
    }
  };

  const getStatusIcon = (status: Order["status"]) => {
    switch (status) {
      case "Ordered":
        return <Clock size={16} className="text-yellow-500" />;
      case "Processing":
        return <Package size={16} className="text-orange-500" />;
      case "Shipped":
        return <Truck size={16} className="text-purple-500" />;
      case "Delivered":
        return <CheckCircle size={16} className="text-green-500" />;
      case "Cancelled":
        return <X size={16} className="text-red-500" />;
      default:
        return <AlertCircle size={16} className="text-gray-500" />;
    }
  };

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "Ordered":
        return "bg-yellow-100 text-yellow-800";
      case "Processing":
        return "bg-orange-100 text-orange-800";
      case "Shipped":
        return "bg-purple-100 text-purple-800";
      case "Delivered":
        return "bg-green-100 text-green-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getOrderTypeIcon = (type: "readymade" | "custom") => {
    switch (type) {
      case "readymade":
        return <ShoppingBag size={16} className="text-blue-500" />;
      case "custom":
        return <Ruler size={16} className="text-purple-500" />;
      default:
        return <Package size={16} className="text-gray-500" />;
    }
  };

  const getOrderTypeColor = (type: "readymade" | "custom") => {
    switch (type) {
      case "readymade":
        return "bg-blue-100 text-blue-800";
      case "custom":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Get current orders based on active tab
  const getCurrentOrders = () => {
    const orders = activeTab === "readymade" ? readymadeOrders : customOrders;

    return orders.filter((order) => {
      let searchableText = "";

      if (isReadymadeOrder(order)) {
        searchableText = `${order.orderCode || ""} ${
          order.customerName || ""
        } ${order.phoneNumber || ""}`.toLowerCase();
      } else {
        searchableText = `${
          order.categoryId?.mainCategoryName || order.customerName || "Unknown"
        } ${order._id || ""}`.toLowerCase();
      }

      const matchesSearch = searchableText.includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  };

  const currentOrders = getCurrentOrders();

  const OrderTable = ({ orders }: { orders: Order[] }) => {
    if (orders.length === 0) {
      return (
        <div className="py-12 text-center">
          <Package size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No {activeTab} orders found
          </h3>
          <p className="text-gray-600">
            {searchTerm || statusFilter !== "all"
              ? "No orders match your current filters."
              : `No ${activeTab} orders have been placed yet.`}
          </p>
          {(searchTerm || statusFilter !== "all") && (
            <button
              onClick={handleClearFilters}
              className="mt-4 inline-flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Clear all filters
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left py-4 px-6 font-semibold text-gray-900">
                {activeTab === "readymade" ? "Order Code" : "Order ID"}
              </th>
              <th className="text-left py-4 px-6 font-semibold text-gray-900">
                {activeTab === "readymade" ? "Customer" : "Category/Customer"}
              </th>
              <th className="text-left py-4 px-6 font-semibold text-gray-900">
                Details
              </th>
              <th className="text-left py-4 px-6 font-semibold text-gray-900">
                Amount
              </th>
              <th className="text-left py-4 px-6 font-semibold text-gray-900">
                Status
              </th>
              <th className="text-left py-4 px-6 font-semibold text-gray-900">
                Date
              </th>
              <th className="text-left py-4 px-6 font-semibold text-gray-900">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {orders.map((order) => (
              <tr
                key={order._id}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="py-4 px-6">
                  <div className="font-semibold text-gray-900">
                    {isReadymadeOrder(order)
                      ? order.orderCode
                      : `CUST-${order._id.slice(-6)}`}
                  </div>
                </td>
                <td className="py-4 px-6">
                  {isReadymadeOrder(order) ? (
                    <div>
                      <div className="font-medium text-gray-900">
                        {order.customerName}
                      </div>
                      <div className="text-sm text-gray-600">
                        {order.phoneNumber}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="font-medium text-gray-900">
                        {order.categoryId?.mainCategoryName ||
                          order.customerName ||
                          "Unknown"}
                      </div>
                      {order.customerName && order.categoryId && (
                        <div className="text-sm text-gray-600">
                          {order.customerName}
                        </div>
                      )}
                    </div>
                  )}
                </td>
                <td className="py-4 px-6">
                  {isReadymadeOrder(order) ? (
                    <div className="text-sm text-gray-600">
                      {order.orderedProducts.length} item(s)
                      {order.orderedProducts.length > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          {order.orderedProducts[0]?.productName}
                          {order.orderedProducts.length > 1 &&
                            ` +${order.orderedProducts.length - 1} more`}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-600">
                      {order.subCategories.length} subcategory(ies)
                      {order.subCategories.length > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          {order.subCategories[0]?.subCategoryId?.title}
                          {order.subCategories.length > 1 &&
                            ` +${order.subCategories.length - 1} more`}
                        </div>
                      )}
                    </div>
                  )}
                </td>
                <td className="py-4 px-6">
                  <div className="font-semibold text-gray-900">
                    AED {order.totalPrice}
                  </div>
                </td>
                <td className="py-4 px-6">
                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateOrderStatus(
                        order._id,
                        e.target.value as Order["status"],
                        activeTab
                      )
                    }
                    className={`px-2 py-1 rounded-lg text-xs font-medium border-none focus:ring-2 focus:ring-blue-500 ${getStatusColor(
                      order.status
                    )}`}
                    disabled={loading}
                  >
                    <option value="Ordered">Ordered</option>
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="py-4 px-6">
                  <div className="text-sm text-gray-600">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                </td>
                <td className="py-4 px-6">
                  <button
                    onClick={() => setViewingOrder(order)}
                    className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    disabled={loading}
                  >
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Render order details based on order type
  const renderOrderDetails = (order: Order) => {
    if (isReadymadeOrder(order)) {
      return (
        <>
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Customer Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <User size={16} className="text-gray-400 mr-2" />
                <span>{order.customerName || "N/A"}</span>
              </div>
              <div className="flex items-center">
                <Phone size={16} className="text-gray-400 mr-2" />
                <span>{order.phoneNumber || "N/A"}</span>
              </div>
              <div className="flex items-center col-span-2">
                <MapPin size={16} className="text-gray-400 mr-2" />
                <span>{order.address || "N/A"}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Products ({order.orderedProducts.length})
            </h3>
            <div className="space-y-3">
              {order.orderedProducts.length > 0 ? (
                order.orderedProducts.map((product, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-200 rounded-md flex items-center justify-center mr-3">
                        <Package size={16} className="text-gray-400" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {product.productName}
                        </div>
                        <div className="text-sm text-gray-600">
                          Qty: {product.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-gray-900">
                        AED {product.priceOfOneProduct} x {product.quantity}
                      </div>
                      <div className="text-sm text-gray-600">
                        Total: AED {product.totalPriceOfProduct}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-gray-600">
                  No products in this order.
                </div>
              )}
            </div>
          </div>
        </>
      );
    } else {
      return (
        <>
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Customer Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <User size={16} className="text-gray-400 mr-2" />
                <span>{order.customerName || "N/A"}</span>
              </div>
              <div className="flex items-center">
                <Phone size={16} className="text-gray-400 mr-2" />
                <span>{order.phoneNumber || "N/A"}</span>
              </div>
              <div className="flex items-center col-span-2">
                <MapPin size={16} className="text-gray-400 mr-2" />
                <span>{order.address || "N/A"}</span>
              </div>
              <div className="flex items-center col-span-2">
                <FileText size={16} className="text-gray-400 mr-2" />
                <span>{order.notes || "No notes provided"}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Category Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <Package size={16} className="text-gray-400 mr-2" />
                <span>{order.categoryId?.mainCategoryName || "N/A"}</span>
              </div>
              <div className="flex items-center">
                <Ruler size={16} className="text-gray-400 mr-2" />
                <span>{order.subCategories.length} Subcategories</span>
              </div>
            </div>
          </div>

          {order.orderedProducts && order.orderedProducts.length > 0 && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Products ({order.orderedProducts.length})
              </h3>
              <div className="space-y-3">
                {order.orderedProducts.map((product, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-200 rounded-md flex items-center justify-center mr-3">
                        <Package size={16} className="text-gray-400" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {product.productName}
                        </div>
                        <div className="text-sm text-gray-600">
                          Qty: {product.quantity}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-gray-900">
                        AED {product.priceOfOneProduct} x {product.quantity}
                      </div>
                      <div className="text-sm text-gray-600">
                        Total: AED {product.totalPriceOfProduct}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Subcategories ({order.subCategories.length})
            </h3>
            <div className="space-y-4">
              {order.subCategories.map((subCategory, index) => (
                <div
                  key={subCategory._id}
                  className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {subCategory.subCategoryId.title}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {subCategory.measurement.windowCount} window(s)
                      </p>
                    </div>
                    <span className="font-semibold text-gray-900">
                      AED {subCategory.subTotal}
                    </span>
                  </div>

                  <div className="mb-3">
                    <h5 className="text-sm font-medium text-gray-700 mb-2">
                      Measurements:
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {subCategory.measurement.windows.map(
                        (window, winIndex) => (
                          <div
                            key={window._id}
                            className="text-xs text-gray-600 bg-white p-2 rounded border"
                          >
                            Window {winIndex + 1}: {window.widthM}m x{" "}
                            {window.heightM}m (Area: {window.areaM2}m²)
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">
                      Selected Options:
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {subCategory.selectedOptions.trackType?.length ? (
                        subCategory.selectedOptions.trackType.map((option) => (
                          <span
                            key={option._id}
                            className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
                          >
                            {option.title} (AED {option.pricePerMeter}/m)
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-gray-600">None</span>
                      )}
                      {subCategory.selectedOptions.headingOption?.length ? (
                        subCategory.selectedOptions.headingOption.map(
                          (option) => (
                            <span
                              key={option._id}
                              className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded"
                            >
                              {option.title} (AED {option.pricePerMeter}/m)
                            </span>
                          )
                        )
                      ) : (
                        <span className="text-xs text-gray-600">None</span>
                      )}
                      {subCategory.selectedOptions.remoteOption?.length ? (
                        subCategory.selectedOptions.remoteOption.map(
                          (option) => (
                            <span
                              key={option._id}
                              className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded"
                            >
                              {option.title} (AED {option.pricePerMeter}/m)
                            </span>
                          )
                        )
                      ) : (
                        <span className="text-xs text-gray-600">None</span>
                      )}
                      {subCategory.selectedOptions.polingOption?.length ? (
                        subCategory.selectedOptions.polingOption.map(
                          (option) => (
                            <span
                              key={option._id}
                              className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded"
                            >
                              {option.title} (AED {option.pricePerMeter}/m)
                            </span>
                          )
                        )
                      ) : (
                        <span className="text-xs text-gray-600">None</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      );
    }
  };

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
          <h2 className="text-2xl font-bold text-gray-900">Orders</h2>
          <p className="text-gray-600">Manage customer orders and tracking</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab("readymade")}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeTab === "readymade"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
              disabled={loading}
            >
              <ShoppingBag size={20} />
              Readymade Orders
              <span
                className={`px-2 py-1 rounded-lg text-xs font-medium ${
                  activeTab === "readymade"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {readymadeOrders.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("custom")}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeTab === "custom"
                  ? "border-purple-500 text-purple-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
              disabled={loading}
            >
              <Ruler size={20} />
              Custom Orders
              <span
                className={`px-2 py-1 rounded-lg text-xs font-medium ${
                  activeTab === "custom"
                    ? "bg-purple-100 text-purple-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {customOrders.length}
              </span>
            </button>
          </nav>
        </div>

        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="flex-1 relative">
              <Search
                size={20}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder={
                  activeTab === "readymade"
                    ? "Search readymade orders by code, customer name, or phone..."
                    : "Search custom orders by category, customer name, or order ID..."
                }
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={loading}
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={loading}
              >
                <option value="all">All Status</option>
                <option value="Ordered">Ordered</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              {(searchTerm || statusFilter !== "all") && (
                <button
                  onClick={handleClearFilters}
                  className="px-3 py-2 text-gray-600 hover:text-gray-800 font-medium"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          {loading ? (
            <div className="py-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">
                Loading {activeTab} orders...
              </p>
            </div>
          ) : (
            <>
              <OrderTable orders={currentOrders} />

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
                      disabled={pagination.page === 1 || loading}
                      className="px-3 py-1 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={
                        pagination.page === pagination.totalPages || loading
                      }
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
      </div>

      {viewingOrder && (
        <Modal
          onClose={closeViewModal}
          title={`${
            isReadymadeOrder(viewingOrder) ? "Order" : "Custom Order"
          } #${
            isReadymadeOrder(viewingOrder)
              ? viewingOrder.orderCode
              : `CUST-${viewingOrder._id.slice(-6)}`
          }`}
        >
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-lg text-sm font-medium ${getOrderTypeColor(
                  viewingOrder.type
                )}`}
              >
                {viewingOrder.type === "custom"
                  ? "Custom Order"
                  : "Readymade Order"}
              </span>
              <span
                className={`px-3 py-1 rounded-lg text-sm font-medium ${getStatusColor(
                  viewingOrder.status
                )}`}
              >
                {viewingOrder.status}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Order Details
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <span
                    className={`px-2 py-1 rounded-lg text-xs font-medium ${getStatusColor(
                      viewingOrder.status
                    )}`}
                  >
                    {viewingOrder.status}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Amount
                  </label>
                  <span className="text-sm font-semibold text-gray-900">
                    AED {viewingOrder.totalPrice}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Order Date
                  </label>
                  <span className="text-sm text-gray-900">
                    {new Date(viewingOrder.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {renderOrderDetails(viewingOrder)}

            <div className="flex justify-end space-x-3">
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

export default Orders;
