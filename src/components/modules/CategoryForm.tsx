import React, { useState, useRef } from "react";
import { X, Plus, Upload } from "lucide-react";
import { Category } from "../../types";
import { toast } from "react-toastify";

interface CategoryFormProps {
  category?: Category | null;
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
}

const CategoryForm: React.FC<CategoryFormProps> = ({
  category,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    mainCategoryName: category?.mainCategoryName || "",
    description: category?.description || "",
    features: category?.features || [""],
    isActive: category?.isActive ?? true,
    isShopCategory: category?.isShopCategory ?? true,
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    category?.mainCategoryImage || null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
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
        // 5MB limit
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

    // Form validation
    if (!formData.mainCategoryName) {
      toast.error("Please enter a category name.");
      return;
    }
    if (!formData.description) {
      toast.error("Please enter a description.");
      return;
    }
    if (
      formData.features.length === 0 ||
      formData.features.every((f) => f.trim() === "")
    ) {
      toast.error("Please add at least one non-empty feature.");
      return;
    }
    if (!selectedImage && !category?.mainCategoryImage) {
      toast.error("Please upload an image.");
      return;
    }

    const formDataObj = new FormData();
    formDataObj.append("mainCategoryName", formData.mainCategoryName);
    formDataObj.append("description", formData.description);
    formDataObj.append("isActive", formData.isActive.toString());
    formDataObj.append("isShopCategory", formData.isShopCategory.toString());

    formData.features.forEach((feature, index) => {
      if (feature.trim() !== "") {
        formDataObj.append(`features[${index}]`, feature);
      }
    });

    if (selectedImage) {
      formDataObj.append("mainCategoryImage", selectedImage);
    }

    onSubmit(formDataObj);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Category Image *
        </label>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
              id="mainCategoryImage"
              required={!category}
            />
            <label
              htmlFor="mainCategoryImage"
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
                  category
                    ? `https://api.homeshadesuae.com/admin/categoryImages/${imagePreview}`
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
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="mainCategoryName"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Category Name *
          </label>
          <input
            type="text"
            id="mainCategoryName"
            name="mainCategoryName"
            value={formData.mainCategoryName}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="Enter category name"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          required
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          placeholder="Enter category description"
          maxLength={500}
        />
        <p className="text-xs text-gray-500 mt-1">
          {formData.description.length}/500 characters
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Features *
        </label>
        {formData.features.map((feature, index) => (
          <div key={index} className="flex items-center mb-2">
            <input
              type="text"
              value={feature}
              onChange={(e) => handleFeatureChange(index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="Enter feature"
              required={index === 0}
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
          className="flex items-center text-green-600 hover:text-green-700 text-sm"
        >
          <Plus size={16} className="mr-1" />
          Add Feature
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="isActive"
            name="isActive"
            checked={formData.isActive}
            onChange={handleInputChange}
            className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-2 focus:ring-green-500"
          />
          <label
            htmlFor="isActive"
            className="ml-2 text-sm font-medium text-gray-700"
          >
            Active Category
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isShopCategory"
            name="isShopCategory"
            checked={formData.isShopCategory}
            onChange={handleInputChange}
            className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-2 focus:ring-green-500"
          />
          <label
            htmlFor="isShopCategory"
            className="ml-2 text-sm font-medium text-gray-700"
          >
            Shop Category
          </label>
        </div>
      </div>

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
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          {category ? "Update Category" : "Add Category"}
        </button>
      </div>
    </form>
  );
};

export default CategoryForm;
