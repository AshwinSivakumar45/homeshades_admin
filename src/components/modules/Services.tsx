import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Clock,
  DollarSign,
  X,
  Check,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Service } from "../../types";
import ServiceForm from "./ServiceForm";
import Modal from "../ui/Modal";
import { apiRequest } from "../../api/apiInstance";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Services: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [allServices, setAllServices] = useState<Service[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [viewingService, setViewingService] = useState<Service | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setIsLoading(true);
      const servicesData = await apiRequest("GET", "/admin/listservice");
      console.log("data", servicesData.data.data);
      const servicesList = servicesData.data.data || [];
      setAllServices(servicesList);
      setServices(servicesList);
      toast.success("Services fetched successfully!", { autoClose: 2000 });
    } catch (err: any) {
      console.error("Error fetching services:", err);
      toast.error(err.message || "Failed to fetch services. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  console.log("service", services);

  const applyFilters = (
    search: string = searchTerm,
    status: string = filterStatus
  ) => {
    let filtered = allServices;

    if (search) {
      filtered = filtered.filter((service) => {
        if (!service) return false;
        const title = service.title || "";
        const description = service.description || "";
        const searchLower = search.toLowerCase();

        return (
          title.toLowerCase().includes(searchLower) ||
          description.toLowerCase().includes(searchLower)
        );
      });
    }

    if (status !== "all") {
      filtered = filtered.filter((service) =>
        status === "active" ? service.isActive : !service.isActive
      );
    }

    setServices(filtered);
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
    setServices(allServices);
    toast.info("Filters cleared.", { autoClose: 2000 });
  };

  const getStatusCount = () => {
    const activeCount = allServices.filter((s) => s.isActive).length;
    const inactiveCount = allServices.filter((s) => !s.isActive).length;
    return { activeCount, inactiveCount };
  };

  const { activeCount, inactiveCount } = getStatusCount();
  const totalCount = allServices.length;

  const handleAddService = async (formData: FormData) => {
    try {
      setIsLoading(true);
      const response = await apiRequest(
        "POST",
        "/admin/createservice",
        formData,
        {
          "Content-Type": "multipart/form-data",
        }
      );
      console.log("datum", response.data.data);
      await fetchServices();
      setIsFormOpen(false);
      toast.success("Service created successfully!", { autoClose: 2000 });
    } catch (err: any) {
      console.error("Error creating service:", err);
      toast.error(err.message || "Failed to create service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditService = async (formData: FormData) => {
    if (!editingService || !editingService._id) return;

    try {
      setIsLoading(true);
      const response = await apiRequest(
        "PUT",
        `/admin/updateservice/${editingService._id}`,
        formData,
        {
          "Content-Type": "multipart/form-data",
        }
      );

      await fetchServices();
      setEditingService(null);
      setIsFormOpen(false);
      toast.success("Service updated successfully!", { autoClose: 2000 });
    } catch (err: any) {
      console.error("Error updating service:", err);
      toast.error(err.message || "Failed to update service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this service?")) {
      try {
        setIsLoading(true);
        await apiRequest("DELETE", `/admin/deleteservice/${id}`);
        await fetchServices();
        toast.success("Service deleted successfully!", { autoClose: 2000 });
      } catch (err: any) {
        console.error("Error deleting service:", err);
        toast.error(
          err.message || "Failed to delete service. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  const openEditForm = (service: Service) => {
    setEditingService(service);
    setIsFormOpen(true);
  };

  const openViewModal = (service: Service) => {
    setViewingService(service);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingService(null);
  };

  const closeViewModal = () => {
    setViewingService(null);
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
          <h2 className="text-2xl font-bold text-gray-900">Services</h2>
          <p className="text-gray-600">
            Manage your service offerings
            {allServices.length > 0 && (
              <span className="text-sm font-medium text-gray-900">
                ({allServices.length} total)
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          disabled={isLoading}
        >
          <Plus size={20} className="mr-2" />
          Add Service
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
            placeholder="Search services..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            disabled={isLoading}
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
              disabled={isLoading}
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
              disabled={isLoading}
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
              disabled={isLoading}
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
              {filterStatus === "active" ? "Active" : "Inactive"} services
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

      {isLoading && services.length === 0 && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      )}

      {!isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {services.map((service) => (
            <div
              key={service._id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {service.title}
                  </h3>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                      {service.duration}
                    </span>
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded-lg text-xs font-medium ${
                    service.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {service.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {service.image && (
                <div className="mb-4">
                  <img
                    src={`https://api.homeshadesuae.com/admin/serviceImages/${service.image}`}
                    alt={service.title}
                    className="w-full h-48 object-cover rounded-lg"
                  />
                </div>
              )}

              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {service.description}
              </p>

              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center text-sm font-semibold text-gray-900">
                  <DollarSign size={16} className="mr-1" />
                  {service.price.currency} {service.price.base}
                  {service.price.additional > 0 && (
                    <span className="text-xs text-gray-500 ml-1">
                      + {service.price.additional} additional
                    </span>
                  )}
                </div>
              </div>

              {service.whatsIncluded && service.whatsIncluded.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    What's Included:
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {service.whatsIncluded
                      .slice(0, 3)
                      .map((feature: any, index: number) => (
                        <span
                          key={index}
                          className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
                        >
                          {feature}
                        </span>
                      ))}
                    {service.whatsIncluded.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{service.whatsIncluded.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                {service.createdAt && (
                  <span className="text-xs text-gray-500">
                    Created {new Date(service.createdAt).toLocaleDateString()}
                  </span>
                )}
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => openViewModal(service)}
                    className="p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    onClick={() => openEditForm(service)}
                    className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() =>
                      service._id && handleDeleteService(service._id)
                    }
                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && services.length === 0 && allServices.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-12">
          <div className="text-center">
            <Search size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No services found
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm
                ? "Try adjusting your search terms."
                : filterStatus !== "all"
                ? `No ${filterStatus} services found.`
                : "No services match your criteria."}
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

      {!isLoading && allServices.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-12">
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus size={24} className="text-purple-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No services yet
            </h3>
            <p className="text-gray-600 mb-4">
              Get started by creating your first service.
            </p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus size={20} className="mr-2" />
              Add Service
            </button>
          </div>
        </div>
      )}

      {isFormOpen && (
        <Modal
          onClose={closeForm}
          title={editingService ? "Edit Service" : "Add New Service"}
        >
          <ServiceForm
            service={editingService}
            onSubmit={editingService ? handleEditService : handleAddService}
            onCancel={closeForm}
            isLoading={isLoading}
          />
        </Modal>
      )}

      {viewingService && (
        <Modal onClose={closeViewModal} title={viewingService.title}>
          <div className="space-y-6">
            {viewingService.image && (
              <div className="mb-4">
                <img
                  src={`https://api.homeshadesuae.com/admin/serviceImages/${viewingService.image}`}
                  alt={viewingService.title}
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <span
                  className={`px-2 py-1 rounded-lg text-xs font-medium ${
                    viewingService.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {viewingService.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration
                </label>
                <span className="text-sm text-gray-900 flex items-center">
                  <Clock size={16} className="mr-1" />
                  {viewingService.duration}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pricing
              </label>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    Base Price:
                  </span>
                  <span className="text-lg font-semibold text-gray-900">
                    {viewingService.price.currency} {viewingService.price.base}
                  </span>
                </div>
                {viewingService.price.additional > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      Additional Charges:
                    </span>
                    <span className="text-sm font-medium text-gray-900">
                      {viewingService.price.currency}{" "}
                      {viewingService.price.additional}
                    </span>
                  </div>
                )}
                <div className="border-t border-gray-200 mt-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      Total:
                    </span>
                    <span className="text-lg font-bold text-purple-600">
                      {viewingService.price.currency}{" "}
                      {viewingService.price.base +
                        viewingService.price.additional}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <p className="text-gray-600 bg-gray-50 p-4 rounded-lg">
                {viewingService.description}
              </p>
            </div>

            {viewingService.whatsIncluded &&
              viewingService.whatsIncluded.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    What's Included
                  </label>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <ul className="space-y-2">
                      {viewingService.whatsIncluded.map(
                        (feature: any, index: number) => (
                          <li key={index} className="flex items-start">
                            <Check
                              size={16}
                              className="text-green-500 mr-2 mt-0.5 flex-shrink-0"
                            />
                            <span className="text-gray-700">{feature}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                </div>
              )}

            {viewingService.createdAt && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Created Date
                </label>
                <p className="text-sm text-gray-600">
                  {new Date(viewingService.createdAt).toLocaleDateString(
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
            )}

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                onClick={() => {
                  closeViewModal();
                  openEditForm(viewingService);
                }}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
              >
                <Edit size={16} className="inline mr-2" />
                Edit Service
              </button>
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

export default Services;
