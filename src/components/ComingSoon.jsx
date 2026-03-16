import { FaRocket } from "react-icons/fa";

const ComingSoon = () => {
  return (
    <div className="text-center p-8 rounded-3xl max-w-md mx-auto bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-10 border border-white/20">
        <FaRocket className="text-9xl text-indigo-400 mx-auto mb-8 animate-pulse" />
        <h2 className="text-5xl font-extrabold text-white mb-4 tracking-tight">
          Coming Soon
        </h2>
        <p className="text-xl text-gray-300 font-light leading-relaxed">
          We're crafting something extraordinary. Stay tuned for the launch!
        </p>
        <div className="mt-10 flex justify-center space-x-4">
          <div className="w-4 h-4 bg-indigo-400 rounded-full animate-ping"></div>
          <div
            className="w-4 h-4 bg-purple-400 rounded-full animate-ping"
            style={{ animationDelay: "0.3s" }}
          ></div>
          <div
            className="w-4 h-4 bg-blue-400 rounded-full animate-ping"
            style={{ animationDelay: "0.6s" }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default ComingSoon;
