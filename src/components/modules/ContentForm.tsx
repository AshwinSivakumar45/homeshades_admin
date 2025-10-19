import React, { useState, useEffect } from "react";
import { X, Plus, Upload, Trash2 } from "lucide-react";
import { Content, Section } from "../../types";
import { toast } from "react-toastify";

interface ContentFormProps {
  content?: Content | null;
  contentType: "product" | "blog";
  onSubmit: (formData: FormData) => void;
  onCancel: () => void;
}

const ContentForm: React.FC<ContentFormProps> = ({
  content,
  contentType,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    type: content?.type || contentType,
    pageTitle: content?.pageTitle || "",
    sections: content?.sections || [{ title: "", paragraph: "", image: "" }],
    meta: {
      description: content?.meta?.description || "",
      keywords: content?.meta?.keywords || [],
    },
  });
  const [newKeyword, setNewKeyword] = useState("");
  const [imageFiles, setImageFiles] = useState<(File | null)[]>(
    content?.sections?.map(() => null) || [null]
  );
  const [imagePreviews, setImagePreviews] = useState<string[]>(
    content?.sections?.map((s) => s.image || "") || [""]
  );

  useEffect(() => {
    if (content?.sections) {
      setImagePreviews(content.sections.map((section) => section.image || ""));
      setImageFiles(content.sections.map(() => null));
    }
  }, [content]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (name.startsWith("meta.")) {
      const metaField = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        meta: {
          ...prev.meta,
          [metaField]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSectionChange = (
    index: number,
    field: keyof Section,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.map((section, i) =>
        i === index ? { ...section, [field]: value } : section
      ),
    }));
  };

  const addSection = () => {
    setFormData((prev) => ({
      ...prev,
      sections: [...prev.sections, { title: "", paragraph: "", image: "" }],
    }));
    setImageFiles((prev) => [...prev, null]);
    setImagePreviews((prev) => [...prev, ""]);
  };

  const removeSection = (index: number) => {
    if (formData.sections.length > 1) {
      setFormData((prev) => ({
        ...prev,
        sections: prev.sections.filter((_, i) => i !== index),
      }));
      setImageFiles((prev) => prev.filter((_, i) => i !== index));
      setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    } else {
      toast.error("At least one section is required.");
    }
  };

  const addKeyword = () => {
    if (!newKeyword.trim()) {
      toast.error("Please enter a keyword.");
      return;
    }
    if (formData.meta.keywords.includes(newKeyword.trim())) {
      toast.error("Keyword already exists.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        keywords: [...prev.meta.keywords, newKeyword.trim()],
      },
    }));
    setNewKeyword("");
    toast.success("Keyword added successfully!", { autoClose: 2000 });
  };

  const removeKeyword = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        keywords: prev.meta.keywords.filter((_, i) => i !== index),
      },
    }));
    toast.success("Keyword removed successfully!", { autoClose: 2000 });
  };

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    sectionIndex: number
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        toast.error("Image size exceeds 5MB limit.");
        return;
      }
      setImageFiles((prev) => {
        const newFiles = [...prev];
        newFiles[sectionIndex] = file;
        return newFiles;
      });

      const previewUrl = URL.createObjectURL(file);
      setImagePreviews((prev) => {
        const newPreviews = [...prev];
        newPreviews[sectionIndex] = previewUrl;
        return newPreviews;
      });

      setFormData((prev) => ({
        ...prev,
        sections: prev.sections.map((section, i) =>
          i === sectionIndex ? { ...section, image: file.name } : section
        ),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Form validation
    if (!formData.pageTitle.trim()) {
      toast.error("Please enter a page title.");
      return;
    }
    if (formData.sections.length === 0) {
      toast.error("At least one section is required.");
      return;
    }
    for (let i = 0; i < formData.sections.length; i++) {
      const section = formData.sections[i];
      if (!section.title.trim()) {
        toast.error(`Please enter a title for section ${i + 1}.`);
        return;
      }
      if (!section.paragraph.trim()) {
        toast.error(`Please enter content for section ${i + 1}.`);
        return;
      }
    }

    const formDataObj = new FormData();
    formDataObj.append("type", formData.type);
    formDataObj.append("pageTitle", formData.pageTitle);

    formData.sections.forEach((section, index) => {
      formDataObj.append(`sections[${index}][title]`, section.title);
      formDataObj.append(`sections[${index}][paragraph]`, section.paragraph);

      if (imageFiles[index]) {
        formDataObj.append(`sections[${index}][image]`, imageFiles[index]!);
      } else if (
        section.image &&
        content?.sections?.[index]?.image === section.image
      ) {
        formDataObj.append(`sections[${index}][image]`, section.image);
      }
    });

    if (formData.meta.description) {
      formDataObj.append("meta[description]", formData.meta.description);
    }

    formData.meta.keywords.forEach((keyword, index) => {
      formDataObj.append(`meta[keywords][${index}]`, keyword);
    });

    onSubmit(formDataObj);

    imagePreviews.forEach((preview) => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 max-h-96 overflow-y-auto"
    >
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Content Type
        </label>
        <input
          type="text"
          value={formData.type.toUpperCase()}
          readOnly
          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Page Title *
        </label>
        <input
          type="text"
          name="pageTitle"
          value={formData.pageTitle}
          onChange={handleInputChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          placeholder={`Enter ${contentType} page title`}
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Sections *
          </label>
          <button
            type="button"
            onClick={addSection}
            className="flex items-center text-sm text-purple-600 hover:text-purple-700"
          >
            <Plus size={16} className="mr-1" />
            Add Section
          </button>
        </div>

        <div className="space-y-4">
          {formData.sections.map((section, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-sm font-medium text-gray-700">
                  Section {index + 1}
                </h4>
                {formData.sections.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSection(index)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              <div className="mb-3">
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Section Title *
                </label>
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) =>
                    handleSectionChange(index, "title", e.target.value)
                  }
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  placeholder="Enter section title"
                />
              </div>

              <div className="mb-3">
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Section Content *
                </label>
                <textarea
                  value={section.paragraph}
                  onChange={(e) =>
                    handleSectionChange(index, "paragraph", e.target.value)
                  }
                  required
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  placeholder="Enter section content"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Section Image
                </label>
                <div className="flex items-center space-x-4">
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageChange(e, index)}
                      className="hidden"
                      id={`section-image-${index}`}
                    />
                    <label
                      htmlFor={`section-image-${index}`}
                      className="flex items-center px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors text-sm"
                    >
                      <Upload size={14} className="mr-2" />
                      Upload Image
                    </label>
                  </div>
                  {imagePreviews[index] && (
                    <div className="relative">
                      <img
                        src={
                          imagePreviews[index].startsWith("blob:")
                            ? imagePreviews[index]
                            : `https://api.homeshadesuae.com/admin/contentImages/${imagePreviews[index]}`
                        }
                        alt={`Section ${index + 1}`}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Meta Description
        </label>
        <textarea
          name="meta.description"
          value={formData.meta.description}
          onChange={handleInputChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          placeholder="Enter meta description for SEO"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Keywords
        </label>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            onKeyPress={(e) =>
              e.key === "Enter" && (e.preventDefault(), addKeyword())
            }
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            placeholder="Enter keyword"
          />
          <button
            type="button"
            onClick={addKeyword}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.meta.keywords.map((keyword, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
            >
              {keyword}
              <button
                type="button"
                onClick={() => removeKeyword(index)}
                className="ml-2 text-purple-500 hover:text-purple-700"
              >
                <X size={14} />
              </button>
            </span>
          ))}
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
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          {content ? "Update Content" : "Create Content"}
        </button>
      </div>
    </form>
  );
};

export default ContentForm;
