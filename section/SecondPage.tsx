"use client";

import { motion } from "framer-motion";
// import Video from "next-video"; // Commented out due to 404 issues


const SecondPage = () => {

  return (
    <div className="min-h-screen ">

      {/* Two Column Grid Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 h-screen">
        
        {/* Left Column - Content */}
        <div className="flex items-center justify-center p-8 ">
          <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-fit"
          >
            <h1 className="text-7xl text-green-400 font-extrabold mb-4">
              Problem
            </h1>
            
            <p className="font-medium text-2xl mt-3 text-shadow-indigo-50 leading-relaxed">
              According to the World Health Organization, chronic diseases such as 
              cardiovascular diseases, cancer, chronic respiratory diseases, and diabetes 
              are the leading causes of death globally, responsible for over 70% of all 
              deaths. This equates to 41 million people each year, with 15 million of 
              these deaths occurring prematurely, between the ages of 30 and 69.
            </p>
            
            <div className="h-6"></div>
            
            <p className="font-medium text-2xl mt-3 text-shadow-indigo-50 italic">
              'Chronic diseases are a global challenge, but through prevention, early 
              detection, and timely treatment, millions of lives can be saved'
            </p>
          </motion.div>
        </div>

        {/* Right Column - Enhanced Video with next-video */}
        <div className="flex items-center justify-center p-8 ">
          <motion.div
            initial={{ x: -150, opacity: 0, scale: 0.8 }}
            whileInView={{ x: 0, opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.8,
              ease: "easeOut",
              scale: { duration: 1 },
            }}
            className="w-full max-w-lg"
          >
            <video
              src="/videos/check-eye-video.mp4"
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full min-h-[40rem] min-w-[40rem] object-cover rounded-lg shadow-lg"
              poster="/images/check-eye-poster.jpg"
            />
          </motion.div>
        </div>
        
      </div>
      
    </div>
  );
};


export default SecondPage;