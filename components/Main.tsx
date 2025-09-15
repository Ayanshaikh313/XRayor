import React from 'react'
import { motion } from 'framer-motion'
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { textVariant } from '@/utils/motion';
import Link from 'next/link';

const Main = () => {
  const words =`AI-driven platform for mass screening of chronic diseases to enable preventive healthcare for everyone around the world.`
  const textVariants = {
    hidden: { opacity: 0, y: 50 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", duration: 1, delay: 0.3, ease: "easeOut" }
    }
  }

  const descriptionVariants = {
    hidden: { opacity: 0, y: 30 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", duration: 1, delay: 0.6, ease: "easeOut" }
    }
  }

  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center justify-center p-6 text-center relative"
      style={{ zIndex: 1 }} 
    >
      
      <motion.h1 
        variants={textVariants}
        initial="hidden"
        animate="show"
        className="text-[#E2E8F0] font-bold text-3xl md:text-4xl lg:text-5xl xl:text-6xl mb-8"
        style={{ 
          textShadow: '2px 2px 8px rgba(0,0,0,0.9), 0 0 20px rgba(59, 130, 246, 0.5)' 
        }}>
        What is <span className="text-blue-400">iEyeCheck</span>
      </motion.h1>

      <h2 className="text-white font-bold text-lg md:text-xl lg:text-2xl xl:text-3xl max-w-4xl leading-relaxed">
        <TextGenerateEffect duration={2} filter={false} words={words} />
      </h2>
      <div className='flex gap-4 mt-4'>
        <Link href="/Predict">
        <button className="shadow-[0_4px_14px_0_rgb(0,0,0,10%)] hover:shadow-[0_6px_20px_rgba(93,93,93,23%)] px-8 py-3 bg-[#fff] text-blue-400 rounded-md font-semibold transition duration-200 ease-linear text-xl" style={{ 
          textShadow: '2px 2px 6px , 0 0 20px rgba(59, 130, 246, 0.5)' 
        }}>
            Scan & Predict Diseases
        </button>
        </Link>
        <Link href="/Hospitals">
        <button className="shadow-[0_4px_14px_0_rgb(0,0,0,10%)] hover:shadow-[0_6px_20px_rgba(93,93,93,23%)] px-8 py-3 bg-[#fff] text-blue-400 rounded-md font-semibold transition duration-200 ease-linear text-xl" style={{ 
          textShadow: '2px 2px 6px , 0 0 20px rgba(59, 130, 246, 0.5)' 
        }}>
            Find Nearby Hospitals
        </button>
        </Link>
      </div>
    </div>
  )
}

export default Main