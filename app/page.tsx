import ScrollSequence from "./components/ScrollSequence";

export default function Home() {
  return (
    <main className="w-full relative">
      {/* Hero Section */}
      <section className="h-screen w-full flex flex-col items-center justify-center relative bg-[#E9E2D7]">
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase text-black">
          Experience
        </h1>
        <p className="mt-4 text-xl tracking-widest text-black/60 uppercase">
          A new perspective
        </p>
        
        {/* Scroll Prompt */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-sm font-medium tracking-widest uppercase text-black/60">
            Scroll to Explore
          </span>
          <div className="w-[1px] h-12 bg-black/40" />
        </div>
      </section>

      {/* Scrollytelling Animation Section */}
      <ScrollSequence />

      {/* Footer / Outro Section */}
      <section className="h-screen w-full flex flex-col items-center justify-center relative z-10 bg-[#E9E2D7]">
        <h2 className="text-5xl md:text-7xl font-bold tracking-tight text-black mb-8">
          Let&apos;s Work Together
        </h2>
        <a 
          href="mailto:hello@example.com" 
          className="px-8 py-4 bg-black text-[#E9E2D7] font-medium tracking-widest uppercase rounded-full hover:bg-black/80 transition-colors"
        >
          Contact Me
        </a>
      </section>
    </main>
  );
}
