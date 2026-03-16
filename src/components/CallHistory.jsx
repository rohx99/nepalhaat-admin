import axios from "axios";
import { useEffect, useState } from "react";

import {
  FaPlayCircle,
  FaPause,
  FaPhoneAlt,
  FaClock,
  FaUser,
  FaRegCalendarAlt,
  FaSearch,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
} from "react-icons/fa";

import { IoClose } from "react-icons/io5";
import { FaCar } from "react-icons/fa6";
import { MdContactPhone } from "react-icons/md";
import Loader from "./Loader";

const CallHistory = () => {
  const [selectedCall, setSelectedCall] = useState(null);
  const [callHistory, setcallHistory] = useState([]);
  const [filteredCalls, setFilteredCalls] = useState([]);
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null);
  const [audioRefs, setAudioRefs] = useState({});
  const [loading, setLoading] = useState(true);

  // Pagination and filtering states
  const [currentPage, setCurrentPage] = useState(1);
  const [cardsPerPage, setCardsPerPage] = useState(6);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");

  const getCallHistory = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/call-history`
      );
      if (response.data.success) {
        setcallHistory(response.data.callHistory);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCallHistory();
  }, []);

  // Filter calls based on search term and selected customer
  useEffect(() => {
    let filtered = callHistory;

    if (searchTerm) {
      filtered = filtered.filter(
        (call) =>
          call?.customer?.customerName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          call?.customer?.customerNameGujarati.includes(searchTerm) ||
          call?.customer?.vehicle
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          call.callSid.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCustomer) {
      filtered = filtered.filter(
        (call) => call?.customer?.customerName === selectedCustomer
      );
    }

    setFilteredCalls(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  }, [callHistory, searchTerm, selectedCustomer]);

  // Get unique customer names for dropdown
  const uniqueCustomers = [
    ...new Set(callHistory.map((call) => call?.customer?.customerName)),
  ];

  // Calculate pagination
  const totalPages = Math.ceil(filteredCalls.length / cardsPerPage);
  const startIndex = (currentPage - 1) * cardsPerPage;
  const endIndex = startIndex + cardsPerPage;
  const currentCalls = filteredCalls.slice(startIndex, endIndex);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const calculateDuration = (conversation) => {
    if (!conversation || conversation.length < 2) return "N/A";

    const start = new Date(conversation[0].timestamp);
    const end = new Date(conversation[conversation.length - 1].timestamp);
    const duration = Math.round((end - start) / 1000); // in seconds

    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")} min`;
  };

  const handlePlayAudio = (audioUrl, stepId) => {
    if (currentlyPlaying === stepId) {
      // Pause current audio
      if (audioRefs[stepId]) {
        audioRefs[stepId].pause();
      }
      setCurrentlyPlaying(null);
    } else {
      // Stop any currently playing audio
      if (currentlyPlaying && audioRefs[currentlyPlaying]) {
        audioRefs[currentlyPlaying].pause();
      }

      // Play new audio
      if (!audioRefs[stepId]) {
        const audio = new Audio(audioUrl);
        audio.onended = () => setCurrentlyPlaying(null);
        audio.onerror = () => {
          console.error("Error loading audio:", audioUrl);
          setCurrentlyPlaying(null);
        };
        setAudioRefs((prev) => ({ ...prev, [stepId]: audio }));
        audio.play().catch((err) => console.error("Error playing audio:", err));
      } else {
        audioRefs[stepId]
          .play()
          .catch((err) => console.error("Error playing audio:", err));
      }

      setCurrentlyPlaying(stepId);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleCardsPerPageChange = (value) => {
    setCardsPerPage(value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCustomer("");
    setCurrentPage(1);
  };

  const ConversationModal = ({ call, onClose }) => {
    if (!call) return null;

    return (
      <div className="fixed inset-0 bg-black/60 bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-3xl max-h-[90vh] w-full overflow-hidden">
          {/* Modal Header */}
          <div className="bg-gradient-to-br from-[#632d90] to-[#283984] text-white p-4 flex justify-between items-start">
            <div className="space-y-2">
              <h2 className="text-xl font-bold">
                Conversation Timeline | {call?.customer?.customerName} (
                {call?.customer?.customerNameGujarati})
              </h2>
              <p className="text-gray-300 font-semibold text-sm">
                Call SID: {call.callSid}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-red-500 transition-colors cursor-pointer"
            >
              <IoClose size={26} />
            </button>
          </div>

          {/* Conversation Timeline */}
          <div className="p-4 overflow-y-auto max-h-96">
            <div className="space-y-4">
              {JSON.parse(call.conversation).map((step, index) => (
                <div
                  key={index}
                  className="border-l-4 border-blue-200 pl-4 pb-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-medium">
                      {step.step.replaceAll("_", " ").toUpperCase()}
                    </span>
                    <span className="text-gray-500 text-xs">
                      {formatDate(step.timestamp)}
                    </span>
                  </div>

                  {step.type && (
                    <div className="mb-2">
                      <span className="text-xs font-semibold text-purple-600">
                        SYSTEM:
                      </span>
                      {step.message && (
                        <div className="mb-2">
                          <p className="text-sm text-gray-600 italic bg-purple-50 p-2 rounded mt-1">
                            {step.message}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {step.user && (
                    <div className="mb-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-green-600">
                          USER:
                        </span>
                        {step.userAudioURL && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                handlePlayAudio(
                                  step.userAudioURL,
                                  `${call.id}-${index}`
                                )
                              }
                              className="flex items-center gap-1 text-xs bg-green-100 hover:bg-green-200 text-green-700 px-2 py-1 rounded transition-colors cursor-pointer"
                            >
                              {currentlyPlaying === `${call.id}-${index}` ? (
                                <FaPause size={12} />
                              ) : (
                                <FaPlayCircle size={12} />
                              )}
                              Play Audio
                            </button>
                            <a
                              href={step.userAudioURL}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-800 hover:underline flex items-center gap-1"
                              download
                              title="Download Audio"
                            >
                              <FaDownload size={14} />
                            </a>
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-gray-800 mt-1 bg-green-50 p-2 rounded">
                        {step.user}
                      </p>
                      {step.intent && (
                        <span className="inline-block text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded mt-1">
                          Intent: {step.intent}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="bg-white p-6 shadow-md rounded-lg">
          <div className="max-w-7xl mx-auto">
            {/* Header with Search and Filters */}
            <div className="">
              {/* Search and Filter Controls */}
              <div className="flex flex-col md:flex-row gap-4 mb-4">
                {/* Search Bar */}
                <div className="relative flex-1 ">
                  <FaSearch
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                  <input
                    type="text"
                    placeholder="Search by customer name, vehicle, or call SID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#675cdf] focus:border-transparent shadow-lg"
                  />
                </div>

                {/* Customer Dropdown */}
                <div className="relative">
                  <FaUser
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    size={16}
                  />
                  <select
                    value={selectedCustomer}
                    onChange={(e) => setSelectedCustomer(e.target.value)}
                    className="w-64 px-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#675cdf] focus:border-transparent shadow-lg"
                  >
                    <option value="">All Customers</option>
                    {uniqueCustomers.map((customer) => (
                      <option key={customer} value={customer}>
                        {customer}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Cards Per Page Selector */}
                <div>
                  <select
                    value={cardsPerPage}
                    onChange={(e) =>
                      handleCardsPerPageChange(Number(e.target.value))
                    }
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#675cdf] focus:border-transparent shadow-lg"
                  >
                    <option value={6}>Show 6</option>
                    <option value={9}>Show 9</option>
                    <option value={12}>Show 12</option>
                    <option value={15}>Show 15</option>
                  </select>
                </div>

                {/* Clear Filters Button */}
                {(searchTerm || selectedCustomer) && (
                  <button
                    onClick={clearFilters}
                    className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              {/* Results Info */}
              <div className="text-sm text-gray-600 font-semibold mb-4">
                Showing {startIndex + 1}-
                {Math.min(endIndex, filteredCalls.length)} of{" "}
                {filteredCalls.length} call logs
                {(searchTerm || selectedCustomer) && (
                  <span className="ml-2 text-[#675cdf]">
                    (filtered from {callHistory.length} total)
                  </span>
                )}
              </div>
            </div>

            {/* Call Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 mb-6">
              {currentCalls.map((call) => (
                <div
                  key={call.id}
                  className="bg-[#f9fafb] rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <FaUser className="text-[#675cdf]" size={20} />
                        <h3 className="text-lg font-semibold text-gray-800 truncate">
                          {call?.customer?.customerName}
                        </h3>
                      </div>
                      <span
                        className={`${
                          call.conversation == "[]"
                            ? "bg-red-100 text-red-800"
                            : "bg-green-100 text-green-800"
                        }  text-xs px-2 py-1 rounded-full`}
                      >
                        {call.conversation == "[]"
                          ? "Call Not Connected"
                          : "Completed"}
                      </span>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FaPhoneAlt size={16} />
                        <span className="truncate">
                          Call SID: {call.callSid.substring(0, 20)}...
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FaClock size={16} />
                        <span>
                          Duration:{" "}
                          {calculateDuration(JSON.parse(call.conversation))}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FaRegCalendarAlt size={16} />
                        <span>{formatDate(call.createdAt)}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <FaCar size={16} />
                        <span className="font-medium">Vehicle:</span>
                        <span className="truncate">
                          {call?.customer?.vehicle}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MdContactPhone size={16} />
                        <span className="font-medium">Contact Number:</span>
                        <span>{call?.customer?.contactNumber}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedCall(call)}
                      className={`w-full ${
                        call.conversation == "[]"
                          ? "bg-[#b3afe4]"
                          : "bg-[#675cdf] hover:bg-[#51338C] cursor-pointer"
                      }  text-white py-2 px-4 rounded-lg transition-colors duration-200 text-sm font-semibold `}
                      disabled={call.conversation == "[]" ? true : false}
                    >
                      View Conversation
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* No Results Message */}
            {filteredCalls.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <FaUser size={48} className="mx-auto" />
                </div>
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  No call logs found
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm || selectedCustomer
                    ? "Try adjusting your search or filter criteria"
                    : "No call history available"}
                </p>
                {(searchTerm || selectedCustomer) && (
                  <button
                    onClick={clearFilters}
                    className="px-4 py-2 bg-[#675cdf] hover:bg-[#51338C] text-white rounded-lg transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-600 font-semibold">
                  Page {currentPage} of {totalPages}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors cursor-pointer text-sm"
                  >
                    <FaChevronLeft size={12} />
                    Previous
                  </button>

                  {/* Page Numbers */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                            currentPage === pageNum
                              ? "bg-[#675cdf] text-white"
                              : "border border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors cursor-pointer text-sm"
                  >
                    Next
                    <FaChevronRight size={12} />
                  </button>
                </div>
              </div>
            )}

            {/* Modal */}
            {selectedCall && (
              <ConversationModal
                call={selectedCall}
                onClose={() => {
                  setSelectedCall(null);
                  if (currentlyPlaying && audioRefs[currentlyPlaying]) {
                    audioRefs[currentlyPlaying].pause();
                    setCurrentlyPlaying(null);
                  }
                }}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CallHistory;
