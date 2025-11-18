import React from "react";
import { Link } from "react-router-dom";

// Feature data remains the same
const features = [
  {
    icon: "https://img.icons8.com/fluency/96/lock--v1.png",
    title: "End-to-End Encryption",
    desc: "Everything is encrypted on your device before being saved — only you can unlock it.",
  },
  {
    icon: "https://img.icons8.com/fluency/96/chain.png",
    title: "Link Organizer",
    desc: "Save and access your favorite links and tools from anywhere with one tap.",
  },
  {
    icon: "https://img.icons8.com/fluency/96/cloud-sync.png",
    title: "PWA + Cloud Sync",
    desc: "Install Lockbyte on any device and sync your vault across sessions — securely.",
  },
];

export default function LockbyteLandingPage() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 antialiased overflow-hidden">
      {/* Header - Sleek & Transparent */}
      <header className="w-full px-4 py-4 md:py-3 bg-white/90 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center p-1 rounded-lg">
            <img src="/lockbyte.png" alt="Lockbyte Logo" className="h-8 md:h-10 w-auto" />
          </Link>

          {/* Login Button - Stronger, more inviting */}
          <Link
            to="/login"
            className="text-base md:text-lg font-medium bg-indigo-600 text-white px-7 py-3 rounded-full shadow-lg hover:bg-indigo-700 transition-colors duration-300 transform hover:scale-105 active:scale-95"
          >
            Login
          </Link>
        </div>
      </header>

      {/* Hero Section - Futuristic & Dynamic */}
      <section className="relative bg-gradient-to-br from-indigo-700 to-purple-800 text-white py-24 md:py-36 px-4 md:px-8 min-h-[calc(100vh-80px)] flex items-center overflow-hidden">
        {/* Abstract Hexagon/Grid Background (more structured than blobs) */}
        <div className="absolute inset-0 z-0 opacity-10">
          {/* Example of a subtle SVG pattern for background, or a more complex CSS pattern */}
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 1440 810">
            <defs>
              <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
                <path d="M 80 0 L 0 0 L 0 80" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" stroke="none" />
            {/* Additional abstract shapes can be added here */}
          </svg>
        </div>
        
        {/* Animated Spheres/Particles (CSS only for demonstration, more complex with JS) */}
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-indigo-400 rounded-full mix-blend-screen opacity-30 animate-spin-slow"></div>
        <div className="absolute bottom-1/3 right-1/4 w-40 h-40 bg-pink-400 rounded-full mix-blend-screen opacity-30 animate-spin-fast animation-delay-2000"></div>

        <div className="relative z-10 max-w-7xl mx-auto flex flex-col-reverse md:flex-row items-center justify-between gap-16 lg:gap-24 text-center md:text-left">
          {/* Text Content */}
          <div className="md:w-1/2 p-4">
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tighter">
              Your Digital Life, <br />
              <span className="text-pink-300">Simplified.</span> <span className="text-indigo-300">Secured.</span>
            </h1>
            <p className="mt-8 text-xl md:text-2xl opacity-90 leading-relaxed max-w-lg md:max-w-none mx-auto">
              Lockbyte is the smart way to manage all your passwords and links with **unbreakable encryption** and **seamless access** across devices.
            </p>
            <Link
              to="/login"
              className="mt-12 inline-flex items-center px-9 py-5 border-2 border-white text-xl font-semibold rounded-full shadow-lg bg-transparent bg-opacity-20 hover:bg-opacity-30 transition-all duration-300 transform hover:scale-105 active:scale-95 group"
            >
              Start Protecting Now
              <svg className="ml-3 -mr-1 h-7 w-7 transform transition-transform duration-300 group-hover:translate-x-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
  
          {/* Hero Image - Abstract Security Visual */}
          <div className="md:w-1/2 flex justify-center items-center p-4">
            <img
              src="/hero.png" // Placeholder for an abstract security/vault visual
              alt="Lockbyte Abstract Security Visual"
              className="w-full max-w-md md:max-w-xl animate-fade-in-up" // New image/visual style
            />
            {/* If using the dashboard mockup, it could be a smaller element here or just text */}
          </div>
        </div>
      </section>

      {/* "How It Works" Section - Step-by-step guidance */}
      <section id="how-it-works" className="py-24 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-16 leading-tight">
            How Lockbyte Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Step 1 */}
            <div className="flex flex-col items-center p-8 bg-gray-50 rounded-2xl shadow-md border border-gray-100 transform hover:scale-105 transition-transform duration-300">
              <div className="w-16 h-16 mb-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-3xl font-bold border-2 border-indigo-300">1</div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-3">Create Your Vault</h3>
              <p className="text-gray-600 leading-relaxed">Sign up and create your secure, personal vault in seconds. It's truly yours.</p>
            </div>
            {/* Step 2 */}
            <div className="flex flex-col items-center p-8 bg-gray-50 rounded-2xl shadow-md border border-gray-100 transform hover:scale-105 transition-transform duration-300">
              <div className="w-16 h-16 mb-6 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 text-3xl font-bold border-2 border-pink-300">2</div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-3">Add Passwords & Links</h3>
              <p className="text-gray-600 leading-relaxed">Securely store all your login credentials and favorite links.</p>
            </div>
            {/* Step 3 */}
            <div className="flex flex-col items-center p-8 bg-gray-50 rounded-2xl shadow-md border border-gray-100 transform hover:scale-105 transition-transform duration-300">
              <div className="w-16 h-16 mb-6 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 text-3xl font-bold border-2 border-purple-300">3</div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-3">Access Anywhere</h3>
              <p className="text-gray-600 leading-relaxed">Your vault syncs across all your devices, ready when you are, with just one master key.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Elevated Cards, Clear Icons */}
      <section className="py-24 px-4 md:px-8 bg-gray-100"> {/* Slightly darker background for features */}
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-extrabold text-center text-gray-900 mb-16 leading-tight">
            Core <span className="text-indigo-700">Features</span>
          </h2>
  
          <div className="grid gap-12 md:grid-cols-3 lg:gap-16">
            {features.map((f, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-8 text-center shadow-xl border border-gray-100 transform hover:-translate-y-3 hover:shadow-2xl transition-all duration-300 ease-in-out"
              >
                <img
                  src={f.icon}
                  alt={f.title}
                  className="w-24 h-24 mx-auto mb-6 opacity-90 drop-shadow-sm"
                />
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{f.title}</h3>
                <p className="text-gray-600 text-base leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials/Social Proof Section */}
      

      {/* Final Call to Action Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 md:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-6 leading-tight">
            Ready to Secure Your Digital Life?
          </h2>
          <p className="text-xl opacity-90 mb-10 max-w-2xl mx-auto">
            Join thousands who trust Lockbyte to keep their passwords and links safe and accessible, anywhere, anytime.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center px-10 py-4 border-2 border-white text-xl font-semibold rounded-full shadow-lg bg-transparent bg-opacity-20 hover:bg-opacity-30 transition-all duration-300 transform hover:scale-105 active:scale-95 group"
          >
            Get Started Now
            <svg className="ml-3 -mr-1 h-7 w-7 transform transition-transform duration-300 group-hover:translate-x-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Footer - White Background */}
      <footer className="bg-white py-8 px-4 md:px-8 border-t border-gray-100"> {/* White background and top border */}
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between space-y-6 md:space-y-0">
          {/* Footer Logo/Branding */}
          <div className="flex items-center space-x-2">
            <a href="https://jeremiaxavier.web.app" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <img
                src="/logo.png"
                alt="A JeremiaXavier Product"
                className="h-4 w-auto" // Increased size slightly
              />
            </a>
          </div>
  
          {/* Copy */}
          <p className="text-gray-600 text-sm text-center md:text-right"> {/* Darker text for white background */}
            &copy; {new Date().getFullYear()} Lockbyte · Secured like a vault. Built for you.
          </p>
        </div>
      </footer>

      {/* --- Inline CSS for animations --- */}
      <style>{`
        /* Hero Section Animations */
        @keyframes slideInBL {
          0% { transform: translateX(-100%) translateY(100%) scale(0.5); opacity: 0; }
          100% { transform: translateX(0) translateY(0) scale(1); opacity: 0.4; }
        }
        .animate-slide-in-bl {
          animation: slideInBL 1.5s ease-out forwards;
        }

        @keyframes slideInTR {
          0% { transform: translateX(100%) translateY(-100%) scale(0.5); opacity: 0; }
          100% { transform: translateX(0) translateY(0) scale(1); opacity: 0.4; }
        }
        .animate-slide-in-tr {
          animation: slideInTR 1.5s ease-out forwards;
        }
        
        /* New Animations for Spheres/Particles */
        @keyframes spinSlow {
            0% { transform: rotate(0deg) scale(1); }
            50% { transform: rotate(180deg) scale(1.1); }
            100% { transform: rotate(360deg) scale(1); }
        }
        .animate-spin-slow {
            animation: spinSlow 20s linear infinite;
        }

        @keyframes spinFast {
            0% { transform: rotate(0deg) scale(1); }
            50% { transform: rotate(-180deg) scale(1.1); }
            100% { transform: rotate(-360deg) scale(1); }
        }
        .animate-spin-fast {
            animation: spinFast 15s linear infinite;
        }

        @keyframes fadeInScale {
            0% { opacity: 0; transform: scale(0.9); }
            100% { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-up {
            animation: fadeInScale 1s ease-out forwards;
        }

        /* General animation delay utility */
        .animation-delay-2000 { animation-delay: 2s; }
      `}</style>
    </div>
  );
}