import axios from "axios";
import moment from "moment";
import { useState, useMemo, useEffect } from "react";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import Modal from "react-modal";
import { IoMdClose } from "react-icons/io";
import { FaUserPlus } from "react-icons/fa6";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

Modal.setAppElement("#root");

const GlobalFilter = ({ globalFilter, setGlobalFilter }) => (
  <input
    value={globalFilter || ""}
    onChange={(e) => setGlobalFilter(e.target.value)}
    placeholder="🔍 Search customers..."
    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#3D3788] focus:outline-none w-64 shadow-lg"
  />
);

const CustomerTable = () => {
  document.title = "Customers | Nepal Haat";
  const [loadingId, setLoadingId] = useState(null);
  const [data, setData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    customerName: "",
    customerNameGujarati: "",
    vehicle: "",
    contactNumber: "",
    purchasedDate: "",
    expiryDate: "",
  });
  const [errors, setErrors] = useState({});
  const [script, setScript] = useState({});

  const validateForm = () => {
    const newErrors = {};
    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    const gujaratiNameRegex = /^[\u0A80-\u0AFF\s]{2,50}$/;
    const vehicleRegex = /^[a-zA-Z0-9\s]{2,50}$/;
    const phoneRegex = /^\d{10}$/;

    if (!formData.customerName.match(nameRegex)) {
      newErrors.customerName = "Name must be 2-50 alphabetic characters";
    }
    if (!formData.customerNameGujarati.match(gujaratiNameRegex)) {
      newErrors.customerNameGujarati =
        "Gujarati name must be 2-50 Gujarati characters";
    }
    if (!formData.vehicle.match(vehicleRegex)) {
      newErrors.vehicle = "Vehicle must be 2-50 alphanumeric characters";
    }
    if (!formData.contactNumber.match(phoneRegex)) {
      newErrors.contactNumber = "Contact number must be exactly 10 digits";
    }
    if (!formData.purchasedDate) {
      newErrors.purchasedDate = "Purchase date is required";
    }
    if (!formData.expiryDate) {
      newErrors.expiryDate = "Expiry date is required";
    }
    if (formData.purchasedDate && formData.expiryDate) {
      const purchase = new Date(formData.purchasedDate);
      const expiry = new Date(formData.expiryDate);
      if (expiry <= purchase) {
        newErrors.expiryDate = "Expiry date must be after purchase date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getAllCustomers = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/customers`
      );
      if (response.data.success) {
        const customers = response.data.customers;

        setData(customers);
        const scriptMap = {};
        customers.forEach((customer) => {
          scriptMap[customer.id] = customer.script || "insurance";
        });
        setScript(scriptMap);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch customers");
    }
  };

  useEffect(() => {
    getAllCustomers();
  }, []);

  const handleSubmit = async (
    contactNumber,
    customerName,
    id,
    purchaseYear,
    vehicle,
    expiryDate,
    script
  ) => {
    setLoadingId(id);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/make-insurance-call`,
        {
          to: contactNumber,
          customerName,
          purchaseYear,
          vehicle,
          expiryDate,
          customerId: id,
          script,
        }
      );

      if (response.data.success) {
        toast.success("Call initiated successfully");
      }
    } catch (error) {
      console.error("Error initiating call:", error);
      toast.error(error.response?.data?.error || "Failed to initiate call");
    } finally {
      setLoadingId(null);
    }
  };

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
          `${import.meta.env.VITE_API_URL}/customers/${id}`
        );
        if (response.data.success) {
          Swal.fire({
            text: "Customer deleted successfully",
            icon: "success",
          });
          getAllCustomers();
        }
      }
    } catch (error) {
      console.error("Error deleting customer:", error);
      Swal.fire({
        text: error.response?.data?.error || "Failed to delete customer",
        icon: "error",
      });
    }
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({
      id: "",
      customerName: "",
      customerNameGujarati: "",
      vehicle: "",
      contactNumber: "",
      purchasedDate: "",
      expiryDate: "",
    });
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (rowData) => {
    setIsEditMode(true);
    setFormData({
      id: rowData.id,
      customerName: rowData.customerName,
      customerNameGujarati: rowData.customerNameGujarati,
      vehicle: rowData.vehicle,
      contactNumber: rowData.contactNumber,
      purchasedDate: moment(rowData.purchasedDate).format("YYYY-MM-DD"),
      expiryDate: moment(rowData.expiryDate).format("YYYY-MM-DD"),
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
          `${import.meta.env.VITE_API_URL}/customers/${formData.id}`,
          formData
        );
      } else {
        response = await axios.post(
          `${import.meta.env.VITE_API_URL}/customers`,
          formData
        );
      }

      if (response.data.success) {
        Swal.fire({
          text: isEditMode
            ? "Customer details updated successfully"
            : "New customer added successfully",
          icon: "success",
        });
        getAllCustomers();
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

  const handleScriptUpdate = async (value, id) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/customers/${id}`,
        { script: value }
      );

      if (response.data.success) {
        toast.success("Script updated successfully");
      }

      getAllCustomers();
    } catch (error) {
      console.log(error);
      toast.error("Failed to update script");
    }
  };

  // Static columns
  const baseColumns = useMemo(
    () => [
      {
        Header: "#",
        accessor: "id",
        Cell: (cellProps) => <span>{cellProps.row.index + 1}</span>,
      },
      { Header: "Customer Name", accessor: "customerName" },
      { Header: "Gujarati Name", accessor: "customerNameGujarati" },
      { Header: "Vehicle", accessor: "vehicle" },
      { Header: "Contact Number", accessor: "contactNumber" },
      {
        Header: "Purchased On",
        accessor: "purchasedDate",
        Cell: ({ value }) => (value ? moment(value).format("DD/MM/YYYY") : "-"),
      },
      {
        Header: "Expiry On",
        accessor: "expiryDate",
        Cell: ({ value }) => (value ? moment(value).format("DD/MM/YYYY") : "-"),
      },
      {
        Header: "Script",
        accessor: "script",
        Cell: ({ row }) => {
          const customerId = row.original.id;
          const selectedScript = script[customerId] || "insurance";
          return (
            <select
              value={selectedScript}
              className="border border-gray-300 rounded px-2 py-1 bg-gray-50"
              onChange={(e) => {
                const newValue = e.target.value;

                setScript((prev) => ({
                  ...prev,
                  [customerId]: newValue,
                }));
                handleScriptUpdate(newValue, customerId);
              }}
            >
              <option value="insurance">Insurance</option>
              <option value="feedback">Feedback</option>
            </select>
          );
        },
      },
    ],
    [script]
  );

  // Dynamic action column
  const actionColumn = useMemo(
    () => ({
      Header: "Action",
      accessor: "action",
      Cell: ({ row }) => {
        const isLoading = loadingId === row.original.id;
        return (
          <div className="flex space-x-2">
            <button
              className="cursor-pointer"
              title={`Call ${row.original.customerName}`}
              disabled={isLoading}
              onClick={() =>
                handleSubmit(
                  row.original.contactNumber,
                  row.original.customerNameGujarati,
                  row.original.id,
                  moment(row.original.purchasedDate).format("YYYY"),
                  row.original.vehicle,
                  moment(row.original.expiryDate).format("D MMMM"),
                  row.original.script
                )
              }
            >
              {isLoading ? (
                <span className="material-icons animate-spin text-yellow-400">
                  autorenew
                </span>
              ) : (
                <span className="material-icons text-yellow-400 hover:text-white hover:bg-amber-400 p-1 rounded transition duration-200">
                  call
                </span>
              )}
            </button>

            <button
              title={`Update ${row.original.customerName} details`}
              className="cursor-pointer"
              onClick={() => openEditModal(row.original)}
            >
              <span className="material-icons text-green-600 hover:text-white hover:bg-green-600 p-1 rounded transition duration-200">
                edit
              </span>
            </button>

            <button
              title={`Delete ${row.original.customerName}`}
              className="cursor-pointer"
              onClick={() =>
                handleDelete(row.original.id, row.original.customerName)
              }
            >
              <span className="material-icons text-red-600 hover:text-white hover:bg-red-600 p-1 rounded transition duration-200">
                delete
              </span>
            </button>
          </div>
        );
      },
    }),
    [loadingId]
  );

  // Final columns with action column added
  const columns = useMemo(
    () => [...baseColumns, actionColumn],
    [baseColumns, loadingId]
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
                <FaUserPlus className="me-2" /> Add Customer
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
              <tr {...headerGroup.getHeaderGroupProps()} key={headerGroup.id}>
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
                  No customer available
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
          <h2>{isEditMode ? "Edit Customer" : "Add Customer"}</h2>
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
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleFormChange}
                  className={`mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${
                    errors.customerName
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-[#3D3788]"
                  }`}
                />
                {errors.customerName && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.customerName}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Gujarati Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="customerNameGujarati"
                  value={formData.customerNameGujarati}
                  onChange={handleFormChange}
                  className={`mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${
                    errors.customerNameGujarati
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-[#3D3788]"
                  }`}
                />
                {errors.customerNameGujarati && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.customerNameGujarati}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Vehicle <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="vehicle"
                  value={formData.vehicle}
                  onChange={handleFormChange}
                  className={`mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${
                    errors.vehicle
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-[#3D3788]"
                  }`}
                />
                {errors.vehicle && (
                  <p className="text-red-500 text-xs mt-1">{errors.vehicle}</p>
                )}
              </div>
            </div>
            <div className="flex-1 space-y-4 px-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleFormChange}
                  className={`mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${
                    errors.contactNumber
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-[#3D3788]"
                  }`}
                />
                {errors.contactNumber && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.contactNumber}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Purchase Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="purchasedDate"
                  value={formData.purchasedDate}
                  onChange={handleFormChange}
                  className={`mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${
                    errors.purchasedDate
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-[#3D3788]"
                  }`}
                />
                {errors.purchasedDate && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.purchasedDate}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Expiry Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleFormChange}
                  className={`mt-1 w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${
                    errors.expiryDate
                      ? "border-red-500 focus:ring-red-500"
                      : "border-gray-300 focus:ring-[#3D3788]"
                  }`}
                />
                {errors.expiryDate && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.expiryDate}
                  </p>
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
  );
};

export default CustomerTable;
