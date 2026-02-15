import React, { useState, useEffect, useRef } from "react";
// 1. IMPORT useNavigate from react-router-dom
// import { useNavigate } from "react-router-dom";
import {
  Mail,
  ArrowRight,
  Sun,
  Moon,
  Zap,
  BarChart2,
  Users,
  Twitter,
  Linkedin,
  Github,
} from "lucide-react";
// import Cookies from "js-cookie";

// Import your images correctly
import imageOne from "../../assets/one.jpg";
import imageTwo from "../../assets/image.png";

// A custom hook to detect when an element is in the viewport
const useInView = (options) => {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true);
        if (ref.current) {
          observer.unobserve(ref.current);
        }
      }
    }, options);

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [ref, options]);

  return [ref, isInView];
};

// A wrapper component to apply fade-up animation on scroll
const AnimatedSection = ({ children, className = "" }) => {
  const [ref, isInView] = useInView({ threshold: 0.1 });
  return (
    <div
      ref={ref}
      className={`${className} transition-all duration-1000 ease-out ${
        isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      }`}
    >
                  {children}       {" "}
    </div>
  );
};

// Interactive Particle Constellation Background (Unchanged)
const ParticleBackground = ({ darkMode }) => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let particlesArray;
    let animationFrameId;
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    class Particle {
      constructor(x, y, dX, dY, size, color) {
        this.x = x;
        this.y = y;
        this.directionX = dX;
        this.directionY = dY;
        this.size = size;
        this.color = color;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
      update() {
        if (this.x > canvas.width || this.x < 0) {
          this.directionX = -this.directionX;
        }
        if (this.y > canvas.height || this.y < 0) {
          this.directionY = -this.directionY;
        }
        this.x += this.directionX;
        this.y += this.directionY;
        this.draw();
      }
    }
    const init = () => {
      particlesArray = [];
      let num = (canvas.height * canvas.width) / 9000;
      const color = darkMode ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";
      for (let i = 0; i < num; i++) {
        let size = Math.random() * 2 + 1;
        let x = Math.random() * (innerWidth - size * 2 - size * 2) + size * 2;
        let y = Math.random() * (innerHeight - size * 2 - size * 2) + size * 2;
        let dX = Math.random() * 0.4 - 0.2;
        let dY = Math.random() * 0.4 - 0.2;
        particlesArray.push(new Particle(x, y, dX, dY, size, color));
      }
    };
    const connect = () => {
      let opacity = 1;
      const lineColor = darkMode
        ? "rgba(255,255,255,0.15)"
        : "rgba(0,0,0,0.15)";
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          let dist =
            (particlesArray[a].x - particlesArray[b].x) *
              (particlesArray[a].x - particlesArray[b].x) +
            (particlesArray[a].y - particlesArray[b].y) *
              (particlesArray[a].y - particlesArray[b].y);
          if (dist < (canvas.width / 7) * (canvas.height / 7)) {
            opacity = 1 - dist / 20000;
            ctx.strokeStyle = lineColor.replace("0.15", opacity);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    };
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
      }
      connect();
    };
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    init();
    animate();
    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [darkMode]);
  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full z-0 bg-transparent"
    />
  );
};

// Global Styles (Unchanged)
const GlobalStyles = () => (
  <style>{`
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes shine { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
    @keyframes subtle-float { 0% { transform: translateY(0px); } 50% { transform: translateY(-8px); } 100% { transform: translateY(0px); } }
  `}</style>
);

