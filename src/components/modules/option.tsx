import React, { useState, useEffect } from "react";
import { Plus, Search, Filter, Edit, Trash2, Eye } from "lucide-react";
import { Option } from "../../types";
import OptionForm from "./OptionForm";
import Modal from "../ui/Modal";
import { apiRequest } from "../../api/apiInstance";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Options: React.FC = () => {
  const [options, setOptions] = useState<Option[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);
  const [editingOption, setEditingOption] = useState<Option | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>("all");

  useEffect(() => {
    fetchOptions();
  }, []);

  const fetchOptions = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("GET", "/admin/getoptions");
      const optionsData = response.data || response;
      if (Array.isArray(optionsData)) {
        setOptions(optionsData);
        toast.success("Options fetched successfully!", { autoClose: 2000 });
      } else {
        throw new Error("Unexpected response format");
      }
    } catch (error) {
      console.error("Error fetching options:", error);
      toast.error("Failed to fetch options. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const filteredOptions = options.filter((option) => {
    const matchesSearch =
      option.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      option.type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filterType === "all" || option.type === filterType;

    return matchesSearch && matchesFilter;
  });

  const handleAddOption = async (formData: FormData) => {
    try {
      const response = await apiRequest(
        "POST",
        "/admin/createoptions",
        formData,
        {
          "Content-Type": "multipart/form-data",
        }
      );
      const newOption = response.data || response;
      setOptions((prev) => [...prev, newOption]);
      setIsFormOpen(false);
      toast.success("Option created successfully!", { autoClose: 2000 });
    } catch (error) {
      console.error("Error creating option:", error);
      toast.error("Failed to create option. Please try again.");
    }
  };

  const handleEditOption = async (formData: FormData) => {
    if (editingOption && editingOption._id) {
      try {
        const response = await apiRequest(
          "PUT",
          `/admin/updateoptions/${editingOption._id}`,
          formData,
          {
            "Content-Type": "multipart/form-data",
          }
        );
        const updatedOption = response.data || response;
        setOptions((prev) =>
          prev.map((o) =>
            o._id === editingOption._id ? updatedOption : o
          )
        );
        setEditingOption(null);
        setIsFormOpen(false);
        toast.success("Option updated successfully!", { autoClose: 2000 });
      } catch (error) {
        console.error("Error updating option:", error);
        toast.error("Failed to update option. Please try again.");
      }
    }
  };

  const handleDeleteOption = async (id: string) => {
    if (confirm("Are you sure you want to delete this option?")) {
      try {
        await apiRequest("DELETE", `/admin/deleteoptions/${id}`);
        setOptions((prev) => prev.filter((o) => o._id !== id));
        toast.success("Option deleted successfully!", { autoClose: 2000 });
      } catch (error) {
        console.error("Error deleting option:", error);
        toast.error("Failed to delete option. Please try again.");
      }
    }
  };

  const openEditForm = (option: Option) => {
    setEditingOption(option);
    setIsFormOpen(true);
  };

  const openViewModal = (option: Option) => {
    setSelectedOption(option);
    setIsViewModalOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingOption(null);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedOption(null);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterType("all");
    toast.info("Filters cleared.", { autoClose: 2000 });
  };

  const getTypeBadgeColor = (type: string) => {
    const colors = {
      trackType: "bg-purple-100 text-purple-800",
      headingOption: "bg-blue-100 text-blue-800",
      motorCapacity: "bg-orange-100 text-orange-800",
      remoteOption: "bg-green-100 text-green-800",
      polingOption: "bg-red-100 text-red-800",
    };
    return colors[type as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const getTypeDisplayName = (type: string) => {
    const displayNames: { [key: string]: string } = {
      trackType: "Track Type",
      headingOption: "Heading Option",
      motorCapacity: "Motor Capacity",
      remoteOption: "Remote Option",
      polingOption: "Poling Option",
    };
    return displayNames[type] || type;
  };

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
          <h2 className="text-2xl font-bold text-gray-900">Options</h2>
          <p className="text-gray-600">Manage your product options</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Option
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search
            size={20}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search options by title or type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          />
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
        >
          <option value="all">All Types</option>
          <option value="trackType">Track Type</option>
          <option value="headingOption">Heading Option</option>
          <option value="motorCapacity">Motor Capacity</option>
          <option value="remoteOption">Remote Option</option>
          <option value="polingOption">Poling Option</option>
        </select>
      </div>

      {(searchTerm || filterType !== "all") && (
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
          {searchTerm && (
            <span className="flex items-center">
              <Search size={14} className="mr-1" />
              Showing results for "{searchTerm}"
            </span>
          )}
          {filterType !== "all" && (
            <span className="flex items-center">
              <span className={`mr-1 ${getTypeBadgeColor(filterType)} px-2 py-1 rounded-lg text-xs`}>
                {getTypeDisplayName(filterType)}
              </span>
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
        {filteredOptions.map((option) => (
          <div
            key={option._id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {option.title}
                </h3>
                <span
                  className={`text-sm px-2 py-1 rounded ${getTypeBadgeColor(
                    option.type
                  )}`}
                >
                  {getTypeDisplayName(option.type)}
                </span>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span
                  className={`px-2 py-1 rounded-lg text-xs font-medium ${
                    option.isRemoteOptionAvailable
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {option.isRemoteOptionAvailable ? "Remote" : "No Remote"}
                </span>
                <span
                  className={`px-2 py-1 rounded-lg text-xs font-medium ${
                    option.isMotorCapacity
                      ? "bg-blue-100 text-blue-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {option.isMotorCapacity ? "Motor" : "No Motor"}
                </span>
                <span
                  className={`px-2 py-1 rounded-lg text-xs font-medium ${
                    option.isPolingOptionAvailable
                      ? "bg-orange-100 text-orange-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {option.isPolingOptionAvailable ? "Poling" : "No Poling"}
                </span>
              </div>
            </div>

            {option.image && (
              <div className="mb-4">
                <img
                  src={`https://api.homeshadesuae.com/admin/dynamicOptionImages/${option.image}`}
                  alt={option.title}
                  className="w-full h-32 object-cover rounded-lg"
                />
              </div>
            )}

            <div className="text-gray-600 text-sm mb-4 space-y-1">
              <p>
                <strong>Base Price:</strong> AED {option.basePrice.toFixed(2)}
              </p>
              <p>
                <strong>Price per Meter:</strong> AED
                {option.pricePerMeter.toFixed(2)}
              </p>
              <p>
                <strong>Multiple:</strong> {option.multiple ? "Yes" : "No"}
              </p>
            </div>

            {option.highlights && option.highlights.length > 0 && (
              <div className="mb-4">
                <div className="flex flex-wrap gap-1">
                  {option.highlights.slice(0, 3).map((highlight, index) => (
                    <span
                      key={index}
                      className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
                    >
                      {highlight}
                    </span>
                  ))}
                  {option.highlights.length > 3 && (
                    <span className="text-xs text-gray-500">
                      +{option.highlights.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <span className="text-xs text-gray-500">
                Created {new Date(option.createdAt!).toLocaleDateString()}
              </span>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => openViewModal(option)}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Eye size={16} />
                </button>
                <button
                  onClick={() => openEditForm(option)}
                  className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDeleteOption(option._id!)}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredOptions.length === 0 && options.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-12">
          <div className="text-center">
            <Search size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No options found
            </h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search terms or filter.
            </p>
            <button
              onClick={clearFilters}
              className="inline-flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {options.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-12">
          <div className="text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No options found
            </h3>
            <p className="text-gray-600 mb-4">
              Get started by creating your first option.
            </p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus size={20} className="mr-2" />
              Add Option
            </button>
          </div>
        </div>
      )}

      {isFormOpen && (
        <Modal
          onClose={closeForm}
          title={editingOption ? "Edit Option" : "Add New Option"}
        >
          <OptionForm
            option={editingOption}
            onSubmit={editingOption ? handleEditOption : handleAddOption}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {isViewModalOpen && selectedOption && (
        <Modal onClose={closeViewModal} title="Option Details" size="lg">
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {selectedOption.title}
                </h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span
                    className={`text-sm px-3 py-1 rounded ${getTypeBadgeColor(
                      selectedOption.type
                    )}`}
                  >
                    {getTypeDisplayName(selectedOption.type)}
                  </span>
                </div>
              </div>
            </div>

            {selectedOption.image && (
              <div className="rounded-lg overflow-hidden">
                <img
                  src={`https://api.homeshadesuae.com/admin/dynamicOptionImages/${selectedOption.image}`}
                  alt={selectedOption.title}
                  className="w-full h-64 object-cover"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-1">
                  Base Price
                </h4>
                <p className="text-lg font-semibold text-gray-900">
                  AED {selectedOption.basePrice.toFixed(2)}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-1">
                  Price Per Meter
                </h4>
                <p className="text-lg font-semibold text-gray-900">
                  AED {selectedOption.pricePerMeter.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-gray-700">Settings</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Multiple:</span>
                    <span
                      className={`text-sm font-medium ${
                        selectedOption.multiple
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {selectedOption.multiple ? "Yes" : "No"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">
                      Remote Option:
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        selectedOption.isRemoteOptionAvailable
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {selectedOption.isRemoteOptionAvailable
                        ? "Available"
                        : "Not Available"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">
                      Motor Capacity:
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        selectedOption.isMotorCapacity
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {selectedOption.isMotorCapacity
                        ? "Available"
                        : "Not Available"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">
                      Poling Option:
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        selectedOption.isPolingOptionAvailable
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {selectedOption.isPolingOptionAvailable
                        ? "Available"
                        : "Not Available"}
                    </span>
                  </div>
                </div>
              </div>

              {selectedOption.highlights &&
                selectedOption.highlights.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Highlights
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedOption.highlights.map((highlight, index) => (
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
            </div>

            {selectedOption.description && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Description
                </h4>
                <p className="text-gray-600 text-sm">
                  {selectedOption.description}
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Created:</span>
                  <p className="text-gray-900 font-medium">
                    {new Date(selectedOption.createdAt!).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Last Updated:</span>
                  <p className="text-gray-900 font-medium">
                    {new Date(selectedOption.updatedAt!).toLocaleDateString()}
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

export default Options;
