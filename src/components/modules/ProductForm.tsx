import React, { useState, useEffect } from "react";
import { X, Plus, Upload, Image as ImageIcon } from "lucide-react";
import { Product, Category } from "../../types";
import { toast } from "react-toastify";

interface ProductFormProps {
  product?: Product | null;
  categories: Category[];
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({
  product,
  categories,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    mainCategory: product?.mainCategory?._id || product?.mainCategory || "",
    productName: product?.productName || "",
    productDescription: product?.productDescription || "",
    features: product?.features || [""],
    benefits: product?.benefits || [""],
    considerations: product?.considerations || [""],
    strikePrice: product?.strikePrice || "",
    price: product?.price || "",
    isActive: product?.isActive ?? true,
  });

  const [productImages, setProductImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>(
    product?.productImages || []
  );
  const [imagesToRemove, setImagesToRemove] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categoriesArray = Array.isArray(categories) ? categories : [];

  useEffect(() => {
    if (product) {
      setFormData({
        mainCategory: product.mainCategory?._id || product.mainCategory || "",
        productName: product.productName || "",
        productDescription: product.productDescription || "",
        features: product.features || [""],
        benefits: product.benefits || [""],
        considerations: product.considerations || [""],
        strikePrice: product.strikePrice || "",
        price: product.price || "",
        isActive: product.isActive ?? true,
      });
      setExistingImages(product.productImages || []);
      setProductImages([]);
      setImagesToRemove([]);
    }
  }, [product]);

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

  const handleArrayChange = (
    index: number,
    value: string,
    field: "features" | "benefits" | "considerations"
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === index ? value : item)),
    }));
  };

  const addArrayItem = (field: "features" | "benefits" | "considerations") => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...prev[field], ""],
    }));
    toast.success(`${field.slice(0, -1)} added successfully!`, { autoClose: 2000 });
  };

  const removeArrayItem = (
    index: number,
    field: "features" | "benefits" | "considerations"
  ) => {
    if (formData[field].length <= 1) {
      toast.error(`At least one ${field.slice(0, -1)} is required.`);
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
    toast.success(`${field.slice(0, -1)} removed successfully!`, { autoClose: 2000 });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const validFiles = filesArray.filter((file) => {
        if (file.size > 10 * 1024 * 1024) {
          // 10MB limit
          toast.error(`Image ${file.name} exceeds 10MB limit.`);
          return false;
        }
        return true;
      });
      setProductImages((prev) => [...prev, ...validFiles]);
      if (validFiles.length > 0) {
        toast.success(`${validFiles.length} image(s) uploaded successfully!`, {
          autoClose: 2000,
        });
      }
    }
  };

  const removeNewImage = (index: number) => {
    setProductImages((prev) => prev.filter((_, i) => i !== index));
    toast.success("New image removed successfully!", { autoClose: 2000 });
  };

  const removeExistingImage = (imageName: string) => {
    setExistingImages((prev) => prev.filter((img) => img !== imageName));
    setImagesToRemove((prev) => [...prev, imageName]);
    toast.success("Existing image removed successfully!", { autoClose: 2000 });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.mainCategory) {
      toast.error("Please select a category.");
      return;
    }
    if (!formData.productName.trim()) {
      toast.error("Please enter a product name.");
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error("Please enter a valid price greater than 0.");
      return;
    }
    if (
      formData.strikePrice &&
      parseFloat(formData.strikePrice) <= parseFloat(formData.price)
    ) {
      toast.error("Strike price must be greater than the regular price.");
      return;
    }
    if (formData.features.length === 0 || !formData.features[0].trim()) {
      toast.error("Please enter at least one feature.");
      return;
    }
    if (formData.benefits.length === 0 || !formData.benefits[0].trim()) {
      toast.error("Please enter at least one benefit.");
      return;
    }
    if (
      formData.considerations.length === 0 ||
      !formData.considerations[0].trim()
    ) {
      toast.error("Please enter at least one consideration.");
      return;
    }
    if (existingImages.length === 0 && productImages.length === 0) {
      toast.error("Please upload at least one product image.");
      return;
    }

    setIsSubmitting(true);

    try {
      const formDataToSubmit = new FormData();

      formDataToSubmit.append("mainCategory", formData.mainCategory);
      formDataToSubmit.append("productName", formData.productName);
      formDataToSubmit.append(
        "productDescription",
        formData.productDescription
      );
      formDataToSubmit.append("strikePrice", formData.strikePrice);
      formDataToSubmit.append("price", formData.price);
      formDataToSubmit.append("isActive", formData.isActive.toString());

      formData.features.forEach((feature, index) => {
        if (feature.trim()) {
          formDataToSubmit.append(`features[${index}]`, feature);
        }
      });

      formData.benefits.forEach((benefit, index) => {
        if (benefit.trim()) {
          formDataToSubmit.append(`benefits[${index}]`, benefit);
        }
      });

      formData.considerations.forEach((consideration, index) => {
        if (consideration.trim()) {
          formDataToSubmit.append(`considerations[${index}]`, consideration);
        }
      });

      if (product && imagesToRemove.length > 0) {
        formDataToSubmit.append(
          "imagesToRemove",
          JSON.stringify(imagesToRemove)
        );
      }

      productImages.forEach((image) => {
        formDataToSubmit.append("productImages", image);
      });

      await onSubmit(formDataToSubmit);

      // Clean up image previews
      productImages.forEach((image) => {
        URL.revokeObjectURL(URL.createObjectURL(image));
      });
    } catch (error) {
      // Error is handled in the parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderArrayField = (
    field: "features" | "benefits" | "considerations",
    label: string
  ) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label} *
      </label>
      {formData[field].map((item, index) => (
        <div key={index} className="flex items-center mb-2">
          <input
            type="text"
            value={item}
            onChange={(e) => handleArrayChange(index, e.target.value, field)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder={`Enter ${label.toLowerCase().slice(0, -1)}`}
            required={index === 0}
          />
          {formData[field].length > 1 && (
            <button
              type="button"
              onClick={() => removeArrayItem(index, field)}
              className="ml-2 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => addArrayItem(field)}
        className="flex items-center text-blue-600 hover:text-blue-700 text-sm"
      >
        <Plus size={16} className="mr-1" />
        Add {label.slice(0, -1)}
      </button>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="mainCategory"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Category *
          </label>
          <select
            id="mainCategory"
            name="mainCategory"
            value={formData.mainCategory}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select Category</option>
            {categoriesArray
              .filter((cat) => cat.isActive)
              .map((category) => (
                <option key={category._id} value={category._id}>
                  {category.mainCategoryName}
                </option>
              ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="productName"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Product Name *
          </label>
          <input
            type="text"
            id="productName"
            name="productName"
            value={formData.productName}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter product name"
          />
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="productDescription"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Product Description
          </label>
          <textarea
            id="productDescription"
            name="productDescription"
            value={formData.productDescription}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter product description"
          />
        </div>

        <div>
          <label
            htmlFor="strikePrice"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Strike Price (AED)
          </label>
          <input
            type="number"
            id="strikePrice"
            name="strikePrice"
            value={formData.strikePrice}
            onChange={handleInputChange}
            step="0.01"
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="0.00"
          />
        </div>

        <div>
          <label
            htmlFor="price"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Price (AED) *
          </label>
          <input
            type="number"
            id="price"
            name="price"
            value={formData.price}
            onChange={handleInputChange}
            required
            step="0.01"
            min="0"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="0.00"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Product Images *
        </label>

        {existingImages.length > 0 && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">Existing Images:</p>
            <div className="flex flex-wrap gap-2">
              {existingImages.map((image, index) => (
                <div key={index} className="relative">
                  <img
                    src={`https://api.homeshadesuae.com/admin/productImages/${image}`}
                    alt={`Product ${index + 1}`}
                    className="w-20 h-20 object-cover rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(image)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
          <input
            type="file"
            id="productImages"
            multiple
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <label htmlFor="productImages" className="cursor-pointer">
            <Upload size={24} className="mx-auto text-gray-400 mb-2" />
            <p className="text-sm text-gray-600">
              Click to upload images or drag and drop
            </p>
            <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
          </label>
        </div>

        {productImages.length > 0 && (
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">New Images:</p>
            <div className="flex flex-wrap gap-2">
              {productImages.map((image, index) => (
                <div key={index} className="relative">
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`Preview ${index + 1}`}
                    className="w-20 h-20 object-cover rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {renderArrayField("features", "Features")}
        {renderArrayField("benefits", "Benefits")}
        {renderArrayField("considerations", "Considerations")}
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="isActive"
          name="isActive"
          checked={formData.isActive}
          onChange={handleInputChange}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
        />
        <label
          htmlFor="isActive"
          className="ml-2 text-sm font-medium text-gray-700"
        >
          Active Product
        </label>
      </div>

      <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={
            isSubmitting ||
            (existingImages.length === 0 && productImages.length === 0)
          }
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {isSubmitting
            ? "Processing..."
            : product
            ? "Update Product"
            : "Add Product"}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