// Header component (Unchanged)
const Header = ({ darkMode, setDarkMode }) => (
  <header
    className={`sticky top-0 left-0 right-0 z-30 p-3 sm:p-4 transition-all duration-300 backdrop-blur-lg ${
      darkMode
        ? "bg-gray-900/80 border-b border-gray-800/50"
        : "bg-white/80 border-b border-gray-200/50"
    }`}
  >
           {" "}
    <div className="container mx-auto flex justify-between items-center">
                 {" "}
      <div className="flex items-center gap-2">
                       {" "}
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={darkMode ? "text-indigo-400" : "text-indigo-600"}
        >
                               
          <path
            d="M4 7.00005L10.2 11.65C11.2667 12.45 12.7333 12.45 13.8 11.65L20 7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          ></path>
                               
          <rect
            x="3"
            y="5"
            width="18"
            height="14"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          ></rect>
                         {" "}
        </svg>
                       {" "}
        <h1
          className={`text-xl font-bold ${
            darkMode ? "text-gray-100" : "text-gray-900"
          }`}
        >
          BrandFlow
        </h1>
                   {" "}
      </div>
                 {" "}
      <div className="flex items-center gap-4">
                       {" "}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`p-2 rounded-full transition-colors duration-300 cursor-pointer ${
            darkMode ? "hover:bg-gray-800" : "hover:bg-gray-200"
          }`}
        >
                             {" "}
          {darkMode ? (
            <Sun className="w-5 h-5 text-yellow-400" />
          ) : (
            <Moon className="w-5 h-5 text-gray-700" />
          )}
                         {" "}
        </button>
                       {" "}
        <a
          href="/login"
          className={`hidden sm:block px-4 py-2 text-sm font-medium rounded-md transition-colors duration-300 cursor-pointer ${
            darkMode
              ? "text-gray-200 hover:bg-gray-800"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
                              Sign In                {" "}
        </a>
                   {" "}
      </div>
             {" "}
    </div>
       {" "}
  </header>
);

// Tiltable Image (Unchanged)
const TiltedImage = ({ darkMode, imageUrl }) => {
  const [transform, setTransform] = useState(
    "perspective(1000px) rotateX(0deg) rotateY(0deg)"
  );
  const cardRef = useRef(null);
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const handleMouseMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const { width, height } = rect;
      const rotateX = (y / height - 0.5) * -35;
      const rotateY = (x / width - 0.5) * 35;
      setTransform(
        `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
      );
    };
    const handleMouseLeave = () => {
      setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg)");
    };
    card.addEventListener("mousemove", handleMouseMove);
    card.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      card.removeEventListener("mousemove", handleMouseMove);
      card.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);
  return (
    <div
      ref={cardRef}
      className="w-full h-auto transition-transform duration-200 ease-out"
      style={{ transform }}
    >
                 {" "}
      <div
        className={`rounded-xl shadow-2xl overflow-hidden border ${
          darkMode
            ? "border-gray-700/50 bg-gray-900/50"
            : "border-gray-200/50 bg-white/50"
        } p-2 backdrop-blur-sm`}
      >
                       {" "}
        <img
          src={imageUrl}
          alt="App feature screenshot"
          className="aspect-video w-full h-full object-cover rounded-md"
        />
                   {" "}
      </div>
             {" "}
    </div>
  );
};

// Feature Section (Unchanged)
const FeatureSection = ({ darkMode }) => {
  const features = [
    {
      title: "Unified Inbox",
      description:
        "Bring all your brand communications into one intelligent dashboard. Never miss an opportunity again.",
      image: imageOne,
    },
    {
      title: "AI-Powered Negotiation",
      description:
        "Our AI assistant handles the back-and-forth, negotiating deals based on your predefined rules and pricing.",
      image: imageTwo,
    },
  ];

  return (
    <div
      className={`w-full py-24 sm:py-32 px-4 sm:px-6 lg:px-8 ${
        darkMode ? "text-gray-50" : "text-gray-900"
      }`}
    >
                 {" "}
      <div className="max-w-6xl mx-auto space-y-20 lg:space-y-28">
                       {" "}
        {features.map((feature, index) => (
          <div
            key={index}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center"
          >
                                   {" "}
            <div className={index % 2 === 0 ? "lg:order-1" : "lg:order-2"}>
                                         {" "}
              <TiltedImage darkMode={darkMode} imageUrl={feature.image} />     
                               {" "}
            </div>
                                   {" "}
            <div
              className={`space-y-4 ${
                index % 2 === 0 ? "lg:order-2" : "lg:order-1"
              }`}
            >
                                         {" "}
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                {feature.title}
              </h2>
                                         {" "}
              <p
                className={`text-lg md:text-xl max-w-md ${
                  darkMode ? "text-gray-300" : "text-gray-600"
                }`}
              >
                {feature.description}
              </p>
                                     {" "}
            </div>
                               {" "}
          </div>
        ))}
                   {" "}
      </div>
             {" "}
    </div>
  );
};

// Social Proof with company logos (Unchanged)
const SocialProof = ({ darkMode }) => (
  <div className={`py-12 ${darkMode ? "bg-gray-900/50" : "bg-gray-50/50"}`}>
           {" "}
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                             {" "}
      <div className="mt-6 grid grid-cols-2 gap-8 md:grid-cols-6 lg:grid-cols-5">
                       {" "}
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={`col-span-1 flex justify-center md:col-span-2 lg:col-span-1 ${
              i > 2 ? "hidden sm:flex" : ""
            }`}
          >
                                     
            <svg
              className={`h-12 ${darkMode ? "text-gray-600" : "text-gray-400"}`}
              fill="currentColor"
              viewBox="0 0 125 35"
            >
                                       
            </svg>
                               {" "}
          </div>
        ))}
                   {" "}
      </div>
             {" "}
    </div>
       {" "}
  </div>
);

