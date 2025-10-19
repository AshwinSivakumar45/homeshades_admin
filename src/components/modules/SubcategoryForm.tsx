import React, { useState, useRef, useEffect } from "react";
import { X, Plus, Upload } from "lucide-react";
import { SubCategory, Category } from "../../types";
import { apiRequest } from "../../api/apiInstance";
import { toast } from "react-toastify";

interface SubCategoryFormProps {
  subCategory?: SubCategory | null;
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
}

const SubCategoryForm: React.FC<SubCategoryFormProps> = ({
  subCategory,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    categoryId: subCategory?.categoryId || "",
    subCategoryCode: subCategory?.subCategoryCode || "",
    title: subCategory?.title || "",
    pricePerWindow: subCategory?.pricePerWindow?.toString() || "",
    pricePerMeter: subCategory?.pricePerMeter?.toString() || "",
    highlights: subCategory?.highlights || [""],
    features: subCategory?.features || [""],
    isActive: subCategory?.isActive ?? true,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    subCategory?.image || null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await apiRequest("GET", "/admin/listallcategory");
      setCategories(response.data || response);
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to fetch categories. Please try again.");
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleHighlightChange = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights.map((highlight, i) =>
        i === index ? value : highlight
      ),
    }));
  };

  const handleFeatureChange = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.map((feature, i) =>
        i === index ? value : feature
      ),
    }));
  };

  const addHighlight = () => {
    setFormData((prev) => ({
      ...prev,
      highlights: [...prev.highlights, ""],
    }));
  };

  const removeHighlight = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== index),
    }));
  };

  const addFeature = () => {
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, ""],
    }));
  };

  const removeFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        // Example: 5MB limit
        toast.error("Image size exceeds 5MB limit.");
        return;
      }
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Basic form validation
    if (!formData.categoryId) {
      toast.error("Please select a parent category.");
      return;
    }
    if (!formData.subCategoryCode) {
      toast.error("Please enter a subcategory code.");
      return;
    }
    if (!formData.title) {
      toast.error("Please enter a subcategory title.");
      return;
    }
    if (!formData.pricePerWindow || parseFloat(formData.pricePerWindow) < 0) {
      toast.error("Please enter a valid price per window.");
      return;
    }
    if (!formData.pricePerMeter || parseFloat(formData.pricePerMeter) < 0) {
      toast.error("Please enter a valid price per meter.");
      return;
    }
    if (!selectedImage && !subCategory?.image) {
      toast.error("Please upload an image.");
      return;
    }

    const formDataObj = new FormData();
    formDataObj.append("categoryId", formData.categoryId);
    formDataObj.append("subCategoryCode", formData.subCategoryCode);
    formDataObj.append("title", formData.title);
    formDataObj.append("pricePerWindow", formData.pricePerWindow);
    formDataObj.append("pricePerMeter", formData.pricePerMeter);
    formDataObj.append("isActive", formData.isActive.toString());

    formData.highlights.forEach((highlight, index) => {
      if (highlight.trim() !== "") {
        formDataObj.append(`highlights[${index}]`, highlight);
      }
    });

    formData.features.forEach((feature, index) => {
      if (feature.trim() !== "") {
        formDataObj.append(`features[${index}]`, feature);
      }
    });

    if (selectedImage) {
      formDataObj.append("image", selectedImage);
    }

    onSubmit(formDataObj);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Category Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Parent Category *
        </label>
        <select
          name="categoryId"
          value={formData.categoryId}
          onChange={handleInputChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.mainCategoryName}
            </option>
          ))}
        </select>
      </div>

      {/* Sub Category Code */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sub Category Code *
        </label>
        <input
          type="text"
          name="subCategoryCode"
          value={formData.subCategoryCode}
          onChange={handleInputChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          placeholder="Enter sub category code (e.g., SC001)"
        />
      </div>

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sub Category Title *
        </label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          placeholder="Enter sub category title"
        />
      </div>

      {/* Price Per Window */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Price Per Window (AED) *
        </label>
        <input
          type="number"
          name="pricePerWindow"
          value={formData.pricePerWindow}
          onChange={handleInputChange}
          required
          min="0"
          step="0.01"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          placeholder="Enter price per window"
        />
      </div>

      {/* Price Per Meter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Price Per Meter (AED) *
        </label>
        <input
          type="number"
          name="pricePerMeter"
          value={formData.pricePerMeter}
          onChange={handleInputChange}
          required
          min="0"
          step="0.01"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          placeholder="Enter price per meter"
        />
      </div>

      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sub Category Image *
        </label>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
              id="subCategoryImage"
              required={!subCategory}
            />
            <label
              htmlFor="subCategoryImage"
              className="flex items-center px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <Upload size={16} className="mr-2" />
              Upload Image
            </label>
          </div>
          {imagePreview && (
            <div className="relative">
              <img
                src={
                  subCategory
                    ? `https://api.homeshadesuae.com/admin/subcategoryImages/${imagePreview}`
                    : imagePreview
                }
                alt="Preview"
                className="w-16 h-16 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute -top-2 -right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
              >
                <X size={12} />
              </button>
            </div>
          )}
        </div>
        {!imagePreview && !selectedImage && !subCategory?.image && (
          <p className="text-sm text-red-600 mt-1">
            Image is required for sub category
          </p>
        )}
      </div>

      {/* Highlights */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Highlights
        </label>
        {formData.highlights.map((highlight, index) => (
          <div key={index} className="flex items-center mb-2">
            <input
              type="text"
              value={highlight}
              onChange={(e) => handleHighlightChange(index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              placeholder="Enter highlight"
            />
            {formData.highlights.length > 1 && (
              <button
                type="button"
                onClick={() => removeHighlight(index)}
                className="ml-2 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={addHighlight}
          className="flex items-center text-purple-600 hover:text-purple-700 text-sm"
        >
          <Plus size={16} className="mr-1" />
          Add Highlight
        </button>
      </div>

      {/* Features */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Features
        </label>
        {formData.features.map((feature, index) => (
          <div key={index} className="flex items-center mb-2">
            <input
              type="text"
              value={feature}
              onChange={(e) => handleFeatureChange(index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              placeholder="Enter feature"
            />
            {formData.features.length > 1 && (
              <button
                type="button"
                onClick={() => removeFeature(index)}
                className="ml-2 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={addFeature}
          className="flex items-center text-purple-600 hover:text-purple-700 text-sm"
        >
          <Plus size={16} className="mr-1" />
          Add Feature
        </button>
      </div>

      {/* Active Status */}
      <div className="flex items-center">
        <input
          type="checkbox"
          id="isActive"
          name="isActive"
          checked={formData.isActive}
          onChange={handleInputChange}
          className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-2 focus:ring-purple-500"
        />
        <label
          htmlFor="isActive"
          className="ml-2 text-sm font-medium text-gray-700"
        >
          Active Sub Category
        </label>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          {subCategory ? "Update Sub Category" : "Add Sub Category"}
        </button>
      </div>
    </form>
  );
};

export default SubCategoryForm;
