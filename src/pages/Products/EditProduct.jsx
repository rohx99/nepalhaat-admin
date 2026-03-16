import React, { useEffect, useState } from "react";
import { categories } from "../../helpers/categories";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";

const FormSection = ({ title, children }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
    <div className="flex items-center gap-3 mb-4">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
    </div>
    {children}
  </div>
);

const InputField = ({ label, required = false, children }) => (
  <div className="space-y-2">
    <label className="block text-sm font-medium text-gray-700">
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {children}
  </div>
);

const EditProduct = () => {
  const { id } = useParams();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    productName: "",
    categoryName: "",
    subCategoryName: "",
    gender: "",
    price: 0,
    color: [],
    sizes: [],
    quantity: 1,
    discount: "",
    description: "",
    sellerName: "Nepal Haat",
    sellerRating: 4.5,
  });

  const [existingMedia, setExistingMedia] = useState({
    productImageOne: null,
    productImageTwo: null,
    productImageThree: null,
    productImageFour: null,
    productImageFive: null,
    productVideo: null,
  });

  const fetchProduct = async (id) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/products/${id}`
      );

      if (response.data.success) {
        const product = response.data.product;

        setFormData({
          productName: product?.productName,
          categoryName: product?.categoryName,
          subCategoryName: product?.subCategoryName,
          gender: product?.gender,
          price: product?.price ?? 0,
          color: product?.color,
          sizes: product?.sizes,
          quantity: product?.quantity ?? 1,
          discount: product?.discount,
          description: product?.description,
          sellerName: product?.sellerName ?? "Nepal Haat",
          sellerRating: product?.sellerRating ?? 4.5,
        });

        // Set existing media URLs
        setExistingMedia({
          productImageOne: product?.productImageOne || null,
          productImageTwo: product?.productImageTwo || null,
          productImageThree: product?.productImageThree || null,
          productImageFour: product?.productImageFour || null,
          productImageFive: product?.productImageFive || null,
          productVideo: product?.productVideo || null,
        });
      }
    } catch (error) {
      console.log(error);
      toast.error(
        `${error.response.data.message || "Failed to fetch product"}`
      );
    }
  };

  useEffect(() => {
    fetchProduct(id);
  }, [id]);

  const [files, setFiles] = useState({
    productImageOne: null,
    productImageTwo: null,
    productImageThree: null,
    productImageFour: null,
    productImageFive: null,
    productVideo: null,
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "color" || name === "sizes") {
      setFormData({
        ...formData,
        [name]: value.split(",").map((item) => item.trim()),
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const formatFieldName = (name) => {
    return name
      .replace(/([A-Z])/g, " $1") // add space before capital letters
      .replace(/^./, (str) => str.toUpperCase()); // capitalize first letter
  };

  // Add function to remove existing media
  const handleRemoveExistingMedia = async (fieldName) => {
    const displayName = formatFieldName(fieldName);

    Swal.fire({
      title: "Are you sure?",
      text: `You are about to delete ${displayName}. This action cannot be undone!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(
            `${import.meta.env.VITE_API_URL}/products/${id}/media/${fieldName}`
          );
          setExistingMedia((prevMedia) => ({
            ...prevMedia,
            [fieldName]: null,
          }));
          toast.success(`${displayName} removed successfully`);
        } catch (error) {
          console.error(error);
          toast.error(`Failed to remove ${displayName}`);
        }
      }
    });
  };

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.name]: e.target.files[0] });
  };

  const handleRemoveFile = (fieldName) => {
    setFiles((prevFiles) => ({
      ...prevFiles,
      [fieldName]: null,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();

    Object.keys(formData).forEach((key) => {
      if (Array.isArray(formData[key])) {
        formData[key].forEach((item) => data.append(`${key}[]`, item));
      } else {
        data.append(key, formData[key]);
      }
    });

    Object.keys(files).forEach((key) => {
      if (files[key]) data.append(key, files[key]);
    });

    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/products/${id}`,
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (response.data.success) {
        toast.success(`${response.data.message}`);
        navigate("/products");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to update product");
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = categories.find(
    (cat) => cat.category === formData.categoryName
  );
  const FileUploadCard = ({
    name,
    label,
    accept,
    file,
    existingFile,
    onRemove,
    onRemoveExisting,
  }) => {
    const [preview, setPreview] = React.useState(null);

    React.useEffect(() => {
      if (file) {
        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
      } else {
        setPreview(null);
      }
    }, [file]);

    const handleRemove = (e) => {
      e.preventDefault();
      e.stopPropagation();
      onRemove(name);
    };

    const handleRemoveExisting = (e) => {
      e.preventDefault();
      e.stopPropagation();
      onRemoveExisting(name);
    };

    const showNewFile = file && preview;
    const showExistingFile = !file && existingFile;
    const isVideo = accept.startsWith("video");

    return (
      <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-blue-300 transition-colors relative">
        {file && (
          <button
            onClick={handleRemove}
            className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-colors z-10"
            title="Remove new file"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        )}
        {showExistingFile && (
          <button
            onClick={handleRemoveExisting}
            className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-colors z-10"
            title="Remove existing file"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        )}
        {showNewFile && !isVideo ? (
          <div className="mb-4">
            <img
              src={preview}
              alt="New preview"
              className="w-24 h-24 object-cover rounded-lg mx-auto border"
            />
            <p className="text-xs text-blue-600 mt-1">New file selected</p>
          </div>
        ) : showNewFile && isVideo ? (
          <div className="mb-4">
            <video
              src={preview}
              className="w-32 h-20 object-cover rounded-lg mx-auto border"
              controls
            />
            <p className="text-xs text-blue-600 mt-1">New video selected</p>
          </div>
        ) : showExistingFile && !isVideo ? (
          <div className="mb-4">
            {existingFile ? (
              <img
                src={`${import.meta.env.VITE_IMG_URL}/${existingFile.replace(
                  /^\//,
                  ""
                )}`}
                alt="Existing preview"
                className="w-24 h-24 object-cover rounded-lg mx-auto border"
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.nextSibling.textContent = "Failed to load image";
                }}
              />
            ) : (
              <p className="text-xs text-red-600 mt-1">No image available</p>
            )}
            <p className="text-xs text-green-600 mt-1">Current file</p>
          </div>
        ) : showExistingFile && isVideo ? (
          <div className="mb-4">
            {existingFile ? (
              <video
                src={`${import.meta.env.VITE_IMG_URL}/${existingFile.replace(
                  /^\//,
                  ""
                )}`}
                className="w-32 h-20 object-cover rounded-lg mx-auto border"
                controls
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.nextSibling.textContent = "Failed to load video";
                }}
              />
            ) : (
              <p className="text-xs text-red-600 mt-1">No video available</p>
            )}
            <p className="text-xs text-green-600 mt-1">Current video</p>
          </div>
        ) : (
          <div className="w-8 h-8 bg-gray-200 rounded mx-auto mb-2"></div>
        )}
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
        <input
          type="file"
          name={name}
          accept={accept}
          onChange={(e) => handleFileChange(e)}
          className="hidden"
          id={name}
        />
        <label
          htmlFor={name}
          className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
        >
          {file
            ? "Change File"
            : showExistingFile
            ? "Replace File"
            : "Choose File"}
        </label>
        {file && (
          <div className="mt-2">
            <p className="text-xs text-blue-600 font-medium truncate">
              {file.name}
            </p>
            <p className="text-xs text-gray-500">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen py-1">
      <div className="max-w-6xl mx-auto px-4">
        <div className="space-y-0">
          {/* Basic Information */}
          <FormSection title="Basic Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Product Name" required>
                <input
                  type="text"
                  name="productName"
                  value={formData.productName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                  placeholder="Enter product name"
                  required
                />
              </InputField>

              <InputField label="Category" required>
                <select
                  name="categoryName"
                  value={formData.categoryName}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      categoryName: e.target.value,
                      subCategoryName: "",
                    });
                  }}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat.category}>
                      {cat.category}
                    </option>
                  ))}
                </select>
              </InputField>

              <InputField label="Sub Category">
                <select
                  name="subCategoryName"
                  value={formData.subCategoryName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none disabled:bg-gray-50"
                  disabled={!selectedCategory?.subcategories}
                >
                  <option value="">
                    {selectedCategory?.subcategories
                      ? "Select Sub Category"
                      : "No Subcategories"}
                  </option>
                  {selectedCategory?.subcategories?.map((sub, idx) => (
                    <option key={idx} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </InputField>

              <InputField label="Gender">
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                >
                  <option value="">Select Gender</option>
                  <option value="Unisex">Unisex</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </InputField>

              <div className="md:col-span-2">
                <InputField label="Description">
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
                    rows="4"
                    placeholder="Describe your product..."
                  />
                </InputField>
              </div>
            </div>
          </FormSection>

          {/* Pricing & Inventory */}
          <FormSection title="Pricing & Inventory">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <InputField label="Price" required>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500">
                    ₹
                  </span>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </InputField>

              <InputField label="Quantity">
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                  placeholder="Available quantity"
                  min="0"
                />
              </InputField>

              <InputField label="Discount (%)">
                <input
                  type="number"
                  name="discount"
                  value={formData.discount}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                  placeholder="0"
                  min="0"
                  max="100"
                />
              </InputField>
            </div>
          </FormSection>

          {/* Product Variants */}
          <FormSection title="Product Variants">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Colors">
                <input
                  type="text"
                  name="color"
                  value={formData.color.join(", ")}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                  placeholder="red, blue, green, black"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Separate colors with commas
                </p>
              </InputField>

              <InputField label="Sizes">
                <input
                  type="text"
                  name="sizes"
                  value={formData.sizes.join(", ")}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                  placeholder="XS, S, M, L, XL, XXL"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Separate sizes with commas
                </p>
              </InputField>
            </div>
          </FormSection>

          {/* Seller Information */}
          <FormSection title="Seller Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Seller Name" required>
                <input
                  type="text"
                  name="sellerName"
                  value={formData.sellerName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                  placeholder="Enter seller name"
                  required
                />
              </InputField>

              <InputField label="Seller Rating" required>
                <div className="relative">
                  <input
                    type="number"
                    name="sellerRating"
                    min="1"
                    max="5"
                    step="0.1"
                    value={formData.sellerRating}
                    onChange={handleChange}
                    className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                    placeholder="4.5"
                    required
                  />
                  <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-yellow-400">
                    ★
                  </span>
                </div>
              </InputField>
            </div>
          </FormSection>

          {/* Media Upload */}
          <FormSection title="Product Media">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  name: "productImageOne",
                  label: "Main Image",
                  accept: "image/*",
                },
                {
                  name: "productImageTwo",
                  label: "Image 2",
                  accept: "image/*",
                },
                {
                  name: "productImageThree",
                  label: "Image 3",
                  accept: "image/*",
                },
                {
                  name: "productImageFour",
                  label: "Image 4",
                  accept: "image/*",
                },
                {
                  name: "productImageFive",
                  label: "Image 5",
                  accept: "image/*",
                },
                {
                  name: "productVideo",
                  label: "Product Video",
                  accept: "video/*",
                },
              ].map((field) => (
                <FileUploadCard
                  key={field.name}
                  name={field.name}
                  label={field.label}
                  accept={field.accept}
                  file={files[field.name]}
                  existingFile={existingMedia[field.name]}
                  onRemove={handleRemoveFile}
                  onRemoveExisting={handleRemoveExistingMedia}
                />
              ))}
            </div>
          </FormSection>

          {/* Submit Button */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={loading} // Disable button when loading
              className={`w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-6 rounded-lg font-semibold text-lg transition-all duration-200 shadow-lg hover:shadow-xl
                ${
                  loading
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:from-blue-700 hover:to-indigo-700 hover:scale-[1.02]"
                }`}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <svg
                    className="animate-spin h-5 w-5 mr-2 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8z"
                    ></path>
                  </svg>
                  Updating...
                </div>
              ) : (
                "Update Product"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditProduct;
