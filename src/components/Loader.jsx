import { FaSpinner } from "react-icons/fa";

const Loader = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center p-8">
        <div className="inline-block">
          <FaSpinner className="text-6xl text-indigo-400 animate-spin" />
        </div>
        <h3 className="mt-6 text-2xl font-semibold text-gray-800">
          Loading...
        </h3>
        <p className="mt-2 text-gray-500">
          Please wait while we load your data.
        </p>
      </div>
    </div>
  );
};

export default Loader;
