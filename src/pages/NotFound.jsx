import { useState, useEffect } from "react";
import { IoHome } from "react-icons/io5";
import { FaRegStar } from "react-icons/fa";

const NotFound = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [glitchActive, setGlitchActive] = useState(false);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const glitchInterval = setInterval(() => {
      setGlitchActive(true);
      setTimeout(() => setGlitchActive(false), 200);
    }, 3000);

    // Generate floating particles
    const newParticles = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2,
    }));
    setParticles(newParticles);

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      clearInterval(glitchInterval);
    };
  }, []);

  const handleGoHome = () => {
    window.history.back();
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Dynamic gradient orbs */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div
          className="absolute top-3/4 right-1/4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>
        <div
          className="absolute bottom-1/3 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-25 animate-pulse"
          style={{ animationDelay: "3s" }}
        ></div>
      </div>

      {/* Floating particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute pointer-events-none"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animation: `bounce ${particle.duration}s ease-in-out infinite`,
            animationDelay: `${particle.delay}s`,
          }}
        >
          <div
            className="bg-white rounded-full opacity-20"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
            }}
          />
        </div>
      ))}

      {/* Mouse follower */}
      <div
        className="fixed pointer-events-none z-50 w-6 h-6 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mix-blend-difference transition-transform duration-150"
        style={{
          left: mousePosition.x - 12,
          top: mousePosition.y - 12,
          transform: `scale(${mousePosition.x > 0 ? 1 : 0})`,
        }}
      />

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="text-center max-w-4xl mx-auto">
          {/* Large 404 with glitch effect */}
          <div className="relative mb-8">
            <h1
              className={`text-8xl md:text-9xl font-black bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent select-none ${
                glitchActive ? "animate-pulse" : ""
              }`}
              style={{
                textShadow: glitchActive
                  ? "2px 2px 0px #ff00ff, -2px -2px 0px #00ffff"
                  : "none",
                filter: glitchActive ? "blur(1px)" : "none",
              }}
            >
              404
            </h1>

            {/* Animated underline */}
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full">
              <div className="w-full h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full animate-pulse"></div>
            </div>
          </div>

          {/* Main message */}
          <div className="mb-12 space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Oops! You've ventured into the
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                {" "}
                unknown
              </span>
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
              The page you're looking for has drifted into cyberspace. But don't
              worry, even the best explorers sometimes take wrong turns.
            </p>
          </div>

          {/* Interactive elements */}
          <div className="mb-12">
            <div className="flex flex-wrap justify-center gap-6 mb-8">
              {/* Go Home Button */}
              <button
                onClick={handleGoHome}
                className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-2xl shadow-lg hover:shadow-purple-500/25 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1"
              >
                <span className="flex items-center">
                  <IoHome className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
                  Take Me Home
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
              </button>
            </div>
          </div>

          {/* Fun fact */}
          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-sm border border-white/10 rounded-2xl p-6 max-w-2xl mx-auto">
            <div className="flex items-center justify-center mb-4">
              <FaRegStar
                className="w-6 h-6 text-yellow-400 animate-spin"
                style={{ animationDuration: "3s" }}
              />
            </div>
            <p className="text-gray-300 text-sm">
              <span className="font-semibold text-white">Fun Fact:</span> The
              first 404 error was discovered at CERN in 1992. You're now part of
              internet history! 🚀
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
