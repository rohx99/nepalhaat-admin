import axios from "axios";
import moment from "moment";
import { useState, useMemo, useEffect } from "react";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import Modal from "react-modal";
import { IoMdClose } from "react-icons/io";
import { toast } from "react-toastify";
import userLogo from "../assets/user.png";
import * as XLSX from "xlsx";
import Loader from "../components/Loader";

Modal.setAppElement("#root");

// 🔍 Search Filter Component
const GlobalFilter = ({ globalFilter, setGlobalFilter }) => (
  <input
    value={globalFilter || ""}
    onChange={(e) => setGlobalFilter(e.target.value)}
    placeholder="🔍 Search orders..."
    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#3D3788] focus:outline-none w-64 shadow-lg"
  />
);

const Orders = () => {
  document.title = "Orders | Nepal Haat";
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [status, setStatus] = useState({});
  const [isUpdating, setIsUpdating] = useState({});
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerContactNumber: "",
    customerAddress: "",
    customerCity: "",
    customerState: "",
    customerCountry: "",
    customerPincode: "",
    productName: "",
    productImage: "",
    quantity: "",
    color: "",
    size: "",
    couponId: "",
    finalPrice: "",
    status: "",
    deliveryAddress: "",
    trackingId: "",
    trackingCompany: "",
    trackingLink: "",
    createdAt: "",
    orderId: "",
  });

  const getAllOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/orders`
      );
      if (response.data.success) {
        setData(response.data.orders);
        const statusMap = {};
        response.data.orders.forEach((order) => {
          statusMap[order._id] = order.status || "Pending";
        });
        setStatus(statusMap);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllOrders();
  }, []);

  // Compute filtered data based on status and date range filters
  const filteredData = useMemo(() => {
    return data.filter((order) => {
      let matchesStatus = true;
      let matchesDate = true;

      // Apply status filter
      if (statusFilter) {
        matchesStatus = (order.status || "Pending") === statusFilter;
      }

      // Apply date range filter
      if (fromDate || toDate) {
        const orderDate = moment(order.createdAt);
        if (fromDate) {
          matchesDate =
            matchesDate && orderDate.isSameOrAfter(moment(fromDate));
        }
        if (toDate) {
          matchesDate = matchesDate && orderDate.isSameOrBefore(moment(toDate));
        }
      }

      return matchesStatus && matchesDate;
    });
  }, [data, statusFilter, fromDate, toDate]);

  // Export filtered orders to Excel
  const exportToExcel = () => {
    const exportData = filteredData.map((order) => ({
      "Order ID": order._id,
      "Product Name": order.productId?.productName || "-",
      "Customer Name": `${order.customerId?.firstName || ""} ${
        order.customerId?.lastName || ""
      }`,
      "Customer Email": order.customerId?.email || "-",
      "Contact Number": order.customerId?.contactNumber || "-",
      Address:
        `${order.customerId?.address || ""}, ${order.customerId?.city || ""}, ${
          order.customerId?.state || ""
        }, ${order.customerId?.country || ""} - ${
          order.customerId?.pincode || ""
        }`.trim() || "-",
      Quantity: order.quantity || "-",
      Color: order.color || "-",
      Size: order.size || "-",
      "Coupon ID": order.couponId || "-",
      "Final Price": order.finalPrice ? `₹${order.finalPrice}` : "-",
      Status: order.status || "Pending",
      "Delivery Address": order.deliveryAddress || "-",
      "Tracking ID": order.trackingId || "-",
      "Tracking Company": order.trackingCompany || "-",
      "Tracking Link": order.trackingLink || "-",
      "Ordered At": order.createdAt
        ? moment(order.createdAt).format("DD/MM/YYYY | hh:mm A")
        : "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");
    XLSX.writeFile(workbook, "orders.xlsx");
  };

  // 📌 Open Modal with all order details
  const openViewModal = (rowData) => {
    setFormData({
      customerName: `${rowData.customerId?.firstName || ""} ${
        rowData.customerId?.lastName || ""
      }`,
      customerEmail: rowData.customerId?.email || "",
      customerContactNumber: rowData.customerId?.contactNumber || "",
      customerAddress: rowData.customerId?.address || "",
      customerCity: rowData.customerId?.city || "",
      customerState: rowData.customerId?.state || "",
      customerCountry: rowData.customerId?.country || "",
      customerPincode: rowData.customerId?.pincode || "",
      productName: rowData.productId?.productName || "",
      productImage: rowData.productId?.productImageOne || "",
      quantity: rowData.quantity || "",
      color: rowData.color || "",
      size: rowData.size || "",
      couponId: rowData.couponId || "",
      finalPrice: rowData.finalPrice || "",
      status: rowData.status || "Pending",
      deliveryAddress: rowData.deliveryAddress || "",
      trackingId: rowData.trackingId || "",
      trackingCompany: rowData.trackingCompany || "",
      trackingLink: rowData.trackingLink || "",
      createdAt: rowData.createdAt || "",
      orderId: rowData._id || "",
    });
    setIsModalOpen(true);
  };

  // 📌 Open Tracking Modal
  const openTrackingModal = (rowData) => {
    setFormData((prev) => ({
      ...prev,
      orderId: rowData._id || "",
      trackingId: rowData.trackingId || "",
      trackingCompany: rowData.trackingCompany || "",
      trackingLink: rowData.trackingLink || "",
    }));
    setIsTrackingModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);
  const closeTrackingModal = () => setIsTrackingModalOpen(false);

  const handleStatusUpdate = async (value, id) => {
    setIsUpdating((prev) => ({ ...prev, [id]: true }));
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_URL}/orders/${id}`,
        { status: value }
      );
      if (response.data.success) {
        toast.success("Order status updated successfully");
        setStatus((prev) => ({
          ...prev,
          [id]: value,
        }));
        setData((prev) =>
          prev.map((order) =>
            order._id === id ? { ...order, status: value } : order
          )
        );
      }
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Failed to update order status"
      );
      getAllOrders();
    } finally {
      setIsUpdating((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleTrackingIDUpdate = async (e) => {
    e.preventDefault();
    const { orderId, trackingId, trackingCompany, trackingLink } = formData;
    if (!orderId) {
      toast.error("Order ID is missing");
      return;
    }
    setIsUpdating((prev) => ({ ...prev, [orderId]: true }));
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_URL}/orders/${orderId}`,
        { trackingId, trackingCompany, trackingLink }
      );
      if (response.data.success) {
        toast.success("Tracking ID updated successfully");
        setData((prev) =>
          prev.map((order) =>
            order._id === orderId
              ? { ...order, trackingId, trackingCompany, trackingLink }
              : order
          )
        );
        setFormData((prev) => ({
          ...prev,
          trackingId,
          trackingCompany,
          trackingLink,
        }));
        closeTrackingModal();
      }
    } catch (error) {
      console.error("Error updating tracking ID:", error);
      toast.error(
        error.response?.data?.message || "Failed to update tracking ID"
      );
    } finally {
      setIsUpdating((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  // 📌 Table Columns
  const baseColumns = useMemo(
    () => [
      {
        Header: "#",
        accessor: "_id",
        Cell: (cellProps) => <span>{cellProps.row.index + 1}</span>,
      },
      {
        Header: "Product Name",
        accessor: "productName",
        Cell: ({ row }) => (
          <div className="flex items-center space-x-3">
            <img
              src={
                row.original.productId?.productImageOne
                  ? `${import.meta.env.VITE_IMG_URL}/${
                      row.original.productId.productImageOne
                    }`
                  : userLogo
              }
              alt={row.original.productId?.productName || "Product"}
              className="h-10 w-10 rounded object-cover"
            />
            <span>{row.original.productId?.productName || "-"}</span>
          </div>
        ),
      },
      {
        Header: "Customer Name",
        accessor: "customerName",
        Cell: ({ row }) => (
          <span>{`${row.original.customerId?.firstName || ""} ${
            row.original.customerId?.lastName || ""
          }`}</span>
        ),
      },
      {
        Header: "Contact Number",
        accessor: "customerId.contactNumber",
        Cell: ({ value }) => value || "-",
      },
      {
        Header: "Order Status",
        accessor: "status",
        Cell: ({ row }) => {
          const orderId = row.original._id;
          const selectedStatus = status[orderId] || "Pending";
          return (
            <select
              value={selectedStatus}
              className="border border-gray-300 rounded px-2 py-1 bg-gray-50"
              onChange={(e) => {
                const newValue = e.target.value;
                handleStatusUpdate(newValue, orderId);
              }}
              disabled={isUpdating[orderId]}
            >
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Returned">Returned</option>
            </select>
          );
        },
      },
      {
        Header: "Ordered At",
        accessor: "createdAt",
        Cell: ({ value }) =>
          value ? moment(value).format("DD/MM/YYYY | hh:mm A") : "-",
      },
    ],
    [status, isUpdating]
  );

  // 📌 Action Column
  const actionColumn = useMemo(
    () => ({
      Header: "Action",
      accessor: "action",
      Cell: ({ row }) => (
        <div className="flex space-x-2">
          <button
            title={`Edit tracking ID for ${
              row.original.customerId?.firstName || ""
            } ${row.original.customerId?.lastName || ""}`}
            className="cursor-pointer"
            onClick={() => openTrackingModal(row.original)}
          >
            <span className="material-icons text-green-600 hover:text-white hover:bg-green-600 p-1 rounded transition duration-200">
              edit
            </span>
          </button>
          <button
            title={`View ${row.original.customerId?.firstName || ""} ${
              row.original.customerId?.lastName || ""
            } details`}
            className="cursor-pointer"
            onClick={() => openViewModal(row.original)}
          >
            <span className="material-icons text-amber-500 hover:text-white hover:bg-amber-500 p-1 rounded transition duration-200">
              visibility
            </span>
          </button>
        </div>
      ),
    }),
    []
  );

  const columns = useMemo(() => [...baseColumns, actionColumn], [baseColumns]);

  // 📌 React Table Hooks (use filteredData instead of data)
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
    // setPageSize,
  } = useTable(
    {
      columns,
      data: filteredData,
      initialState: { pageSize: 10 },
    },
    useGlobalFilter,
    usePagination
  );

  const { globalFilter, pageIndex } = state;
  // const { globalFilter, pageIndex, pageSize } = state;

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="p-6 bg-white shadow-lg rounded-lg">
          {/* 🔍 Search + Filters + Page Size + Export */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
            <GlobalFilter
              globalFilter={globalFilter}
              setGlobalFilter={setGlobalFilter}
            />
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#3D3788] focus:outline-none w-48 shadow-lg"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Returned">Returned</option>
              </select>
              {/* Date Range Filter */}
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                placeholder="From Date"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#3D3788] focus:outline-none w-40 shadow-lg"
              />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                placeholder="To Date"
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#3D3788] focus:outline-none w-40 shadow-lg"
              />
              {/* Page Size Selector */}
              {/* <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="border border-gray-300 px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-[#3D3788] shadow-lg"
          >
            {[5, 10, 15].map((size) => (
              <option key={size} value={size}>
                Show {size}
              </option>
            ))}
          </select> */}
              {/* Export Button */}
              <button
                onClick={exportToExcel}
                className="px-4 py-2 bg-gradient-to-r from-[#632d90] to-[#283984] text-white rounded-lg hover:from-[#283984] hover:to-[#632d90] transition duration-200 cursor-pointer shadow-md"
              >
                Export
              </button>
            </div>
          </div>

          {/* 📌 Table */}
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
                        {...column.getHeaderProps({
                          className: `px-4 py-3 text-left font-semibold border-b ${
                            column.className || ""
                          }`,
                        })}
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
                      No orders available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* 📌 Pagination */}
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

          {/* 📌 Enhanced Modal for Viewing Order Details */}
          <Modal
            isOpen={isModalOpen}
            onRequestClose={closeModal}
            closeTimeoutMS={300}
            className="w-full max-w-4xl mx-auto bg-white rounded-xl shadow-2xl px-5 py-3 transform transition-all duration-300"
            overlayClassName="fixed inset-0 bg-black/70 flex items-center justify-center transition-opacity duration-300"
          >
            <div className="space-y-4">
              {/* Customer Details Section */}
              <div className="border-b border-gray-400 pb-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-purple-800 mb-3">
                    Customer Information
                  </h3>
                  <button
                    onClick={closeModal}
                    className="text-gray-500 hover:text-red-600 transition duration-200 cursor-pointer"
                  >
                    <IoMdClose className="h-6 w-6" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm font-medium text-blue-700">
                      Name:
                    </span>
                    <p className="text-black">{formData.customerName || "-"}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-blue-700">
                      Email:
                    </span>
                    <p className="text-black">
                      {formData.customerEmail || "-"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-blue-700">
                      Contact:
                    </span>
                    <p className="text-black">
                      {formData.customerContactNumber || "-"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-blue-700">
                      Address:
                    </span>
                    <p className="text-black">
                      {`${formData.customerAddress}, ${formData.customerCity}, ${formData.customerState}, ${formData.customerCountry} - ${formData.customerPincode}`.trim() ||
                        "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Product Details Section */}
              <div className="border-b border-gray-400 pb-4">
                <h3 className="text-lg font-bold text-purple-800 mb-3">
                  Product Information
                </h3>
                <div className="flex items-start space-x-3">
                  {formData.productImage ? (
                    <img
                      src={`${import.meta.env.VITE_IMG_URL}/${
                        formData.productImage
                      }`}
                      alt={formData.productName || "Product"}
                      className="h-28 w-28 rounded-lg object-cover shadow-md"
                    />
                  ) : (
                    <img
                      src={userLogo}
                      alt="Placeholder"
                      className="h-24 w-24 rounded-lg object-cover shadow-md"
                    />
                  )}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm font-medium text-blue-700">
                        Product Name:
                      </span>
                      <p className="text-black">
                        {formData.productName || "-"}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-blue-700">
                        Quantity:
                      </span>
                      <p className="text-black">{formData.quantity || "-"}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-blue-700">
                        Color:
                      </span>
                      <p className="text-black">{formData.color || "-"}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-blue-700">
                        Size:
                      </span>
                      <p className="text-black">{formData.size || "-"}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Details Section */}
              <div className="pb-4">
                <h3 className="text-lg font-bold text-purple-800 mb-3">
                  Order Information{" "}
                  <span className="text-xs text-black font-medium">
                    (Order ID - {formData.orderId})
                  </span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm font-medium text-blue-700">
                      Coupon Code Applied:
                    </span>
                    <p className="text-black">
                      {formData.couponId.code || "No coupon applied"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-blue-700">
                      Final Price:
                    </span>
                    <p className="text-black">
                      {formData.finalPrice ? `₹${formData.finalPrice}` : "-"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-blue-700">
                      Order Status:
                    </span>
                    <p className="text-black">
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          formData.status === "Delivered"
                            ? "bg-green-100 text-green-800"
                            : formData.status === "Cancelled" ||
                              formData.status === "Returned"
                            ? "bg-red-100 text-red-800"
                            : formData.status === "Shipped"
                            ? "bg-blue-100 text-blue-800"
                            : formData.status === "Confirmed"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-black"
                        }`}
                      >
                        {formData.status || "-"}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-blue-700">
                      Delivery Address:
                    </span>
                    <p className="text-black">
                      {formData.deliveryAddress || "-"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-blue-700">
                      Tracking ID:
                    </span>
                    <p className="text-black">{formData.trackingId || "-"}</p>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-blue-700">
                      Ordered At:
                    </span>
                    <p className="text-black">
                      {formData.createdAt
                        ? moment(formData.createdAt).format(
                            "DD MMMM YYYY | hh:mm A"
                          )
                        : "-"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Modal>

          {/* 📌 Enhanced Tracking Modal */}
          <Modal
            isOpen={isTrackingModalOpen}
            onRequestClose={closeTrackingModal}
            closeTimeoutMS={300}
            className="w-full max-w-md mx-auto bg-white rounded-xl shadow-2xl p-6 transform transition-all duration-300"
            overlayClassName="fixed inset-0 bg-black/70 flex items-center justify-center transition-opacity duration-300"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-[#632d90] tracking-tight">
                Update Order Tracking Details
              </h2>
              <button
                onClick={closeTrackingModal}
                className="text-gray-500 hover:text-red-600 transition duration-200 cursor-pointer"
              >
                <IoMdClose className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleTrackingIDUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Tracking ID
                </label>
                <input
                  type="text"
                  value={formData.trackingId}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      trackingId: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#3D3788] focus:outline-none text-gray-800"
                  placeholder="Enter tracking ID"
                  disabled={isUpdating[formData.orderId]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Tracking Company
                </label>
                <input
                  type="text"
                  value={formData.trackingCompany}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      trackingCompany: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#3D3788] focus:outline-none text-gray-800"
                  placeholder="Enter tracking ID"
                  disabled={isUpdating[formData.orderId]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Tracking Link
                </label>
                <input
                  type="text"
                  value={formData.trackingLink}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      trackingLink: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#3D3788] focus:outline-none text-gray-800"
                  placeholder="Enter tracking ID"
                  disabled={isUpdating[formData.orderId]}
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={closeTrackingModal}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition duration-200 cursor-pointer"
                  disabled={isUpdating[formData.orderId]}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-[#632d90] to-[#283984] text-white rounded-lg hover:from-[#283984] hover:to-[#632d90] transition duration-200 cursor-pointer shadow-md"
                  disabled={isUpdating[formData.orderId]}
                >
                  {isUpdating[formData.orderId] ? "Updating..." : "Update"}
                </button>
              </div>
            </form>
          </Modal>
        </div>
      )}
    </>
  );
};

export default Orders;
