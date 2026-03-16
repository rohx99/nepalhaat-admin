import axios from "axios";
import { useState, useMemo, useEffect } from "react";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import Modal from "react-modal";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { FaUserPlus } from "react-icons/fa";
import userLogo from "../../assets/user.png";
import Loader from "../../components/Loader";

Modal.setAppElement("#root");

// 🔍 Search Filter Component
const GlobalFilter = ({ globalFilter, setGlobalFilter }) => (
  <input
    value={globalFilter || ""}
    onChange={(e) => setGlobalFilter(e.target.value)}
    placeholder="🔍 Search products..."
    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#3D3788] focus:outline-none w-64 shadow-lg"
  />
);

const Products = () => {
  document.title = "Products | Nepal Haat";
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({});

  const getAllProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/products`
      );
      if (response.data.success) {
        setData(response.data.products);
        const statusMap = {};
        response.data.products.forEach((product) => {
          statusMap[product._id] = product.status ? "true" : "false"; // Ensure string values for select
        });
        setStatus(statusMap);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllProducts();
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
          `${import.meta.env.VITE_API_URL}/products/${id}`
        );
        if (response.data.success) {
          Swal.fire({
            text: "Product deleted successfully",
            icon: "success",
          });
          getAllProducts();
        }
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      Swal.fire({
        text: error.response?.data?.error || "Failed to delete product",
        icon: "error",
      });
    }
  };

  const handleStatusUpdate = async (value, id) => {
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_URL}/products/${id}`,
        { status: value === "true" } // Convert string to boolean for API
      );

      if (response.data.success) {
        toast.success("Status updated successfully");
        // Update status state only on successful API response
        setStatus((prev) => ({
          ...prev,
          [id]: value,
        }));
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to update status");
      // Revert to previous state or refetch on error
      getAllProducts();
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
        Header: "Product",
        accessor: "productName",
        Cell: ({ row }) => (
          <div className="flex items-center space-x-3">
            <img
              src={
                row.original.productImageOne
                  ? `${import.meta.env.VITE_IMG_URL}/${
                      row.original.productImageOne
                    }`
                  : userLogo
              }
              alt={row.original.productName}
              className="h-10 w-10 rounded-sm object-cover"
            />
            <span>{row.original.productName}</span>
          </div>
        ),
      },
      {
        Header: "Price",
        accessor: "price",
        className: "text-center",
        Cell: ({ value }) => (value ? `₹${value}` : "-"),
      },
      {
        Header: "Discount",
        accessor: "discount",
        className: "text-center",
        Cell: ({ value }) => (value ? `${value}%` : "-"),
      },
      {
        Header: "Qty",
        accessor: "quantity",
        className: "text-center",
        Cell: ({ value }) => (value ? `${value}` : "-"),
      },
      {
        Header: "Stock Availability",
        accessor: "status",
        Cell: ({ row }) => {
          const productId = row.original._id;
          const selectedStatus = status[productId] ?? "false"; // Fallback to "false" if undefined
          return (
            <select
              value={selectedStatus}
              className="border border-gray-300 rounded p-2 bg-gray-50"
              onChange={(e) => {
                const newValue = e.target.value;
                handleStatusUpdate(newValue, productId);
              }}
            >
              <option value="true">In Stock</option>
              <option value="false">Out of Stock</option>
            </select>
          );
        },
      },
    ],
    [status] // Add status as a dependency to ensure column updates
  );

  // 📌 Action Column
  const actionColumn = useMemo(
    () => ({
      Header: "Action",
      accessor: "action",
      Cell: ({ row }) => (
        <div className="flex space-x-2">
          <Link
            to={`/edit-product/${row.original._id}`}
            title={`Update ${row.original.productName} details`}
            className="cursor-pointer"
          >
            <span className="material-icons text-green-600 hover:text-white hover:bg-green-600 p-1 rounded transition duration-200">
              edit
            </span>
          </Link>
          <button
            title={`Delete ${row.original.productName}`}
            className="cursor-pointer"
            onClick={() =>
              handleDelete(row.original._id, row.original.productName)
            }
          >
            <span className="material-icons text-red-600 hover:text-white hover:bg-red-600 p-1 rounded transition duration-200">
              delete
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
                {[10, 15, 20].map((size) => (
                  <option key={size} value={size}>
                    Show {size}
                  </option>
                ))}
              </select>
              <div>
                <Link
                  to="/add-product"
                  className="px-4 py-2 text-md font-semibold bg-gradient-to-br from-[#632d90] to-[#283984] text-white rounded-lg transition duration-200 cursor-pointer hover:from-[#283984] hover:to-[#632d90] shadow-lg flex items-center space-x-2"
                >
                  <span className="flex items-center">
                    <FaUserPlus className="me-2" /> Add Product
                  </span>
                </Link>
              </div>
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
                        className="px-4 py-3 text-center font-semibold border-b"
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
                      className="odd:bg-white even:bg-gray-50 hover:bg-blue-50 transition text-center"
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
                      No product available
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
        </div>
      )}
    </>
  );
};

export default Products;