// How It Works section (Unchanged)
const HowItWorks = ({ darkMode }) => (
  <div className={`py-24 sm:py-32 px-4 sm:px-6 lg:px-8`}>
           {" "}
    <div className="max-w-4xl mx-auto text-center">
                 {" "}
      <h2
        className={`text-3xl md:text-4xl font-extrabold tracking-tight ${
          darkMode ? "text-white" : "text-gray-900"
        }`}
      >
                        A smarter workflow in just 3 steps            {" "}
      </h2>
                 {" "}
      <p
        className={`mt-4 text-lg md:text-xl ${
          darkMode ? "text-gray-300" : "text-gray-600"
        }`}
      >
                        Get set up in minutes and let the automation begin.    
               {" "}
      </p>
             {" "}
    </div>
           {" "}
    <div className="mt-16 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                 {" "}
      <div className="space-y-4">
                       {" "}
        <div
          className={`mx-auto w-12 h-12 flex items-center justify-center rounded-full font-bold text-lg ${
            darkMode
              ? "bg-indigo-500/20 text-indigo-400"
              : "bg-indigo-100 text-indigo-600"
          }`}
        >
          1
        </div>
                       {" "}
        <h3
          className={`text-xl font-bold ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          Connect Your Account
        </h3>
                       {" "}
        <p className={`${darkMode ? "text-gray-400" : "text-gray-600"}`}>
          Securely link your email to give our AI context on your brand and past
          deals.
        </p>
                   {" "}
      </div>
                 {" "}
      <div className="space-y-4">
                       {" "}
        <div
          className={`mx-auto w-12 h-12 flex items-center justify-center rounded-full font-bold text-lg ${
            darkMode
              ? "bg-indigo-500/20 text-indigo-400"
              : "bg-indigo-100 text-indigo-600"
          }`}
        >
          2
        </div>
                       {" "}
        <h3
          className={`text-xl font-bold ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          Set Your Rules
        </h3>
                       {" "}
        <p className={`${darkMode ? "text-gray-400" : "text-gray-600"}`}>
          Define your rate card, partnership preferences, and negotiation
          boundaries.
        </p>
                   {" "}
      </div>
                 {" "}
      <div className="space-y-4">
                       {" "}
        <div
          className={`mx-auto w-12 h-12 flex items-center justify-center rounded-full font-bold text-lg ${
            darkMode
              ? "bg-indigo-500/20 text-indigo-400"
              : "bg-indigo-100 text-indigo-600"
          }`}
        >
          3
        </div>
                       {" "}
        <h3
          className={`text-xl font-bold ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          Enable Automation
        </h3>
                       {" "}
        <p className={`${darkMode ? "text-gray-400" : "text-gray-600"}`}>
          Approve AI-drafted responses and let BrandFlow handle the rest.
        </p>
                   {" "}
      </div>
             {" "}
    </div>
       {" "}
  </div>
);

// --- MAIN APP (MODIFIED) ---

const Front = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      return savedTheme === "dark";
    }
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  });

  // 2. INITIALIZE useNavigate
//   const navigate = useNavigate();

  useEffect(() => {
    const theme = darkMode ? "dark" : "light";
    localStorage.setItem("theme", theme);
  }, [darkMode]);

  // 3. ADD a new useEffect to check for login status
//   useEffect(() => {
//     // Check if an authentication token exists in local storage.
//     // This is a common method to verify if a user is already logged in.
//     const token = Cookies.get("token"); // IMPORTANT: Replace 'authToken' with the key you actually use.

//     if (token) {
//       // If the token exists, redirect the user to the home page.
//       // { replace: true } prevents the user from navigating back to the welcome page.
//       console.log("Token found, navigating to /home");
//       navigate("/home", { replace: true });
//     }
//   }, [navigate]); // Add navigate to the dependency array.
  return (
    <div className={darkMode ? "dark" : ""}>
                  <GlobalStyles />           {" "}
      <div
        className={`relative font-sans transition-colors duration-500 ${
          darkMode ? "bg-gray-900" : "bg-gray-50"
        }`}
      >
                       {" "}
        <div className="fixed inset-0 z-0">
          <ParticleBackground darkMode={darkMode} />
        </div>
                       {" "}
        <div
          className={`fixed inset-0 z-10 ${
            darkMode
              ? "bg-gradient-to-b from-gray-900 via-gray-900/80 to-gray-900"
              : "bg-gradient-to-b from-gray-50 via-gray-50/80 to-gray-50"
          }`}
        ></div>
                                       {" "}
        <div className="relative z-20">
                             {" "}
          <Header darkMode={darkMode} setDarkMode={setDarkMode} />             
               {" "}
          <div className="min-h-screen flex items-center justify-center p-4">
                                   {" "}
            <main className="w-full max-w-4xl animate-[fadeIn_1s_ease-out] text-center">
                                         {" "}
              <div className="space-y-6">
                                               {" "}
                <div className="animate-[fadeInUp_0.5s_ease-out_0.2s] [animation-fill-mode:backwards]">
                                                       
                  <h1
                    className={`text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tighter ${
                      darkMode ? "text-gray-50" : "text-gray-900"
                    }`}
                  >
                    Intelligence for
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500">
                      &nbsp;Modern Brands.
                    </span>
                  </h1>
                                                       
                  <p
                    className={`mt-4 text-lg md:text-xl max-w-2xl mx-auto ${
                      darkMode ? "text-gray-300" : "text-gray-600"
                    }`}
                  >
                    Discover, automate, and grow your partnerships with our
                    AI-driven communications platform.
                  </p>
                                                 {" "}
                </div>
                                               {" "}
                <div className="animate-[fadeInUp_0.5s_ease-out_0.4s] [animation-fill-mode:backwards] flex justify-center items-center gap-4">
                                                       
                  <a
                    href="/login"
                    className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white bg-indigo-600 rounded-full shadow-lg overflow-hidden transition-transform duration-300 ease-out hover:scale-105 cursor-pointer"
                  >
                                                           {" "}
                    <span className="relative z-10 flex items-center gap-2">
                      Get Started
                      <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                                                           {" "}
                    <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent animate-[shine_3s_infinite] opacity-0 group-hover:opacity-100"></div>
                                                         
                  </a>
                                                 {" "}
                </div>
                                           {" "}
              </div>
                                         {" "}
              <div className="mt-20 animate-[fadeInUp_0.5s_ease-out_0.6s] [animation-fill-mode:backwards]">
                                               {" "}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                                       
                  <div className="text-left animate-[subtle-float_6s_ease-in-out_infinite]">
                    <Zap className="w-8 h-8 text-yellow-500" />
                    <h3
                      className={`text-xl font-bold mt-2 ${
                        darkMode ? "text-white" : "text-gray-900"
                      }`}
                    >
                      AI Automation
                    </h3>
                    <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                      Automatically identify and contact potential partners.
                    </p>
                  </div>
                                                       
                  <div className="text-left animate-[subtle-float_6s_ease-in-out_1s_infinite]">
                    <BarChart2 className="w-8 h-8 text-green-500" />
                    <h3
                      className={`text-xl font-bold mt-2 ${
                        darkMode ? "text-white" : "text-gray-900"
                      }`}
                    >
                      Growth Analytics
                    </h3>
                    <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                      Track your outreach performance and partnership ROI.
                    </p>
                  </div>
                                                       
                  <div className="text-left animate-[subtle-float_6s_ease-in-out_2s_infinite]">
                    <Users className="w-8 h-8 text-blue-500" />
                    <h3
                      className={`text-xl font-bold mt-2 ${
                        darkMode ? "text-white" : "text-gray-900"
                      }`}
                    >
                      Unified Dashboard
                    </h3>
                    <p className={darkMode ? "text-gray-400" : "text-gray-600"}>
                      Manage all your brand communications in one place.
                    </p>
                  </div>
                                                 {" "}
                </div>
                                           {" "}
              </div>
                                     {" "}
            </main>
                               {" "}
          </div>
                                                 {" "}
          <AnimatedSection>
            <FeatureSection darkMode={darkMode} />
          </AnimatedSection>
                             {" "}
          <AnimatedSection>
            <SocialProof darkMode={darkMode} />
          </AnimatedSection>
                             {" "}
          <AnimatedSection>
            <HowItWorks darkMode={darkMode} />
          </AnimatedSection>
                         {" "}
        </div>
                   {" "}
      </div>
             {" "}
    </div>
  );
};

export default Front;
