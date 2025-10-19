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
} from "lucide-react";
import Modal from "../ui/Modal";
import { apiRequest } from "../../api/apiInstance";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface ContactInquiry {
  _id: string;
  name: string;
  email: string;
  phoneNumber: string;
  message?: string;
  status: "pending" | "in-progress" | "resolved" | "closed";
  createdAt: string;
  updatedAt?: string;
}

const Contacts: React.FC = () => {
  const [contacts, setContacts] = useState<ContactInquiry[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<ContactInquiry | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchContacts = async () => {
      setIsLoading(true);
      try {
        const response = await apiRequest("GET", "/admin/listcontactus");
        if (!response.success) {
          throw new Error(response.message || "Failed to fetch contacts");
        }

        const contactsData = response.data.data || [];
        const formattedContacts = contactsData.map((contact: any) => ({
          ...contact,
          status: contact.status || "pending",
        }));
        setContacts(formattedContacts);
        toast.success("Contacts fetched successfully!", { autoClose: 2000 });
      } catch (err: any) {
        setError(err.message || "Failed to fetch contacts");
        toast.error(
          err.message || "Failed to fetch contacts. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchContacts();
  }, []);

  const filteredContacts = contacts.filter((contact) => {
    const matchesSearch =
      contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (contact.message &&
        contact.message.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === "all" || contact.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const updateContactStatus = async (
    id: string,
    newStatus: ContactInquiry["status"]
  ) => {
    try {
      const response = await apiRequest("PUT", `/admin/updatecontactus/${id}`, {
        status: newStatus,
      });

      if (!response.success) {
        throw new Error(response.message || "Failed to update status");
      }

      setContacts(
        contacts.map((contact) =>
          contact._id === id
            ? {
                ...contact,
                status: newStatus,
                updatedAt: new Date().toISOString(),
              }
            : contact
        )
      );
      toast.success(`Contact status updated to ${newStatus}!`, {
        autoClose: 2000,
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to update status. Please try again.");
    }
  };

  const openViewModal = (contact: ContactInquiry) => {
    setSelectedContact(contact);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedContact(null);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    toast.info("Filters cleared.", { autoClose: 2000 });
  };

  const getStatusIcon = (status: ContactInquiry["status"]) => {
    switch (status) {
      case "pending":
        return <AlertCircle size={16} className="text-blue-500" />;
      case "in-progress":
        return <Clock size={16} className="text-yellow-500" />;
      case "resolved":
        return <CheckCircle size={16} className="text-green-500" />;
      case "closed":
        return <XCircle size={16} className="text-gray-500" />;
      default:
        return <AlertCircle size={16} className="text-blue-500" />;
    }
  };

  const getStatusColor = (status: ContactInquiry["status"]) => {
    switch (status) {
      case "pending":
        return "bg-blue-100 text-blue-800";
      case "in-progress":
        return "bg-yellow-100 text-yellow-800";
      case "resolved":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getStatusDisplayText = (status: ContactInquiry["status"]) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "in-progress":
        return "In Progress";
      case "resolved":
        return "Resolved";
      case "closed":
        return "Closed";
      default:
        return "Pending";
    }
  };

  const statusCounts = {
    pending: contacts.filter((c) => c.status === "pending").length,
    "in-progress": contacts.filter((c) => c.status === "in-progress").length,
    resolved: contacts.filter((c) => c.status === "resolved").length,
    closed: contacts.filter((c) => c.status === "closed").length,
  };

  if (isLoading) {
    return (
      <div className="text-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
        <p>Loading contacts...</p>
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
            Contact Inquiries
          </h2>
          <p className="text-gray-600">
            Manage customer inquiries and support requests
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Pending",
            count: statusCounts.pending,
            color: "blue",
            status: "pending",
          },
          {
            label: "In Progress",
            count: statusCounts["in-progress"],
            color: "yellow",
            status: "in-progress",
          },
          {
            label: "Resolved",
            count: statusCounts.resolved,
            color: "green",
            status: "resolved",
          },
          {
            label: "Closed",
            count: statusCounts.closed,
            color: "gray",
            status: "closed",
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
                {getStatusIcon(stat.status as ContactInquiry["status"])}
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
            placeholder="Search inquiries..."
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
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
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
              {getStatusIcon(statusFilter as ContactInquiry["status"])}
              <span className="ml-1">
                {getStatusDisplayText(statusFilter as ContactInquiry["status"])}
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
                  Contact
                </th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">
                  Message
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
              {filteredContacts.map((contact) => (
                <tr
                  key={contact._id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="py-4 px-6">
                    <div>
                      <div className="font-semibold text-gray-900">
                        {contact.name}
                      </div>
                      <div className="flex items-center text-sm text-gray-600 mt-1">
                        <Mail size={14} className="mr-1" />
                        {contact.email}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone size={14} className="mr-1" />
                        {contact.phoneNumber}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm text-gray-600 line-clamp-2 mt-1">
                      {contact.message || "No message provided"}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <select
                      value={contact.status}
                      onChange={(e) =>
                        updateContactStatus(
                          contact._id,
                          e.target.value as ContactInquiry["status"]
                        )
                      }
                      className={`px-2 py-1 rounded-lg text-xs font-medium border-none focus:ring-2 focus:ring-orange-500 ${getStatusColor(
                        contact.status
                      )}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar size={14} className="mr-1" />
                      {new Date(contact.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <button
                      onClick={() => openViewModal(contact)}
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

        {filteredContacts.length === 0 && (
          <div className="py-12 text-center">
            <Mail size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No inquiries found
            </h3>
            <p className="text-gray-600">
              No contact inquiries match your current filters.
            </p>
          </div>
        )}
      </div>

      {isViewModalOpen && selectedContact && (
        <Modal onClose={closeViewModal} title="Contact Details">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <p className="text-gray-900">{selectedContact.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <p className="text-gray-900">{selectedContact.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <p className="text-gray-900">{selectedContact.phoneNumber}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <span
                  className={`px-2 py-1 rounded-lg text-xs font-medium capitalize ${getStatusColor(
                    selectedContact.status
                  )}`}
                >
                  {getStatusDisplayText(selectedContact.status)}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-900 whitespace-pre-wrap">
                  {selectedContact.message || "No message provided"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date Received
                </label>
                <p className="text-gray-900">
                  {new Date(selectedContact.createdAt).toLocaleString()}
                </p>
              </div>
              {selectedContact.updatedAt && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Updated
                  </label>
                  <p className="text-gray-900">
                    {new Date(selectedContact.updatedAt).toLocaleString()}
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

export default Contacts;
