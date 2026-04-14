import React from "react";
import { motion } from "framer-motion";
import Navbar from "../components/layout/Navbar";
import Hero from "../components/landing/Hero";
import Categories from "../components/landing/Categories";
import HowItWorks from "../components/landing/HowItWorks";
import WhyItWorks from "../components/landing/WhyItWorks";
import CTA from "../components/landing/CTA";
import Footer from "../components/layout/Footer";

export default function Landing() {

  return (
    <div className="bg-gradient-to-br from-[#e6f0ff] to-[#f8fbff] min-h-screen">
      <Navbar />
      <motion.main
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <Hero />
        <Categories />
        <HowItWorks />
        <WhyItWorks />
        <CTA />
        <Footer/>
      </motion.main>
    </div>
  );
}