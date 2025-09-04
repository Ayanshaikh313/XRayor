"use client"
import React from "react";
import { Navbar, Footer, Main } from "@/components";
import { AnimationPage, SecondPage } from "@/section";
import Head from "next/head";
import { BackgroundBeams } from "@/components/ui/background-beams";

export default function Home() {
  return (
    <>
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@100..900&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet"/>
      </Head>
      
      {/* Navbar - HIGHEST z-index, with background beams */}
      <div className="relative z-[9999] bg-[#0F172A]">
        {/* Background beams for navbar */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <BackgroundBeams />
        </div>
        <div className="relative z-10">
          <Navbar />
        </div>
      </div>
      
      <div className="bg-[#0F172A] h-[46.9vw] relative">
        
        {/* Background animation with fixed positioning to ensure it stays behind everything */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <BackgroundBeams />
        </div>
        
        {/* Content sections with lower z-index */}
        <div className="relative z-10">
          {/* Main content */}
          <div className="w-full h-[46.6vw] relative z-10">
            <Main/>
          </div>
        </div>
      </div>
        
      <div>
         <div className="relative z-10">
          <AnimationPage />
        </div>
      </div>
      
      <div>
         <div className="relative z-10 bg-gradient-to-l from-[rgb(15,23,42)] to-[rgb(71,85,105)] min-h-screen">
          <SecondPage />
        </div>
      </div>
      
      <div className="relative z-10 bg-gradient-to-l from-[rgb(15,23,42)] to-[rgb(71,85,105)]">
        <Footer />
      </div>
          
    </>
  );
}