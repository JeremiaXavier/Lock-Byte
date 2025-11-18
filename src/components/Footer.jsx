// src/components/Footer.jsx
export default function Footer() {
    return (
      <footer className="bg-transparent  py-6 px-4 md:px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          {/* Footer Logo */}
          <div className="flex items-center space-x-2">
          <a href="https://jeremiaxavier.web.app" target="_blank" rel="noopener noreferrer">
            <img
              src="/logo.png"
              alt="A JeremiaXavier Product"
              className="h-3 "
            />
          </a>
           
          </div>
  
          {/* Copy */}
          <p className="text-gray-500 text-sm text-center md:text-right">
            © {new Date().getFullYear()} Lockbyte · Secured like a vault. Built for you.
          </p>
        </div>
      </footer>
    );
  }
  