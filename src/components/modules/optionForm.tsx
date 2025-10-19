import React, { useState, useRef } from "react";
import { X, Plus, Upload } from "lucide-react";
import { Option } from "../../types";
import { toast } from "react-toastify";

interface OptionFormProps {
  option?: Option | null;
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
}

const OptionForm: React.FC<OptionFormProps> = ({
  option,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    type: option?.type || "trackType",
    title: option?.title || "",
    highlights: option?.highlights || [""],
    multiple: option?.multiple ?? false,
    isRemoteOptionAvailable: option?.isRemoteOptionAvailable ?? false,
    isMotorCapacity: option?.isMotorCapacity ?? false,
    isPolingOptionAvailable: option?.isPolingOptionAvailable ?? false,
    basePrice: option?.basePrice || 0,
    pricePerMeter: option?.pricePerMeter || 0,
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    option?.image || null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : name === "basePrice" || name === "pricePerMeter"
          ? parseFloat(value) || 0
          : value,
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

  const addHighlight = () => {
    setFormData((prev) => ({
      ...prev,
      highlights: [...prev.highlights, ""],
    }));
    toast.success("Highlight added successfully!", { autoClose: 2000 });
  };

  const removeHighlight = (index: number) => {
    if (formData.highlights.length <= 1) {
      toast.error("At least one highlight is required.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== index),
    }));
    toast.success("Highlight removed successfully!", { autoClose: 2000 });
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
    toast.success("Image removed successfully!", { autoClose: 2000 });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Form validation
    if (!formData.title.trim()) {
      toast.error("Please enter an option title.");
      return;
    }
    if (!formData.type) {
      toast.error("Please select an option type.");
      return;
    }
    if (formData.highlights.length === 0 || !formData.highlights[0].trim()) {
      toast.error("Please enter at least one highlight.");
      return;
    }
    if (formData.basePrice < 0) {
      toast.error("Base price cannot be negative.");
      return;
    }
    if (formData.pricePerMeter < 0) {
      toast.error("Price per meter cannot be negative.");
      return;
    }
    if (!option && !selectedImage && !imagePreview) {
      toast.error("Please upload an option image.");
      return;
    }

    const formDataObj = new FormData();
    formDataObj.append("type", formData.type);
    formDataObj.append("title", formData.title);
    formDataObj.append("multiple", formData.multiple.toString());
    formDataObj.append(
      "isRemoteOptionAvailable",
      formData.isRemoteOptionAvailable.toString()
    );
    formDataObj.append("isMotorCapacity", formData.isMotorCapacity.toString());
    formDataObj.append(
      "isPolingOptionAvailable",
      formData.isPolingOptionAvailable.toString()
    );
    formDataObj.append("basePrice", formData.basePrice.toString());
    formDataObj.append("pricePerMeter", formData.pricePerMeter.toString());

    formData.highlights.forEach((highlight, index) => {
      if (highlight.trim() !== "") {
        formDataObj.append(`highlights[${index}]`, highlight);
      }
    });

    if (selectedImage) {
      formDataObj.append("image", selectedImage);
    } else if (option && imagePreview) {
      formDataObj.append("image", imagePreview);
    }

    onSubmit(formDataObj);

    // Clean up image preview
    if (imagePreview && imagePreview.startsWith("data:")) {
      URL.revokeObjectURL(imagePreview);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 max-h-[80vh] overflow-y-auto"
    >
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Option Image {!option && "*"}
        </label>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
              id="image"
              required={!option}
            />
            <label
              htmlFor="image"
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
                  imagePreview.startsWith("data:")
                    ? imagePreview
                    : `https://api.homeshadesuae.com/admin/dynamicOptionImages/${imagePreview}`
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
            htmlFor="type"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Option Type *
          </label>
          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          >
            <option value="trackType">Track Type</option>
            <option value="headingOption">Heading Option</option>
            <option value="motorCapacity">Motor Capacity</option>
            <option value="remoteOption">Remote Option</option>
            <option value="polingOption">Poling Option</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Option Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="Enter option title"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="basePrice"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Base Price (AED) *
          </label>
          <input
            type="number"
            id="basePrice"
            name="basePrice"
            value={formData.basePrice}
            onChange={handleInputChange}
            required
            min="0"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="Enter base price"
          />
        </div>

        <div>
          <label
            htmlFor="pricePerMeter"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Price per Meter (AED)
          </label>
          <input
            type="number"
            id="pricePerMeter"
            name="pricePerMeter"
            value={formData.pricePerMeter}
            onChange={handleInputChange}
            min="0"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="Enter price per meter"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Highlights *
        </label>
        {formData.highlights.map((highlight, index) => (
          <div key={index} className="flex items-center mb-2">
            <input
              type="text"
              value={highlight}
              onChange={(e) => handleHighlightChange(index, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="Enter highlight"
              required={index === 0}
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
          className="flex items-center text-green-600 hover:text-green-700 text-sm"
        >
          <Plus size={16} className="mr-1" />
          Add Highlight
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex items-center">
          <input
            type="checkbox"
            id="multiple"
            name="multiple"
            checked={formData.multiple}
            onChange={handleInputChange}
            className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-2 focus:ring-green-500"
          />
          <label
            htmlFor="multiple"
            className="ml-2 text-sm font-medium text-gray-700"
          >
            Multiple Selection
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isRemoteOptionAvailable"
            name="isRemoteOptionAvailable"
            checked={formData.isRemoteOptionAvailable}
            onChange={handleInputChange}
            className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-2 focus:ring-green-500"
          />
          <label
            htmlFor="isRemoteOptionAvailable"
            className="ml-2 text-sm font-medium text-gray-700"
          >
            Remote Option Available
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isMotorCapacity"
            name="isMotorCapacity"
            checked={formData.isMotorCapacity}
            onChange={handleInputChange}
            className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-2 focus:ring-green-500"
          />
          <label
            htmlFor="isMotorCapacity"
            className="ml-2 text-sm font-medium text-gray-700"
          >
            Motor Capacity
          </label>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isPolingOptionAvailable"
            name="isPolingOptionAvailable"
            checked={formData.isPolingOptionAvailable}
            onChange={handleInputChange}
            className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-2 focus:ring-green-500"
          />
          <label
            htmlFor="isPolingOptionAvailable"
            className="ml-2 text-sm font-medium text-gray-700"
          >
            Poling Option Available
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
          {option ? "Update Option" : "Add Option"}
        </button>
      </div>
    </form>
  );
};

export default OptionForm;
