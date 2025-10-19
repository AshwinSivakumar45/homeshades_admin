import React, { useState, useEffect } from "react";
import {
  Search,
  Mail,
  Phone,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  MessageSquare,
  Hash,
} from "lucide-react";
import Modal from "../ui/Modal";
import { apiRequest } from "../../api/apiInstance";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface Enquiry {
  _id: string;
  name: string;
  email: string;
  whatsappNumber?: string;
  phoneNumber?: string;
  windowsCount: number;
  preferredDate: string;
  preferredTime: string;
  service: string;
  notes?: string;
  status: "Pending" | "Processing" | "Resolved" | "Closed";
  createdAt: string;
  updatedAt?: string;
}

const EnquirySection: React.FC = () => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchEnquiries = async () => {
      setIsLoading(true);
      try {
        const response = await apiRequest("GET", "/admin/listenquiry");
        if (!response.success) {
          throw new Error(response.message || "Failed to fetch enquiries");
        }

        const enquiriesData = response.data.data || [];
        console.log("data", response.data.data);

        const formattedEnquiries = enquiriesData.map((enquiry: any) => ({
          _id: enquiry._id,
          name: enquiry.name,
          email: enquiry.email,
          whatsappNumber: enquiry.whatsappNumber,
          phoneNumber: enquiry.phoneNumber,
          windowsCount: enquiry.windowsCount,
          preferredDate: enquiry.preferredDate,
          preferredTime: enquiry.preferredTime,
          service: enquiry.service,
          notes: enquiry.notes,
          status: enquiry.status || "Pending",
          createdAt: enquiry.createdAt,
          updatedAt: enquiry.updatedAt,
        }));
        setEnquiries(formattedEnquiries);
        toast.success("Enquiries fetched successfully!", { autoClose: 2000 });
      } catch (err: any) {
        setError(err.message || "Failed to fetch enquiries");
        toast.error(
          err.message || "Failed to fetch enquiries. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchEnquiries();
  }, []);

  const filteredEnquiries = enquiries.filter((enquiry) => {
    const matchesSearch =
      enquiry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enquiry.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enquiry.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (enquiry.notes &&
        enquiry.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === "all" || enquiry.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const updateEnquiryStatus = async (
    id: string,
    newStatus: Enquiry["status"]
  ) => {
    try {
      const response = await apiRequest("PUT", `/admin/updateenquiry/${id}`, {
        status: newStatus,
      });

      if (!response.success) {
        throw new Error(response.message || "Failed to update status");
      }

      setEnquiries(
        enquiries.map((enquiry) =>
          enquiry._id === id
            ? {
                ...enquiry,
                status: newStatus,
                updatedAt: new Date().toISOString(),
              }
            : enquiry
        )
      );
      toast.success(`Enquiry status updated to ${newStatus}!`, {
        autoClose: 2000,
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to update status. Please try again.");
    }
  };

  const openViewModal = (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedEnquiry(null);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    toast.info("Filters cleared.", { autoClose: 2000 });
  };

  const getStatusIcon = (status: Enquiry["status"]) => {
    switch (status) {
      case "Pending":
        return <AlertCircle size={16} className="text-blue-500" />;
      case "Processing":
        return <Clock size={16} className="text-yellow-500" />;
      case "Resolved":
        return <CheckCircle size={16} className="text-green-500" />;
      case "Closed":
        return <XCircle size={16} className="text-gray-500" />;
      default:
        return <AlertCircle size={16} className="text-blue-500" />;
    }
  };

  const getStatusColor = (status: Enquiry["status"]) => {
    switch (status) {
      case "Pending":
        return "bg-blue-100 text-blue-800";
      case "Processing":
        return "bg-yellow-100 text-yellow-800";
      case "Resolved":
        return "bg-green-100 text-green-800";
      case "Closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getStatusDisplayText = (status: Enquiry["status"]) => {
    return status;
  };

  const statusCounts = {
    Pending: enquiries.filter((c) => c.status === "Pending").length,
    Processing: enquiries.filter((c) => c.status === "Processing").length,
    Resolved: enquiries.filter((c) => c.status === "Resolved").length,
    Closed: enquiries.filter((c) => c.status === "Closed").length,
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="text-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
        <p>Loading enquiries...</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 text-center p-4">Error: {error}</div>;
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
          <h2 className="text-2xl font-bold text-gray-900">
            Enquiry Management
          </h2>
          <p className="text-gray-600">
            Manage customer service enquiries and appointments
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Pending",
            count: statusCounts.Pending,
            color: "blue",
            status: "Pending",
          },
          {
            label: "Processing",
            count: statusCounts.Processing,
            color: "yellow",
            status: "Processing",
          },
          {
            label: "Resolved",
            count: statusCounts.Resolved,
            color: "green",
            status: "Resolved",
          },
          {
            label: "Closed",
            count: statusCounts.Closed,
            color: "gray",
            status: "Closed",
          },
        ].map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
              </div>
              <div
                className={`p-2 rounded-lg ${
                  stat.color === "blue"
                    ? "bg-blue-100"
                    : stat.color === "yellow"
                    ? "bg-yellow-100"
                    : stat.color === "green"
                    ? "bg-green-100"
                    : "bg-gray-100"
                }`}
              >
                {getStatusIcon(stat.status as Enquiry["status"])}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search
            size={20}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search by name, email, service, or notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
        >
          <option value="all">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {(searchTerm || statusFilter !== "all") && (
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
          {searchTerm && (
            <span className="flex items-center">
              <Search size={14} className="mr-1" />
              Showing results for "{searchTerm}"
            </span>
          )}
          {statusFilter !== "all" && (
            <span className="flex items-center">
              {getStatusIcon(statusFilter as Enquiry["status"])}
              <span className="ml-1">
                {getStatusDisplayText(statusFilter as Enquiry["status"])}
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

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">
                  Customer
                </th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">
                  Service Details
                </th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">
                  Appointment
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
              {filteredEnquiries.map((enquiry) => (
                <tr
                  key={enquiry._id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="py-4 px-6">
                    <div>
                      <div className="font-semibold text-gray-900">
                        {enquiry.name}
                      </div>
                      <div className="flex items-center text-sm text-gray-600 mt-1">
                        <Mail size={14} className="mr-1" />
                        {enquiry.email}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone size={14} className="mr-1" />
                        {enquiry.whatsappNumber ||
                          enquiry.phoneNumber ||
                          "No phone"}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="space-y-1">
                      <div className="font-medium text-gray-900">
                        {enquiry.service}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Hash size={14} className="mr-1" />
                        {enquiry.windowsCount} windows
                      </div>
                      {enquiry.notes && (
                        <div className="flex items-start text-sm text-gray-600">
                          <MessageSquare
                            size={14}
                            className="mr-1 mt-0.5 flex-shrink-0"
                          />
                          <span className="line-clamp-2">{enquiry.notes}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm text-gray-600">
                      <div className="font-medium">
                        {formatDate(enquiry.preferredDate)}
                      </div>
                      <div>{enquiry.preferredTime}</div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <select
                      value={enquiry.status}
                      onChange={(e) =>
                        updateEnquiryStatus(
                          enquiry._id,
                          e.target.value as Enquiry["status"]
                        )
                      }
                      className={`px-2 py-1 rounded-lg text-xs font-medium border-none focus:ring-2 focus:ring-orange-500 ${getStatusColor(
                        enquiry.status
                      )}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar size={14} className="mr-1" />
                      {formatDate(enquiry.createdAt)}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <button
                      onClick={() => openViewModal(enquiry)}
                      className="p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredEnquiries.length === 0 && (
          <div className="py-12 text-center">
            <MessageSquare size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No enquiries found
            </h3>
            <p className="text-gray-600">
              No enquiries match your current filters.
            </p>
          </div>
        )}
      </div>

      {isViewModalOpen && selectedEnquiry && (
        <Modal onClose={closeViewModal} title="Enquiry Details">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <p className="text-gray-900">{selectedEnquiry.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <p className="text-gray-900">{selectedEnquiry.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone/WhatsApp
                </label>
                <p className="text-gray-900">
                  {selectedEnquiry.whatsappNumber ||
                    selectedEnquiry.phoneNumber ||
                    "Not provided"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <span
                  className={`px-2 py-1 rounded-lg text-xs font-medium capitalize ${getStatusColor(
                    selectedEnquiry.status
                  )}`}
                >
                  {getStatusDisplayText(selectedEnquiry.status)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Type
                </label>
                <p className="text-gray-900">{selectedEnquiry.service}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Windows
                </label>
                <p className="text-gray-900">{selectedEnquiry.windowsCount}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred Date
                </label>
                <p className="text-gray-900">
                  {formatDate(selectedEnquiry.preferredDate)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preferred Time
                </label>
                <p className="text-gray-900">{selectedEnquiry.preferredTime}</p>
              </div>
            </div>

            {selectedEnquiry.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Additional Notes
                </label>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {selectedEnquiry.notes}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date Received
                </label>
                <p className="text-gray-900">
                  {new Date(selectedEnquiry.createdAt).toLocaleString()}
                </p>
              </div>
              {selectedEnquiry.updatedAt && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Updated
                  </label>
                  <p className="text-gray-900">
                    {new Date(selectedEnquiry.updatedAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default EnquirySection;
