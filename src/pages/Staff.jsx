import moment from "moment";
import { useState, useMemo, useEffect } from "react";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import Modal from "react-modal";
import { IoMdClose } from "react-icons/io";
import { FaUserPlus } from "react-icons/fa6";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import userLogo from "../assets/user.png";
import axios from "../config/axiosConfig";
import secureLocalStorage from "react-secure-storage";
import Loader from "../components/Loader";

Modal.setAppElement("#root");

const GlobalFilter = ({ globalFilter, setGlobalFilter }) => (
  <input
    value={globalFilter || ""}
    onChange={(e) => setGlobalFilter(e.target.value)}
    placeholder="🔍 Search staff..."
    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#3D3788] focus:outline-none w-64 shadow-lg"
  />
);

const Staff = () => {
  document.title = "Staff | NepalHaat";
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    email: "",
    password: "",
    profilePicture: "",
    otherDetails: [],
  });
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.match(nameRegex)) {
      newErrors.name = "Name must be 2-50 alphabetic characters";
    }
    if (!formData.email.match(emailRegex)) {
      newErrors.email = "Email must be valid";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getAllStaff = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/user`);
      if (response.data.success) {
        const users = response.data.users;

        setData(users);
      }
    } catch (error) {
      console.log(error.response.data.message);
      console.log(error.response.data.error);
      toast.error(`${error.response.data.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllStaff();
  }, []);

  const handleDelete = async (id, name) => {
    try {
      const result = await Swal.fire({
        title: `Are you sure?`,
        text: `You are about to delete ${name}`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#bababa",
        confirmButtonText: "Yes, delete it!",
      });

      if (result.isConfirmed) {
        const response = await axios.delete(
          `${import.meta.env.VITE_API_URL}/user/${id}`
        );
        if (response.data.success) {
          Swal.fire({ text: "Staff deleted successfully", icon: "success" });
          getAllStaff();
        }
      }
    } catch (error) {
      console.error("Error deleting staff:", error);
      Swal.fire({
        text: error.response?.data?.message || "Failed to delete staff",
        icon: "error",
      });
    }
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({
      id: "",
      name: "",
      email: "",
      password: "",
      profilePicture: "",
      otherDetails: [],
    });
    setFile(null);
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (rowData) => {
    setIsEditMode(true);
    setFormData({
      id: rowData._id,
      name: rowData.name,
      email: rowData.email,
      password: "",
      profilePicture: rowData.profilePicture || "",
      otherDetails: rowData.otherDetails || [],
    });
    setFile(null);
    setErrors({});
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setErrors({});
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("email", formData.email);

      // Only append password if creating OR if user entered a new one
      if (!isEditMode || formData.password.trim() !== "") {
        formDataToSend.append("password", formData.password);
      }

      // Append profilePicture if a file was selected
      if (file) {
        formDataToSend.append("profilePicture", file);
      }

      // You can also append otherDetails if required
      // formData.otherDetails.forEach((detail, index) => {
      //   formDataToSend.append(`otherDetails[${index}]`, detail);
      // });

      let response;
      if (isEditMode) {
        response = await axios.put(
          `${import.meta.env.VITE_API_URL}/user/${formData.id}`,
          formDataToSend,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
        const user = secureLocalStorage.getItem("user");
        if (user.email === response.data.user.email) {
          secureLocalStorage.setItem("user", response.data.user);
        }
      } else {
        response = await axios.post(
          `${import.meta.env.VITE_API_URL}/user`,
          formDataToSend,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      if (response.data.success) {
        Swal.fire({
          text: isEditMode
            ? "Staff details updated successfully"
            : "New staff added successfully",
          icon: "success",
        });
        getAllStaff();
        closeModal();
        setFile(null);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      Swal.fire({
        text:
          error.response?.data?.message ||
          "An error occurred while submitting the form",
        icon: "error",
      });
    }
  };

  // Static columns
  const baseColumns = useMemo(
    () => [
      {
        Header: "#",
        accessor: "_id",
        Cell: (cellProps) => <span>{cellProps.row.index + 1}</span>,
      },
      {
        Header: "Staff Name",
        accessor: "name",
        Cell: ({ row }) => (
          <div className="flex items-center space-x-3 ">
            <img
              src={
                row.original.profilePicture
                  ? `${import.meta.env.VITE_IMG_URL}/${
                      row.original.profilePicture
                    }`
                  : userLogo
              }
              alt={row.original.name}
              className="h-10 w-10 rounded-full object-cover"
            />
            <span>{row.original.name}</span>
          </div>
        ),
      },
      { Header: "Email Address", accessor: "email" },
      {
        Header: "Created At",
        accessor: "createdAt",
        Cell: ({ value }) => moment(value).format("DD MMM YYYY | hh:mm A"),
      },
    ],
    []
  );

  // Dynamic action column
  const actionColumn = useMemo(
    () => ({
      Header: "Actions",
      accessor: "action",
      Cell: ({ row }) => {
        return (
          <div className="flex space-x-2">
            <button
              title={`Update ${row.original.name} details`}
              className="cursor-pointer"
              onClick={() => openEditModal(row.original)}
            >
              <span className="material-icons text-green-600 hover:text-white hover:bg-green-600 p-1 rounded transition duration-200">
                edit
              </span>
            </button>

            <button
              title={`Delete ${row.original.name}`}
              className="cursor-pointer"
              onClick={() => handleDelete(row.original._id, row.original.name)}
            >
              <span className="material-icons text-red-600 hover:text-white hover:bg-red-600 p-1 rounded transition duration-200">
                delete
              </span>
            </button>
          </div>
        );
      },
    }),
    []
  );

  // Final columns with action column added
  const columns = useMemo(
    () => [...baseColumns, actionColumn],
    [actionColumn, baseColumns]
  );

  // Table hooks
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    page,
    state,
    setGlobalFilter,
    canPreviousPage,
    canNextPage,
    pageOptions,
    nextPage,
    previousPage,
    gotoPage,
    setPageSize,
  } = useTable(
    {
      columns,
      data,
      initialState: { pageSize: 5 },
    },
    useGlobalFilter,
    usePagination
  );

  const { globalFilter, pageIndex, pageSize } = state;

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="p-6 bg-white shadow-lg rounded-lg">
          {/* Header controls */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
            <GlobalFilter
              globalFilter={globalFilter}
              setGlobalFilter={setGlobalFilter}
            />

            <div className="flex items-center space-x-2">
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="border border-gray-300 px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-[#3D3788] shadow-lg"
              >
                {[5, 10, 15].map((size) => (
                  <option key={size} value={size}>
                    Show {size}
                  </option>
                ))}
              </select>
              <div>
                <button
                  onClick={openAddModal}
                  className="px-4 py-2 text-sm font-semibold bg-gradient-to-br from-[#632d90] to-[#283984] text-white rounded-lg transition-all duration-200 cursor-pointer hover:from-[#283984] hover:to-[#632d90] shadow-lg flex items-center space-x-2 active:scale-95"
                >
                  <span className="flex items-center">
                    <FaUserPlus className="me-2" /> Add Staff
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table
              {...getTableProps()}
              className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg"
            >
              <thead className="bg-blue-50 text-sm text-[#632d90]">
                {headerGroups.map((headerGroup) => (
                  <tr
                    {...headerGroup.getHeaderGroupProps()}
                    key={headerGroup.id}
                  >
                    {headerGroup.headers.map((column) => (
                      <th
                        {...column.getHeaderProps()}
                        className="px-4 py-3 text-left font-semibold border-b"
                        key={column.id}
                      >
                        {column.render("Header")}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody {...getTableBodyProps()} className="text-sm text-gray-600">
                {page.map((row) => {
                  prepareRow(row);
                  return (
                    <tr
                      {...row.getRowProps()}
                      className="odd:bg-white even:bg-gray-50 hover:bg-blue-50 transition"
                      key={row.id}
                    >
                      {row.cells.map((cell) => (
                        <td
                          {...cell.getCellProps()}
                          className="px-4 py-3 border-b border-gray-300"
                          key={cell.column.id}
                        >
                          {cell.render("Cell")}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                {page.length === 0 && (
                  <tr>
                    <td colSpan={columns.length} className="text-center py-4">
                      No staff available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-600">
            <div>
              Page{" "}
              <strong>
                {pageIndex + 1} of {pageOptions.length}
              </strong>
            </div>
            <div className="space-x-2">
              <button
                onClick={() => gotoPage(0)}
                disabled={!canPreviousPage}
                className="px-3 py-1 bg-gray-100 border border-gray-300 rounded hover:bg-gray-200 disabled:opacity-50"
              >
                {"<<"}
              </button>
              <button
                onClick={() => previousPage()}
                disabled={!canPreviousPage}
                className="px-3 py-1 bg-gray-100 border border-gray-300 rounded hover:bg-gray-200 disabled:opacity-50"
              >
                {"<"}
              </button>
              <button
                onClick={() => nextPage()}
                disabled={!canNextPage}
                className="px-3 py-1 bg-gray-100 border border-gray-300 rounded hover:bg-gray-200 disabled:opacity-50"
              >
                {">"}
              </button>
              <button
                onClick={() => gotoPage(pageOptions.length - 1)}
                disabled={!canNextPage}
                className="px-3 py-1 bg-gray-100 border border-gray-300 rounded hover:bg-gray-200 disabled:opacity-50"
              >
                {">>"}
              </button>
            </div>
          </div>

          {/* Modal for Add/Edit Customer */}
          <Modal
            isOpen={isModalOpen}
            onRequestClose={closeModal}
            closeTimeoutMS={300}
            className={`w-3/5 mx-auto bg-[#fafafa] rounded-lg shadow-xl transform transition-all duration-300 
         ${isModalOpen ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
            overlayClassName={`fixed inset-0 bg-black/60 bg-opacity-50 flex items-center justify-center transition-opacity duration-300 
          ${isModalOpen ? "opacity-100" : "opacity-0"}`}
          >
            <div className="text-xl text-[#632d90] flex justify-between items-center font-semibold mb-4 px-4 py-3 border-b border-gray-300">
              <h2>{isEditMode ? "Edit Staff" : "Add Staff"}</h2>
              <h2
                onClick={closeModal}
                className="cursor-pointer text-gray-500 hover:text-red-600"
              >
                <IoMdClose />
              </h2>
            </div>
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <section className="flex w-full">
                <div className="flex-1 space-y-4 px-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Staff Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      className={`mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${
                        errors.name
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:ring-[#3D3788]"
                      }`}
                    />
                    {errors.name && (
                      <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleFormChange}
                      className={`mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${
                        errors.email
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:ring-[#3D3788]"
                      }`}
                    />
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex-1 space-y-4 px-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleFormChange}
                      className={`mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${
                        errors.password
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:ring-[#3D3788]"
                      }`}
                    />
                    {errors.password && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Profile Picture Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Profile Picture
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setFile(e.target.files[0])}
                      className="mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 border-gray-300 focus:ring-[#3D3788]"
                    />
                    {(file || formData.profilePicture) && (
                      <div className="mt-2 flex items-center space-x-2">
                        <img
                          src={
                            file
                              ? URL.createObjectURL(file)
                              : `${import.meta.env.VITE_IMG_URL}/${
                                  formData.profilePicture
                                }`
                          }
                          alt="Preview"
                          className="h-12 w-12 rounded-full object-cover"
                        />
                        <span className="text-xs text-gray-500">
                          {file ? file.name : "Current Picture"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              <div className="flex justify-end space-x-2 px-4 py-3 text-sm">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 cursor-pointer transition duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#632d90] text-white rounded-md hover:bg-[#283984] cursor-pointer transition duration-200"
                >
                  {isEditMode ? "Update" : "Submit"}
                </button>
              </div>
            </form>
          </Modal>
        </div>
      )}
    </>
  );
};

export default Staff;
