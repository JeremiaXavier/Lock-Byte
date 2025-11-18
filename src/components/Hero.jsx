export default function Hero() {
    return (
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-indigo-100 py-20 md:py-32 px-4 md:px-8">
        {/* Background blur shapes */}
        <div className="absolute -top-16 -left-10 w-80 h-80 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute top-20 right-0 w-72 h-72 bg-pink-100 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-pulse"></div>
  
        <div className="relative z-10 max-w-7xl mx-auto flex flex-col-reverse md:flex-row items-center justify-between gap-10">
          {/* Text Content */}
          <div className="text-center md:text-left max-w-xl">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">
              Secure Your <span className="text-indigo-600">Passwords</span> & <span className="text-pink-500">Links</span> in One Place
            </h1>
            <p className="mt-6 text-lg text-gray-600">
              Lockbyte is your private digital vault — accessible anywhere, encrypted always.
            </p>
            <a
              href="/login"
              className="mt-8 inline-block bg-indigo-600 text-white px-6 py-3 rounded-xl shadow-lg hover:bg-indigo-700 transition"
            >
              Get Started
            </a>
          </div>
  
          
          <img
            src="/hero.png"
            alt="Secure Vault Illustration"
            className="w-full max-w-md"
          />
        </div>
      </section>
    );
  }
  