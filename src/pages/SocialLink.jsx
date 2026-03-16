import axios from "axios";
import { useState, useMemo, useEffect } from "react";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import Modal from "react-modal";
import { IoMdClose } from "react-icons/io";
import { toast } from "react-toastify";
import Loader from "../components/Loader";

Modal.setAppElement("#root");

const SocialLink = () => {
  document.title = "Social Links | Nepal Haat";
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    key: "",
    value: "",
  });

  const getAllSMLinks = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/social/media`
      );
      if (response.data.success) {
        setData(response.data.data);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllSMLinks();
  }, []);

  const openModal = (rowData) => {
    setFormData({
      id: rowData._id || "",
      key: rowData.key || "",
      value: rowData.value || "",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleLinkUpdate = async (e) => {
    e.preventDefault();
    const { id, value } = formData;
    if (!id) {
      toast.error("Order ID is missing");
      return;
    }
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/social/media/${id}`,
        { value }
      );
      if (response.data.success) {
        toast.success("Link updated successfully");
        closeModal();
        getAllSMLinks();
      }
    } catch (error) {
      console.error("Error updating link:", error);
      toast.error(error.response?.data?.message || "Failed to update link");
    }
  };

  // 📌 Table Columns
  const baseColumns = useMemo(
    () => [
      {
        Header: "#",
        accessor: "index",
        Cell: (cellProps) => <span>{cellProps.row.index + 1}</span>,
      },
      {
        Header: "Social Media",
        accessor: "key",
        Cell: ({ value }) => value || "-",
      },
      {
        Header: "Value",
        accessor: "value",
        Cell: ({ value }) => value || "-",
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
            title={`Update link for ${row.original.key || ""}`}
            className="cursor-pointer"
            onClick={() => openModal(row.original)}
          >
            <span className="material-icons text-green-600 hover:text-white hover:bg-green-600 p-1 rounded transition duration-200">
              edit
            </span>
          </button>
        </div>
      ),
    }),
    []
  );

  const columns = useMemo(() => [...baseColumns, actionColumn], [baseColumns]);

  // 📌 React Table Hooks (use filteredData instead of data)
  const { getTableProps, getTableBodyProps, headerGroups, prepareRow, page } =
    useTable(
      {
        columns,
        data,
        initialState: { pageSize: 5 },
      },
      useGlobalFilter,
      usePagination
    );

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="p-6 bg-white shadow-lg rounded-lg">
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
                      No orders available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* 📌 Enhanced  Modal */}
          <Modal
            isOpen={isModalOpen}
            onRequestClose={closeModal}
            closeTimeoutMS={300}
            className="w-full max-w-lg mx-auto bg-white rounded-xl shadow-2xl p-6 transform transition-all duration-300"
            overlayClassName="fixed inset-0 bg-black/70 flex items-center justify-center transition-opacity duration-300"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-[#632d90] tracking-tight">
                Update {formData.key}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-red-600 transition duration-200 cursor-pointer"
              >
                <IoMdClose className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleLinkUpdate} className="space-y-4">
              <div>
                <input
                  type="text"
                  value={formData.value}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, value: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#3D3788] focus:outline-none text-gray-800"
                  placeholder="Enter link"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition duration-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-[#632d90] to-[#283984] text-white rounded-lg hover:from-[#283984] hover:to-[#632d90] transition duration-200 cursor-pointer shadow-md"
                >
                  Update
                </button>
              </div>
            </form>
          </Modal>
        </div>
      )}
    </>
  );
};

export default SocialLink;
