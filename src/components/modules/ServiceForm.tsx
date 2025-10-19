import React, { useState } from "react";
import { X, Plus, Upload } from "lucide-react";
import { Service, ServiceFormData } from "../../types";
import { toast } from "react-toastify";

interface ServiceFormProps {
  service?: Service | null;
  onSubmit: (serviceData: FormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const ServiceForm: React.FC<ServiceFormProps> = ({
  service,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState({
    title: service?.title || "",
    description: service?.description || "",
    basePrice: service?.price.base.toString() || "",
    additionalPrice: service?.price.additional?.toString() || "0",
    currency: service?.price.currency || "AED",
    duration: service?.duration || "",
    whatsIncluded: service?.whatsIncluded || [""],
    isActive: service?.isActive ?? true,
  });

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState(service?.image || "");

  const serviceCategories = [
    "Consulting",
    "Technology",
    "Marketing",
    "Design",
    "Development",
    "Support",
    "Training",
    "Maintenance",
  ];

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

  const handleFeatureChange = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      whatsIncluded: prev.whatsIncluded.map((feature, i) =>
        i === index ? value : feature
      ),
    }));
  };

  const addFeature = () => {
    setFormData((prev) => ({
      ...prev,
      whatsIncluded: [...prev.whatsIncluded, ""],
    }));
    toast.success("Feature added successfully!", { autoClose: 2000 });
  };

  const removeFeature = (index: number) => {
    if (formData.whatsIncluded.length <= 1) {
      toast.error("At least one feature is required.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      whatsIncluded: prev.whatsIncluded.filter((_, i) => i !== index),
    }));
    toast.success("Feature removed successfully!", { autoClose: 2000 });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        toast.error("Image size exceeds 5MB limit.");
        return;
      }
      setImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      toast.success("Image uploaded successfully!", { autoClose: 2000 });
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setImagePreview("");
    toast.success("Image removed successfully!", { autoClose: 2000 });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.title.trim()) {
      toast.error("Please enter a service title.");
      return;
    }
    if (!formData.description.trim()) {
      toast.error("Please enter a service description.");
      return;
    }
    if (!formData.basePrice || parseFloat(formData.basePrice) <= 0) {
      toast.error("Please enter a valid base price greater than 0.");
      return;
    }
    if (!formData.duration.trim()) {
      toast.error("Please enter a duration.");
      return;
    }
    if (
      formData.whatsIncluded.length === 0 ||
      !formData.whatsIncluded[0].trim()
    ) {
      toast.error("Please enter at least one feature.");
      return;
    }

    try {
      const formDataObj = new FormData();
      formDataObj.append("title", formData.title);
      formDataObj.append("description", formData.description);
      formDataObj.append("price[base]", formData.basePrice);
      formDataObj.append("price[additional]", formData.additionalPrice);
      formDataObj.append("price[currency]", formData.currency);
      formDataObj.append("duration", formData.duration);
      formDataObj.append("isActive", formData.isActive.toString());

      formData.whatsIncluded.forEach((item, index) => {
        if (item.trim()) {
          formDataObj.append(`whatsIncluded[${index}]`, item);
        }
      });

      if (image) {
        formDataObj.append("image", image);
      } else if (service && imagePreview) {
        formDataObj.append("image", imagePreview);
      }

      await onSubmit(formDataObj);

      // Clean up image preview if it's a data URL
      if (imagePreview && imagePreview.startsWith("data:")) {
        URL.revokeObjectURL(imagePreview);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Service Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            placeholder="Enter service title"
          />
        </div>

        <div>
          <label
            htmlFor="duration"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Duration *
          </label>
          <input
            type="text"
            id="duration"
            name="duration"
            value={formData.duration}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            placeholder="e.g., 1-2 hours"
          />
        </div>

        <div>
          <label
            htmlFor="basePrice"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Base Price *
          </label>
          <input
            type="number"
            id="basePrice"
            name="basePrice"
            value={formData.basePrice}
            onChange={handleInputChange}
            required
            step="0.01"
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            placeholder="0.00"
          />
        </div>

        <div>
          <label
            htmlFor="additionalPrice"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Additional Price
          </label>
          <input
            type="number"
            id="additionalPrice"
            name="additionalPrice"
            value={formData.additionalPrice}
            onChange={handleInputChange}
            step="0.01"
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            placeholder="0.00"
          />
        </div>

        <div>
          <label
            htmlFor="currency"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Currency *
          </label>
          <select
            id="currency"
            name="currency"
            value={formData.currency}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="AED">AED</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="image"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Service Image
          </label>
          <div className="flex items-center gap-4">
            <label className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-purple-500">
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={
                      imagePreview.startsWith("data:")
                        ? imagePreview
                        : `https://api.homeshadesuae.com/admin/serviceImages/${imagePreview}`
                    }
                    alt="Preview"
                    className="w-full h-full object-cover rounded-lg"
                  />
                  {image && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload size={24} className="text-gray-400 mb-2" />
                  <p className="text-xs text-gray-500">Upload Image</p>
                </div>
              )}
              <input
                id="image"
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageChange}
              />
            </label>
            <div className="text-sm text-gray-500">
              <p>Recommended: Square image, at least 300×300 pixels</p>
              <p>Formats: JPG, PNG, WebP</p>
            </div>
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Service Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          required
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          placeholder="Enter service description"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          What's Included *
        </label>
        {formData.whatsIncluded.map((feature, index) => (
          <div key={index} className="flex items-center mb-2">
            <input
              type="text"
              value={feature}
              onChange={(e) => handleFeatureChange(index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              placeholder="Enter feature"
              required={index === 0}
            />
            {formData.whatsIncluded.length > 1 && (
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
          Active Service
        </label>
      </div>

      <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
        >
          {isLoading
            ? "Processing..."
            : service
            ? "Update Service"
            : "Add Service"}
        </button>
      </div>
    </form>
  );
};

export default ServiceForm;
