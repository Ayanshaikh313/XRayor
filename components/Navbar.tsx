"use client"
import React, { useState } from "react";
import { motion } from "framer-motion";
import { navVariants } from "@/utils/motion";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  
  const handleNavigation = (href: string) => {
    console.log("Navigating to:", href);
    setIsMenuOpen(false);
    
    // Simple navigation
    setTimeout(() => {
      window.location.href = href;
    }, 300);
  };
  
  const menuItems = [
    { icon: "/images/Home.svg", label: 'Home', href: '/' },
    {icon: "/images/Home.svg", label: 'Predict', href: '/Predict' },
    { icon: "/images/profile.png", className: "invert-100", label: 'Profile', href: '/profile' },
    { icon: "/images/images (3).png", label: 'ChatForum', href: '/chat' },
    { icon: "/images/lib1.png", label: 'library', href: '/contact' },
    { icon: "/images/info1.png", label: 'About', href: '/about' },
  ];

  return (
    <>
      <motion.nav
        variants={navVariants}
        initial="hidden"
        animate="show"
        className="relative w-full bg-slate-900/80 backdrop-blur-md hover:bg-slate-900/90 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 group z-[9999]"
      >
        <div className="w-full px-4 py-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <img
                width={90}
                src="images/gradient-eye-logo-template.png"
                alt="logo"
                className="transition-transform duration-300 group-hover:scale-105"
              />
              <h2 className="font-extrabold font-serif text-[28px] text-slate-300 ml-2 group-hover:text-blue-400 transition-colors duration-300">
                OPTICSHIELD
              </h2>
            </div>
            <button onClick={toggleMenu} className="relative z-[10000]">
              <img 
                className="p-5 cursor-pointer hover:opacity-80 hover:scale-110 transition-all duration-200" 
                width={70} 
                src="/images/menu.svg" 
                alt="menu_button" 
              />
            </button>
          </div>
        </div>
        
        {/* Optional: Subtle bottom border on hover */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </motion.nav>

      {/* Sliding Menu */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: isMenuOpen ? 0 : "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed top-0 right-0 h-full w-[400px] bg-slate-900/95 backdrop-blur-lg shadow-2xl z-[9999]"
      >
        <div className="flex justify-end p-4">
          <button 
            onClick={toggleMenu}
            className="p-2 rounded-full hover:bg-slate-800 transition-colors duration-200 z-[10000] relative"
          >
            <img 
              src="/images/close-x-svgrepo-com.svg" 
              alt="Close menu" 
              className="w-8 h-8 invert-100"
            />
          </button>
        </div>
        
        <div className="mt-10 px-6">
          <div className="flex items-center mb-10">
            <img
              width={70}
              src="images/gradient-eye-logo-template.png"
              alt="logo"
              className="transition-transform duration-300"
            />
            <h2 className="font-extrabold font-serif text-[24px] text-blue-400 ml-2">
              OPTICSHIELD
            </h2>
          </div>
          
          <ul className="space-y-4">
            {menuItems.map((item, index) => (
              <motion.li
                key={index}
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <button
                  onClick={() => handleNavigation(item.href)}
                  className="flex items-center cursor-pointer p-4 text-white font-light hover:bg-slate-800/50 rounded-xl transition-all duration-200 border border-slate-800 hover:border-blue-500/50 w-full text-left relative z-[9999]"
                >
                  <img 
                    src={item.icon} 
                    alt={item.label} 
                    className="w-6 h-6 mr-4 " 
                  />
                  <span className="font-medium">{item.label}</span>
                </button>
              </motion.li>
            ))}
          </ul>
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 p-6 text-center text-slate-500 text-sm">
          © 2025 OPTICSHIELD. All rights reserved.
        </div>
      </motion.div>
      
      {/* Overlay */}
      {isMenuOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={toggleMenu}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9998]"
        />
      )}
    </>
  );
};

export default Navbar;