import axios from "axios";
import moment from "moment";
import { useState, useMemo, useEffect } from "react";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import Modal from "react-modal";
import { IoMdClose } from "react-icons/io";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { RiDiscountPercentLine } from "react-icons/ri";
import Loader from "../components/Loader";

Modal.setAppElement("#root");

const GlobalFilter = ({ globalFilter, setGlobalFilter }) => (
  <input
    value={globalFilter || ""}
    onChange={(e) => setGlobalFilter(e.target.value)}
    placeholder="🔍 Search coupons..."
    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#3D3788] focus:outline-none w-64 shadow-lg"
  />
);

const Coupon = () => {
  document.title = "Coupon | Nepal Haat";
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    code: "",
    type: "",
    value: "",
    expiresOn: "",
    isOneTime: false,
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({});

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) {
      newErrors.name = "Coupon name is required";
    }
    if (!formData.code) {
      newErrors.code = "Coupon code is required";
    }
    if (!formData.value) {
      newErrors.value = "Coupon value is required";
    }
    if (formData.isOneTime === undefined || formData.isOneTime === null) {
      newErrors.isOneTime = "Please select if the coupon is one-time use";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getAllCoupons = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/coupon`
      );
      if (response.data.success) {
        const coupons = response.data.coupons;

        setData(coupons);
        const statusMap = {};
        coupons.forEach((coupon) => {
          statusMap[coupon._id] = coupon.status || "Active";
        });
        setStatus(statusMap);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllCoupons();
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
          `${import.meta.env.VITE_API_URL}/coupon/${id}`
        );
        if (response.data.success) {
          Swal.fire({
            text: "Coupon deleted successfully",
            icon: "success",
          });
          getAllCoupons();
        }
      }
    } catch (error) {
      console.error("Error deleting coupon:", error);
      Swal.fire({
        text: error.response?.data?.error || "Failed to delete coupon",
        icon: "error",
      });
    }
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({
      id: "",
      name: "",
      code: "",
      type: "",
      value: "",
      expiresOn: "",
      isOneTime: false,
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (rowData) => {
    setIsEditMode(true);
    setFormData({
      id: rowData._id,
      name: rowData.name,
      code: rowData.code,
      type: rowData.type,
      value: rowData.value,
      expiresOn: rowData.expiresOn,
      isOneTime: rowData.isOneTime,
    });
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
      let response;
      if (isEditMode) {
        response = await axios.put(
          `${import.meta.env.VITE_API_URL}/coupon/${formData.id}`,
          formData
        );
      } else {
        response = await axios.post(
          `${import.meta.env.VITE_API_URL}/coupon`,
          formData
        );
      }

      if (response.data.success) {
        Swal.fire({
          text: isEditMode
            ? "Coupon details updated successfully"
            : "New coupon added successfully",
          icon: "success",
        });
        getAllCoupons();
        closeModal();
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      Swal.fire({
        text:
          error.response?.data?.error ||
          "An error occurred while submitting the form",
        icon: "error",
      });
    }
  };

  const handleStatusUpdate = async (value, id) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/coupon/${id}`,
        { status: value }
      );

      if (response.data.success) {
        toast.success("Status updated successfully");
      }

      getAllCoupons();
    } catch (error) {
      console.log(error);
      toast.error("Failed to update status");
    }
  };

  function formatString(str) {
    return str
      .replace(/-/g, " ") // replace - with space
      .replace(/\b\w/g, (char) => char.toUpperCase()); // capitalize first letter of each word
  }

  // Static columns
  const baseColumns = useMemo(
    () => [
      {
        Header: "#",
        accessor: "id",
        Cell: (cellProps) => <span>{cellProps.row.index + 1}</span>,
      },
      { Header: "Coupon Name", accessor: "name" },
      { Header: "Coupon Code", accessor: "code" },
      {
        Header: "Coupon Type",
        accessor: "type",
        Cell: ({ value }) => (value ? formatString(value) : "-"),
      },
      {
        Header: "Value",
        accessor: "value",
        Cell: ({ value, row }) => {
          if (!value) return "-";
          const type = row.original.type;
          const formattedValue = value; // Assuming formatString is not needed or is a simple pass-through
          if (type === "reduce-by-amount") {
            return `₹${formattedValue} off`;
          }
          return `${formattedValue}% off`;
        },
      },
      {
        Header: "Expires On",
        accessor: "expiresOn",
        Cell: ({ value }) => (value ? moment(value).format("DD/MM/YYYY") : "-"),
      },
      {
        Header: "Status",
        accessor: "status",
        Cell: ({ row }) => {
          const couponId = row.original._id;
          const selectedStatus = status[couponId] || "Active";
          return (
            <select
              value={selectedStatus}
              className="border border-gray-300 rounded px-2 py-1 bg-gray-50"
              onChange={(e) => {
                const newValue = e.target.value;
                setStatus((prev) => ({
                  ...prev,
                  [couponId]: newValue,
                }));
                handleStatusUpdate(newValue, couponId);
              }}
            >
              <option value="Active">Active</option>
              <option value="Deactivated">Deactivated</option>
            </select>
          );
        },
      },
    ],
    [status]
  );

  // Dynamic action column
  const actionColumn = useMemo(
    () => ({
      Header: "Action",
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
              onClick={() => handleDelete(row.original.id, row.original.name)}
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
  const columns = useMemo(() => [...baseColumns, actionColumn], [baseColumns]);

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
      initialState: { pageSize: 10 },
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
                  className="px-4 py-2 text-md font-semibold bg-gradient-to-br from-[#632d90] to-[#283984] text-white rounded-lg transition duration-200 cursor-pointer hover:from-[#283984] hover:to-[#632d90] shadow-lg flex items-center space-x-2"
                >
                  <span className="flex items-center">
                    <RiDiscountPercentLine className="me-2" /> Add Coupon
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
                      No coupons available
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

          {/* Modal for Add/Edit Coupon */}
          <Modal
            isOpen={isModalOpen}
            onRequestClose={closeModal}
            closeTimeoutMS={300}
            className={`w-full max-w-3xl mx-auto bg-white rounded-xl shadow-2xl transform transition-all duration-300 ${
              isModalOpen ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
            overlayClassName={`fixed inset-0 bg-black/60 flex items-center justify-center transition-opacity duration-300 ${
              isModalOpen ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-[#632d90]">
                {isEditMode ? "Edit Coupon" : "Add Coupon"}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-red-600 transition duration-200 cursor-pointer"
                aria-label="Close modal"
              >
                <IoMdClose size={24} />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      One Time Use? <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-2 flex space-x-6 py-2">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="isOneTime"
                          value="true"
                          checked={formData.isOneTime === true}
                          onChange={() =>
                            setFormData((prev) => ({
                              ...prev,
                              isOneTime: true,
                            }))
                          }
                          className="h-4 w-4 text-[#3D3788] border-gray-300"
                        />
                        <span className="ml-2 text-sm text-gray-600">Yes</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="isOneTime"
                          value="false"
                          checked={formData.isOneTime === false}
                          onChange={() =>
                            setFormData((prev) => ({
                              ...prev,
                              isOneTime: false,
                            }))
                          }
                          className="h-4 w-4 text-[#3D3788] border-gray-300"
                        />
                        <span className="ml-2 text-sm text-gray-600">No</span>
                      </label>
                    </div>
                    {errors.isOneTime && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.isOneTime}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Coupon Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      className={`mt-1 w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 shadow-sm transition duration-200 ${
                        errors.name
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:ring-[#3D3788]"
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-500">{errors.name}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Coupon Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="code"
                      value={formData.code}
                      onChange={handleFormChange}
                      className={`mt-1 w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 shadow-sm transition duration-200 ${
                        errors.code
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:ring-[#3D3788]"
                      }`}
                    />
                    {errors.code && (
                      <p className="mt-1 text-xs text-red-500">{errors.code}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Coupon Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleFormChange}
                      className={`mt-1 w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 shadow-sm transition duration-200 ${
                        errors.type
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:ring-[#3D3788]"
                      }`}
                    >
                      <option value="">Select Type</option>
                      <option value="reduce-by-amount">Reduce By Amount</option>
                      <option value="reduce-by-percent">
                        Reduce By Percent
                      </option>
                    </select>
                    {errors.type && (
                      <p className="mt-1 text-xs text-red-500">{errors.type}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Coupon Value <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="value"
                      value={formData.value}
                      onChange={handleFormChange}
                      className={`mt-1 w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 shadow-sm transition duration-200 ${
                        errors.value
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:ring-[#3D3788]"
                      }`}
                    />
                    {errors.value && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.value}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Expiry Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="expiresOn"
                      value={moment(formData.expiresOn).format("YYYY-MM-DD")}
                      onChange={handleFormChange}
                      className={`mt-1 w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 shadow-sm transition duration-200 cursor-pointer ${
                        errors.expiresOn
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:ring-[#3D3788]"
                      }`}
                    />
                    {errors.expiresOn && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.expiresOn}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 shadow-sm transition duration-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-br from-[#632d90] to-[#283984] text-white font-medium rounded-lg hover:from-[#283984] hover:to-[#632d90] shadow-sm transition duration-200 cursor-pointer"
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

export default Coupon;
