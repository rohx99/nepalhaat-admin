import React from "react";

const Footer = () => {
  return (
    <footer className="bg-gray-200 text-gray-800 py-3 text-sm">
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-between px-4">
        <div>
          &copy; {new Date().getFullYear()} NepalHaat. All rights
          reserved.
        </div>
        <div>Developed by Rohit Kumar Yadav</div>
      </div>
    </footer>
  );
};

export default Footer;
