import React from 'react';

const CustomLogoLoader = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      {/*
        We embed the style tag directly here.
        Alternatively, you could put this CSS into a separate .css file
        and import it into this component, if your build system allows.
      */}
      <style>
        {`
          @keyframes logoPulse {
            0% {
              transform: scale(1);
              opacity: 1;
            }
            50% {
              transform: scale(1.05); /* Slightly larger */
              opacity: 0.7; /* Slightly transparent */
            }
            100% {
              transform: scale(1);
              opacity: 1;
            }
          }

          .animate-logo-pulse {
            animation: logoPulse 1.5s ease-in-out infinite; /* 1.5s duration, smooth, endless */
          }
        `}
      </style>

      <div className="animate-logo-pulse">
        {/*
          IMPORTANT: Replace 'path/to/your-logo.png' with the actual path to your logo image.
          Example: If your logo is in `public/images/my-logo.svg`, use `/images/my-logo.svg`
          Example: If your logo is in `src/assets/logo.png` and you're using a bundler like Webpack/Vite,
                   you might need to `import logo from '../assets/logo.png';`
                   and then use `src={logo}` in the img tag.
        */}
        <img
          src="/android-chrome-512x512.png"
          alt="Loading..."
          className="h-24 w-24 object-contain" // Tailwind classes for sizing your logo
        />
      </div>
    </div>
  );
};

export default CustomLogoLoader;