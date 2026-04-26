"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useSpring } from "framer-motion";
import { useRouter } from "next/navigation";

const PROJECTS = [
  { id: 1, title: "UI/UX", category: "Mobile, Web", bgColor: "bg-[#E9E2D7]", titleColor: "text-black", categoryColor: "text-black/60", accentColor: "bg-[#B6AB99]" },
  { id: 2, title: "Graphic", category: "Logo, Social Media Posts",bgColor: "bg-[#B6AB99]" , titleColor: "text-black/100", categoryColor: "text-black/60", accentColor: "bg-[#3A3730]" },
  { id: 3, title: "Dev", category: "Web Development",bgColor: "bg-[#3A3730]", titleColor: "text-[#E9E2D7]", categoryColor: "text-[#E9E2D7]/60", accentColor: "bg-[#000000]" },
];

const ROTATIONS = [-6, 4, -3];

export default function ProjectCarousel() {
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredCardId, setHoveredCardId] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  // Virtual scroll state
  const scrollY = useRef(0);
  const [renderTrigger, setRenderTrigger] = useState(0); // For forcing re-renders
  
  // Spring physics for smooth manual scrolling
  const springY = useSpring(0, { stiffness: 100, damping: 20, bounce: 0 });

  useEffect(() => {
    return springY.on("change", (latest) => {
      scrollY.current = latest;
      setRenderTrigger(v => v + 1);
    });
  }, [springY]);

  // Handle Wheel Events
  const handleWheel = useCallback((e: WheelEvent) => {
    if (selectedId) return;
    // Prevent default scrolling when interacting with the carousel
    e.preventDefault();
    
    const currentY = springY.get();
    springY.set(currentY - e.deltaY * 0.5);
  }, [springY, selectedId]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
    }
    return () => {
      if (container) {
        container.removeEventListener("wheel", handleWheel);
      }
    };
  }, [handleWheel]);

  // Handle Drag Events
  const handleDrag = (e: any, info: any) => {
    if (selectedId) return;
    const currentY = springY.get();
    springY.set(currentY + info.delta.y);
  };

  const handleCardClick = (project: typeof PROJECTS[0]) => {
    setSelectedId(project.id);
    // Add a slight delay for the animation to play before routing
    setTimeout(() => {
      router.push(`/project/${project.id}`);
    }, 600);
  };

  const CARD_HEIGHT = 320;
  const SPACING = 160; // Vertical spacing between cards
  const TOTAL_HEIGHT = PROJECTS.length * SPACING;

  return (
    <>
      <div 
        ref={containerRef}
        className="relative w-full max-w-2xl h-[600px] pointer-events-auto select-none"
        style={{ perspective: "1200px" }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <motion.div 
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0}
          onDrag={handleDrag}
          style={{ transformStyle: "preserve-3d" }}
        >
          {PROJECTS.map((project, idx) => {
            // Calculate virtual infinite scroll position
            const rawY = (idx * SPACING + scrollY.current) % TOTAL_HEIGHT;
            // Handle negative modulo correctly
            let y = ((rawY % TOTAL_HEIGHT) + TOTAL_HEIGHT) % TOTAL_HEIGHT;
            
            // Center the stack slightly
            y += 40;

            // Ensure all 3 cards are always visible
            const opacity = 1;
            const zIndex = 50 - Math.floor(y / 10);
            
            const isCardHovered = hoveredCardId === project.id;
            const baseRotation = ROTATIONS[idx % ROTATIONS.length];

            return (
              <motion.div
                key={`wrapper-${project.id}`}
                className="absolute left-0 lg:left-12 w-[300px] sm:w-[380px] h-[320px]"
                style={{
                  top: "0px",
                  y,
                  zIndex: isCardHovered ? 100 : zIndex,
                  opacity: selectedId === project.id ? 0 : opacity,
                }}
              >
                <motion.div
                  layoutId={`card-${project.id}`}
                  className={`relative w-full h-full rounded-3xl overflow-hidden cursor-pointer ${project.bgColor}`}
                  style={{
                    boxShadow: isCardHovered 
                      ? "0 30px 60px -12px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.2)"
                      : "0 20px 40px -15px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.1)",
                    transformOrigin: "center left"
                  }}
                  animate={{
                    rotateZ: isCardHovered ? 0 : baseRotation,
                    scale: isCardHovered ? 1.05 : 1,
                    x: isCardHovered ? 20 : 0,
                    y: isCardHovered ? -10 : [-5, 5, -5],
                  }}
                  transition={isCardHovered ? {
                    type: "spring",
                    stiffness: 300,
                    damping: 20
                  } : {
                    y: {
                      duration: 4 + (idx % 2), // Slight variation in duration
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: idx * 0.4,
                    },
                    type: "spring",
                    stiffness: 300,
                    damping: 20
                  }}
                  onHoverStart={() => setHoveredCardId(project.id)}
                  onHoverEnd={() => setHoveredCardId(null)}
                  onClick={() => handleCardClick(project)}
                >
                  {/* Image Background
                  <motion.img 
                    layoutId={`image-${project.id}`}
                    src={project.image} 
                    alt={project.title} 
                    className="absolute inset-0 w-full h-full object-cover" 
                  /> */}
                  
                  {/* Accent Line */}
                  <div className={`absolute top-0 left-0 w-1 h-full ${project.accentColor} pointer-events-none opacity-80`} />

                  {/* Content */}
                  <motion.div 
                    className="absolute bottom-0 left-0 w-full p-6 md:p-8 z-20 pointer-events-none"
                    layoutId={`content-${project.id}`}
                  >
                    <p className={`${project.categoryColor} text-xs md:text-sm font-medium tracking-[0.2em] uppercase mb-2`}>
                      {project.category}
                    </p>
                    <h4 className={`${project.titleColor} text-3xl md:text-4xl font-bold tracking-tighter uppercase drop-shadow-lg`}>
                      {project.title}
                    </h4>
                  </motion.div>
                </motion.div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Expanded Layout Transition */}
      <AnimatePresence>
        {selectedId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-auto bg-black"
          >
            {PROJECTS.filter(p => p.id === selectedId).map(project => (
              <motion.div
                key={`fullscreen-${project.id}`}
                layoutId={`card-${project.id}`}
                className={`relative w-full h-full flex flex-col justify-end p-12 md:p-24 overflow-hidden ${project.bgColor}`}
              >
                {/* <motion.img 
                  layoutId={`image-${project.id}`}
                  src={project.image} 
                  alt={project.title} 
                  className="absolute inset-0 w-full h-full object-cover opacity-80" 
                /> */}
                
                <motion.div layoutId={`content-${project.id}`} className="relative z-10 max-w-4xl">
                  <p className={`${project.categoryColor} text-sm md:text-base font-medium tracking-[0.3em] uppercase mb-4`}>
                    {project.category}
                  </p>
                  <h1 className={`${project.titleColor} text-6xl md:text-8xl font-black tracking-tighter uppercase mb-6`}>
                    {project.title}
                  </h1>
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className={`w-16 h-1 ${project.accentColor} mb-8`}
                  />
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex gap-4"
                  >
                    <div className="h-12 w-12 rounded-full border border-white/20 flex items-center justify-center animate-spin">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                    <span className="text-white/60 tracking-widest uppercase flex items-center text-sm">
                      Loading Experience
                    </span>
                  </motion.div>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
