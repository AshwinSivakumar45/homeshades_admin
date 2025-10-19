import React, { useState, useEffect } from "react";
import { Plus, Search, Filter, Edit, Trash2, Eye } from "lucide-react";
import { Content } from "../../types";
import ContentForm from "./ContentForm";
import Modal from "../ui/Modal";
import { apiRequest } from "../../api/apiInstance";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

interface ApiResponse {
  contents: Content[];
  total: number;
  skip: number;
  limit: number;
}

const ContentManagement: React.FC = () => {
  const [contents, setContents] = useState<Content[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [contentType, setContentType] = useState<"product" | "blog">("blog");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState<Content | null>(null);
  const [editingContent, setEditingContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContents();
  }, [contentType]);

  const fetchContents = async () => {
    try {
      setLoading(true);
      const response = await apiRequest<ApiResponse>(
        "GET",
        `/admin/getcontent?type=${contentType}`
      );

      if (response && response.contents) {
        setContents(response.contents);
        toast.success(
          `${
            contentType.charAt(0).toUpperCase() + contentType.slice(1)
          } content fetched successfully!`,
          { autoClose: 2000 }
        );
      } else if (Array.isArray(response)) {
        setContents(response);
        toast.success(
          `${
            contentType.charAt(0).toUpperCase() + contentType.slice(1)
          } content fetched successfully!`,
          { autoClose: 2000 }
        );
      } else if (response && response.data) {
        setContents(response.data.contents || response.data);
        toast.success(
          `${
            contentType.charAt(0).toUpperCase() + contentType.slice(1)
          } content fetched successfully!`,
          { autoClose: 2000 }
        );
      } else {
        console.warn("Unexpected API response structure:", response);
        setContents([]);
        toast.error("Unexpected response format. No content loaded.");
      }
    } catch (error) {
      console.error("Error fetching contents:", error);
      setContents([]);
      toast.error("Failed to fetch content. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddContent = async (formData: FormData) => {
    try {
      const response = await apiRequest(
        "POST",
        "/admin/createcontent",
        formData,
        {
          "Content-Type": "multipart/form-data",
        }
      );

      const newContent = response.data || response;
      if (newContent) {
        setContents((prev) => [...prev, newContent]);
        toast.success("Content created successfully!", { autoClose: 2000 });
      }
      setIsFormOpen(false);
    } catch (error) {
      console.error("Error creating content:", error);
      toast.error("Failed to create content. Please try again.");
    }
  };

  const handleEditContent = async (formData: FormData) => {
    if (editingContent && editingContent._id) {
      try {
        const response = await apiRequest(
          "PUT",
          `/admin/updatecontent/${editingContent._id}`,
          formData,
          {
            "Content-Type": "multipart/form-data",
          }
        );

        const updatedContent = response.data || response;
        if (updatedContent) {
          setContents((prev) =>
            prev.map((content) =>
              content._id === editingContent._id ? updatedContent : content
            )
          );
          toast.success("Content updated successfully!", { autoClose: 2000 });
        }
        setEditingContent(null);
        setIsFormOpen(false);
      } catch (error) {
        console.error("Error updating content:", error);
        toast.error("Failed to update content. Please try again.");
      }
    }
  };

  const handleDeleteContent = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this content?")) {
      try {
        await apiRequest("DELETE", `/admin/deletecontent/${id}`);
        setContents((prev) => prev.filter((content) => content._id !== id));
        toast.success("Content deleted successfully!", { autoClose: 2000 });
      } catch (error) {
        console.error("Error deleting content:", error);
        toast.error("Failed to delete content. Please try again.");
      }
    }
  };

  const openEditForm = (content: Content) => {
    setEditingContent(content);
    setIsFormOpen(true);
  };

  const openViewModal = (content: Content) => {
    setSelectedContent(content);
    setIsViewModalOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingContent(null);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedContent(null);
  };

  const clearSearch = () => {
    setSearchTerm("");
    toast.info("Search cleared.", { autoClose: 2000 });
  };

  const filteredContents = contents.filter((content) => {
    if (!content) return false;

    const searchLower = searchTerm.toLowerCase();
    return (
      content.pageTitle?.toLowerCase().includes(searchLower) ||
      content.meta?.description?.toLowerCase().includes(searchLower) ||
      content.meta?.keywords?.some((keyword) =>
        keyword.toLowerCase().includes(searchLower)
      ) ||
      content.sections?.some(
        (section) =>
          section.title?.toLowerCase().includes(searchLower) ||
          section.paragraph?.toLowerCase().includes(searchLower)
      )
    );
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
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
          <h2 className="text-2xl font-bold text-gray-900">
            Content Management
          </h2>
          <p className="text-gray-600">Manage your blog and product content</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Content
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setContentType("blog")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              contentType === "blog"
                ? "bg-purple-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Blog Content
          </button>
          <button
            onClick={() => setContentType("product")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              contentType === "product"
                ? "bg-purple-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Product Content
          </button>
        </div>

        <div className="flex-1 relative">
          <Search
            size={20}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder={`Search ${contentType} content by title, description, or keywords...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>

        {searchTerm && (
          <button
            onClick={clearSearch}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Clear Search
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredContents.map((content) => (
          <div
            key={content._id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {content.pageTitle}
                </h3>
                <div className="flex flex-wrap gap-2 mb-2">
                  <span
                    className={`text-sm px-2 py-1 rounded ${
                      content.type === "blog"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {content.type?.charAt(0).toUpperCase() +
                      content.type?.slice(1)}
                  </span>
                  <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                    {content.sections?.length || 0} sections
                  </span>
                </div>
              </div>
            </div>

            {content.sections?.[0]?.image && (
              <div className="mb-4">
                <img
                  src={`https://api.homeshadesuae.com/admin/contentImages/${content.sections[0].image}`}
                  alt={content.sections[0].title}
                  className="w-full h-40 object-cover rounded-lg"
                />
              </div>
            )}

            {content.sections?.[0] && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-1">
                  {content.sections[0].title}
                </h4>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {content.sections[0].paragraph}
                </p>
              </div>
            )}

            {content.meta && (
              <div className="mb-4 space-y-2">
                {content.meta.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {content.meta.description}
                  </p>
                )}
                {content.meta.keywords && content.meta.keywords.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {content.meta.keywords.slice(0, 3).map((keyword, index) => (
                      <span
                        key={index}
                        className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded"
                      >
                        {keyword}
                      </span>
                    ))}
                    {content.meta.keywords.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{content.meta.keywords.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <span className="text-xs text-gray-500">
                {content.createdAt &&
                  `Created ${new Date(content.createdAt).toLocaleDateString()}`}
              </span>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => openViewModal(content)}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Eye size={16} />
                </button>
                <button
                  onClick={() => openEditForm(content)}
                  className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDeleteContent(content._id!)}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredContents.length === 0 && contents.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-12">
          <div className="text-center">
            <Search size={48} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No {contentType} content found
            </h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search terms.
            </p>
            <button
              onClick={clearSearch}
              className="inline-flex items-center px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Clear Search
            </button>
          </div>
        </div>
      )}

      {contents.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 py-12">
          <div className="text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No {contentType} content found
            </h3>
            <p className="text-gray-600 mb-4">
              Get started by creating your first {contentType} content.
            </p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus size={20} className="mr-2" />
              Add {contentType.charAt(0).toUpperCase() +
                contentType.slice(1)}{" "}
              Content
            </button>
          </div>
        </div>
      )}

      {isFormOpen && (
        <Modal
          onClose={closeForm}
          title={editingContent ? "Edit Content" : "Add New Content"}
          size="lg"
        >
          <ContentForm
            content={editingContent}
            contentType={contentType}
            onSubmit={editingContent ? handleEditContent : handleAddContent}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {isViewModalOpen && selectedContent && (
        <Modal onClose={closeViewModal} title="Content Details" size="xl">
          <div className="space-y-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {selectedContent.pageTitle}
                </h3>
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`text-sm px-3 py-1 rounded ${
                      selectedContent.type === "blog"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {selectedContent.type?.charAt(0).toUpperCase() +
                      selectedContent.type?.slice(1)}{" "}
                    Content
                  </span>
                  <span className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded">
                    {selectedContent.sections?.length || 0} Sections
                  </span>
                </div>
              </div>
            </div>

            {selectedContent.meta && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-lg font-medium text-gray-900 mb-3">
                  Meta Information
                </h4>
                {selectedContent.meta.description && (
                  <div className="mb-3">
                    <h5 className="text-sm font-medium text-gray-700 mb-1">
                      Description
                    </h5>
                    <p className="text-gray-600">
                      {selectedContent.meta.description}
                    </p>
                  </div>
                )}
                {selectedContent.meta.keywords &&
                  selectedContent.meta.keywords.length > 0 && (
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-1">
                        Keywords
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {selectedContent.meta.keywords.map((keyword, index) => (
                          <span
                            key={index}
                            className="text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded-lg"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            )}

            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">
                Content Sections
              </h4>
              <div className="space-y-6">
                {selectedContent.sections?.map((section, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h5 className="text-lg font-semibold text-gray-900">
                        Section {index + 1}: {section.title}
                      </h5>
                      <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        Order: {section.order}
                      </span>
                    </div>

                    {section.image && (
                      <div className="mb-3">
                        <img
                          src={`https://api.homeshadesuae.com/admin/contentImages/${section.image}`}
                          alt={section.title}
                          className="w-full max-w-md h-48 object-cover rounded-lg mx-auto"
                        />
                      </div>
                    )}

                    <div className="prose max-w-none">
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {section.paragraph}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Created:</span>
                  <p className="text-gray-900 font-medium">
                    {selectedContent.createdAt &&
                      new Date(selectedContent.createdAt).toLocaleDateString(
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
                    {selectedContent.updatedAt &&
                      new Date(selectedContent.updatedAt).toLocaleDateString(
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

export default ContentManagement;
