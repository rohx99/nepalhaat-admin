import React, { useState } from "react";
import { categories } from "../../helpers/categories";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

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

const AddProduct = () => {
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

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.name]: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();

    // append all form fields
    Object.keys(formData).forEach((key) => {
      if (Array.isArray(formData[key])) {
        formData[key].forEach((item) => data.append(`${key}[]`, item));
      } else {
        data.append(key, formData[key]);
      }
    });

    // append files
    Object.keys(files).forEach((key) => {
      if (files[key]) data.append(key, files[key]);
    });

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/products`,
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      if (response.data.success) {
        toast.success(`${response.data.message}`);

        setFormData({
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

        setFiles({
          productImageOne: null,
          productImageTwo: null,
          productImageThree: null,
          productImageFour: null,
          productImageFive: null,
          productVideo: null,
        });

        navigate("/products");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to add product");
    }
  };

  const selectedCategory = categories.find(
    (cat) => cat.category === formData.categoryName
  );

  const FileUploadCard = ({ name, label, accept, file }) => {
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

    return (
      <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-blue-300 transition-colors">
        {preview && accept.startsWith("image") ? (
          <div className="mb-4">
            <img
              src={preview}
              alt="Preview"
              className="w-24 h-24 object-cover rounded-lg mx-auto border"
            />
          </div>
        ) : preview && accept.startsWith("video") ? (
          <div className="mb-4">
            <video
              src={preview}
              className="w-32 h-20 object-cover rounded-lg mx-auto border"
              controls
            />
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
          {file ? "Change File" : "Choose File"}
        </label>

        {file && (
          <div className="mt-2">
            <p className="text-xs text-green-600 font-medium truncate">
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
                />
              ))}
            </div>
          </FormSection>

          {/* Submit Button */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <button
              type="submit"
              onClick={handleSubmit}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:from-blue-700 hover:to-indigo-700 transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Add Product to Nepal Haat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddProduct;
