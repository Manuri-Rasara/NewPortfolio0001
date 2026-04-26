"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import ParallaxText from "./ParallaxText";
import ProjectCarousel from "./ProjectCarousel";

const FRAME_COUNT = 15;

export default function ScrollSequence() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  
  // Audio state and refs
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasPlayedRef = useRef<boolean>(false);
  const [isMuted, setIsMuted] = useState(true);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Map 0 -> 1 progress to 1 -> 9 frame index
  const frameIndex = useTransform(scrollYProgress, [0, 1], [1, FRAME_COUNT]);

  useEffect(() => {
    const loadedImages: HTMLImageElement[] = [];
    let loadedCount = 0;

    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      img.src = `/frames/${i}.jpg`;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === FRAME_COUNT) {
          setImages(loadedImages);
        }
      };
      loadedImages.push(img);
    }

    // Initialize audio
    audioRef.current = new Audio('/sounds/Sound.mp3');
    // Preload audio
    audioRef.current.preload = 'auto';
  }, []);

  const renderFrame = (index: number) => {
    if (images.length === 0 || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Constrain the index between 1 and FRAME_COUNT
    const safeIndex = Math.min(Math.max(Math.floor(index), 1), FRAME_COUNT);
    const img = images[safeIndex - 1];
    if (!img) return;

    // Clear and draw image centered and scaled to cover
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
    const x = (canvas.width / 2) - (img.width / 2) * scale;
    const y = (canvas.height / 2) - (img.height / 2) * scale;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
  };

  // Render initial frame once images are loaded and window resizes
  useEffect(() => {
    if (images.length > 0) {
      renderFrame(1);
    }

    const handleResize = () => {
      renderFrame(frameIndex.get());
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images]);

  useMotionValueEvent(frameIndex, "change", (latest) => {
    renderFrame(latest);

    if (!audioRef.current) return;

    const currentFrame = Math.round(latest);
    
    // Reset the play state if the user scrolls back to the beginning
    if (currentFrame < 5) {
      hasPlayedRef.current = false;
    }

    // Play the sound once when near the end (e.g. frame 13 out of 15)
    if (currentFrame >= 5 && !hasPlayedRef.current && !isMuted) {
      hasPlayedRef.current = true;
      audioRef.current.volume = 0.5;
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((e) => console.warn("Audio play blocked", e));
    }
  });
  return (
    <div ref={containerRef} className="h-[400vh] w-full relative bg-transparent">
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden -z-10">
        <canvas ref={canvasRef} className="w-full h-full object-cover" />
      </div>
      
      {/* High-end parallax typography overlays within the sequence */}
      <ParallaxText className="absolute top-[20%] left-[10%] pointer-events-none" yOffset={100}>
        <h2 className="text-4xl md:text-6xl font-bold tracking-tighter text-black/60 uppercase drop-shadow-md z-(-1)">
          Manuri
        </h2>
      </ParallaxText>

      <ParallaxText className="absolute top-[20%] right-[10%] pointer-events-none max-w-xl text-right" yOffset={250}>
        <h3 className="text-4xl md:text-6xl font-bold tracking-tighter text-black/80 mb-6 drop-shadow-sm leading-tight">
          Minimal noise.<br/>Maximum intent.
        </h3>
        <p className="text-xl md:text-2xl font-light tracking-wide text-black/60 drop-shadow-sm">
          I design and build digital experiences where every detail serves a purpose.
        </p>
      </ParallaxText>
      
      {/* Sticky container for Hewage - spans from 25% to 45% from bottom, ending exactly where projects start */}
      <ParallaxText className="absolute top-[35%] right-[5%] md:right-[10%] w-full max-w-lg lg:max-w-xl pointer-events-auto z-20" yOffset={80}>
      
        <div>
          <motion.h2 
            className="text-4xl md:text-6xl font-bold tracking-tighter text-black uppercase text-right drop-shadow-md"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.8 }}
            transition={{ duration: 1.5, ease: "easeOut" }}

          >
            Proof
          </motion.h2>
          <p className="text-xl md:text-2xl font-light tracking-wide text-black/60 drop-shadow-sm text-right mt-6">
          <ol>
            <li>Logo Design</li>
            <li>Brand Identity</li>
            <li>UI/UX Design</li>
            <li>Web Development</li>
          </ol>
        </p>
        </div>

      </ParallaxText>
      

      <ParallaxText className="absolute top-[30%] left-[5%] md:left-[10%] w-full max-w-lg lg:max-w-xl pointer-events-auto z-20" yOffset={220}>
        <ProjectCarousel />
      </ParallaxText>


      <ParallaxText className="absolute top-[60%] left-1/2 -translate-x-1/2 pointer-events-none text-center" yOffset={100} >
         <motion.h2 
            className="text-2xl md:text-4xl font-bold tracking-tighter text-black uppercase text-right drop-shadow-md bg-[#E9E2D7] p-10 backdrop-blur-lg border border-white/20 rounded-2xl shadow-xl opacity-30"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.8 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
           
          >
            Let's make something Differet
          </motion.h2>
      </ParallaxText>

      <ParallaxText className="absolute top-[90%] left-1/2 -translate-x-1/2 pointer-events-none text-center" yOffset={100}>
        <p className="text-2xl md:text-4xl font-light tracking-widest text-black/40 uppercase drop-shadow-sm">
          Creative Developer
        </p>
      </ParallaxText>

      {/* Audio Mute/Unmute Button */}
      <button
        onClick={() => setIsMuted(!isMuted)}
        className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-12 h-12 bg-[#E9E2D7]/80 backdrop-blur-md border border-black/10 rounded-full text-black shadow-lg hover:bg-[#E9E2D7] transition-all duration-300"
        aria-label={isMuted ? "Unmute sound" : "Mute sound"}
      >
        {isMuted ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <line x1="23" y1="1" x2="1" y2="23"></line>
            <line x1="22.93" y1="9.07" x2="22.93" y2="9.07"></line>
            <line x1="19.07" y1="4.93" x2="19.07" y2="4.93"></line>
            <line x1="15.54" y1="8.46" x2="15.54" y2="8.46"></line>
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
          </svg>
        )}
      </button>
    </div>
  );
}
