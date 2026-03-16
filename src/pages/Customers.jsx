import axios from "axios";
import moment from "moment";
import { useState, useMemo, useEffect } from "react";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import Modal from "react-modal";
import { IoMdClose } from "react-icons/io";
import { toast } from "react-toastify";
import userLogo from "../assets/user.png";
import Loader from "../components/Loader";

Modal.setAppElement("#root");

// 🔍 Search Filter Component
const GlobalFilter = ({ globalFilter, setGlobalFilter }) => (
  <input
    value={globalFilter || ""}
    onChange={(e) => setGlobalFilter(e.target.value)}
    placeholder="🔍 Search customers..."
    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#3D3788] focus:outline-none w-64 shadow-lg"
  />
);

const Customer = () => {
  document.title = "Customers | Nepal Haat";
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    profilePicture: "",
    contactNumber: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    createdAt: "",
  });

  // 📌 Fetch all customers
  const getAllCustomers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/customers`
      );
      if (response.data.success) {
        setData(response.data.customers);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllCustomers();
  }, []);

  // 📌 Open Modal with row data
  const openViewModal = (rowData) => {
    setFormData({
      firstName: rowData.firstName,
      lastName: rowData.lastName,
      email: rowData.email,
      profilePicture: rowData.profilePicture,
      contactNumber: rowData.contactNumber,
      address: rowData.address,
      city: rowData.city,
      state: rowData.state,
      country: rowData.country,
      pincode: rowData.pincode,
      createdAt: rowData.createdAt,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  // 📌 Table Columns
  const baseColumns = useMemo(
    () => [
      {
        Header: "#",
        accessor: "_id",
        Cell: (cellProps) => <span>{cellProps.row.index + 1}</span>,
      },
      {
        Header: "Customer Name",
        accessor: "firstName",
        Cell: ({ row }) => (
          <div className="flex items-center space-x-3">
            <img
              src={
                row.original.profilePicture
                  ? `${import.meta.env.VITE_IMG_URL}/${
                      row.original.profilePicture
                    }`
                  : userLogo
              }
              alt={`${row.original.firstName} ${row.original.lastName}`}
              className="h-10 w-10 rounded-full object-cover"
            />
            <span>{`${row.original.firstName} ${row.original.lastName}`}</span>
          </div>
        ),
      },
      { Header: "Customer Email", accessor: "email" },
      { Header: "Contact Number", accessor: "contactNumber" },
      {
        Header: "Signed Up At",
        accessor: "createdAt",
        Cell: ({ value }) =>
          value ? moment(value).format("DD MMMM YYYY | hh:mm A") : "-",
      },
    ],
    []
  );

  // 📌 Action Column
  const actionColumn = useMemo(
    () => ({
      Header: "Action",
      accessor: "action",
      Cell: ({ row }) => (
        <div className="flex space-x-2">
          <button
            title={`View ${row.original.firstName} ${row.original.lastName} details`}
            className="cursor-pointer"
            onClick={() => openViewModal(row.original)}
          >
            <span className="material-icons text-green-600 hover:text-white hover:bg-green-600 p-1 rounded transition duration-200">
              visibility
            </span>
          </button>
        </div>
      ),
    }),
    []
  );

  const columns = useMemo(() => [...baseColumns, actionColumn], [baseColumns]);

  // 📌 React Table Hooks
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
          {/* 🔍 Search + Page Size */}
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

          {/* 📌 Modal for Viewing Customer */}
          <Modal
            isOpen={isModalOpen}
            onRequestClose={closeModal}
            closeTimeoutMS={300}
            className="w-[100%] md:w-3/5 lg:w-1/2 mx-auto bg-white rounded-2xl shadow-2xl p-6 transform transition-all duration-300"
            overlayClassName="fixed inset-0 bg-black/60 flex items-center justify-center transition-opacity duration-300"
          >
            {/* Header */}
            <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-4">
              <h2 className="text-xl font-bold text-[#632d90]">
                Customer Details
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-red-500 transition text-2xl cursor-pointer"
              >
                <IoMdClose />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-4 text-gray-700">
              <div className="flex items-center gap-2">
                <span className="font-medium w-28">👤 Name:</span>
                <span>
                  {formData.firstName} {formData.lastName}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-medium w-28">📧 Email:</span>
                <span>{formData.email}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-medium w-28">📞 Contact:</span>
                <span>{formData.contactNumber}</span>
              </div>

              <div className="flex items-start gap-2">
                <span className="font-medium w-28">🏠 Address:</span>
                <span>
                  {`${formData.address}, ${formData.city}, ${formData.state}, ${formData.country} - ${formData.pincode}`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-medium w-28">🕒 Signed Up:</span>
                <span>
                  {formData.createdAt
                    ? moment(formData.createdAt).format("DD MMM YYYY | hh:mm A")
                    : "-"}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end mt-6 gap-3 border-t pt-2 border-gray-300">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </Modal>
        </div>
      )}
    </>
  );
};

export default Customer;
