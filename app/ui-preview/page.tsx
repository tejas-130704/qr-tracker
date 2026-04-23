'use client';

import { useState, useEffect, useRef } from 'react';

export default function UIPreview() {
  const [isLoading, setIsLoading] = useState(true);
  const [count, setCount] = useState<number>(0);
  const [displayCount, setDisplayCount] = useState<number>(0);
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Mock fetch function to simulate getting count from backend
  const fetchDeviceCount = async () => {
    // Simulate network delay (e.g., 1.5 seconds)
    await new Promise(resolve => setTimeout(resolve, 1500));
    return 1337; // Mock base count from backend
  };

  useEffect(() => {
    const initializePage = async () => {
      const startTime = Date.now();
      
      try {
        const baseCount = await fetchDeviceCount();
        
        // Check localStorage
        const hasVisited = localStorage.getItem('anime_page_visited');
        
        if (!hasVisited) {
          setIsFirstVisit(true);
          setCount(baseCount + 1); // Increment by +1 for new unique device
          localStorage.setItem('anime_page_visited', 'true');
        } else {
          setIsFirstVisit(false);
          setCount(baseCount); // No increment if already visited
        }
      } catch (error) {
        console.error("Failed to fetch count:", error);
      } finally {
        // Ensure the loader shows for at least 3.5 seconds so the video animation is visible
        const elapsed = Date.now() - startTime;
        const minLoaderTime = 3500;
        const remainingTime = Math.max(0, minLoaderTime - elapsed);
        
        setTimeout(() => {
          setIsLoading(false);
        }, remainingTime);
      }
    };

    initializePage();
  }, []);

  // Handle count animation once loading is finished
  useEffect(() => {
    if (!isLoading) {
      if (isFirstVisit) {
        // Animate the number smoothly increasing
        const duration = 2000; // 2 seconds animation
        const start = performance.now();
        
        const animate = (currentTime: number) => {
          const elapsed = currentTime - start;
          const progress = Math.min(elapsed / duration, 1);
          
          // easeOutExpo easing function for a smooth slow-down at the end
          const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
          
          setDisplayCount(Math.floor(easeProgress * count));
          
          if (progress < 1) {
            requestAnimationFrame(animate);
          } else {
            setDisplayCount(count);
          }
        };
        requestAnimationFrame(animate);
      } else {
        // Already visited: Show the same count immediately without increment/animation
        setDisplayCount(count);
      }
    }
  }, [isLoading, isFirstVisit, count]);

  useEffect(() => {
    // Ensure video plays even if autoplay is blocked by browser policies
    if (isLoading && videoRef.current) {
      videoRef.current.play().catch(error => {
        console.error("Autoplay was prevented:", error);
      });
    }
  }, [isLoading]);

  // Render Loader State
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black overflow-hidden relative">
        {/* Development Helper Badge */}
        <div className="absolute top-4 right-4 z-50 bg-white/10 text-white/50 text-xs font-bold px-3 py-1 rounded-full border border-white/10 backdrop-blur-md">
          Loader Preview Mode
        </div>

        <div className="w-full max-w-4xl px-4 md:px-8 flex items-center justify-center">
          <video
            ref={videoRef}
            className="w-full h-auto object-contain"
            src="/video/eyes_loader2_optimized.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            controls={false}
            disablePictureInPicture
            disableRemotePlayback
          />
        </div>
      </div>
    );
  }

  // Render Main UI State
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground font-sans p-4 text-center">
      <div className="space-y-6 max-w-md w-full glass-panel p-10 rounded-xl animate-slide-up border border-border shadow-2xl relative">
        
        {/* Development Helper Badge */}
        <div className="absolute -top-3 -right-3 bg-accent text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg border border-white/20">
          UI Development Mode
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Scanning...</h1>
          <p className="text-xl text-gray-300 font-medium">
            You are one of the <span className="font-bold text-accent text-2xl px-1">1%</span> of anime fans!
          </p>
        </div>
        
        <div className="py-10 bg-black/40 rounded-2xl border border-white/5 shadow-inner">
          <div className="flex flex-col items-center justify-center gap-2">
            <div 
              className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-400 drop-shadow-lg transition-all duration-1000 ease-in-out transform"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {displayCount.toLocaleString()}
            </div>
            <p className="text-sm text-muted mt-4 font-bold uppercase tracking-[0.2em]">Total Scans</p>
          </div>
        </div>
        
        <div className="pt-6">
          <div className="inline-flex items-center gap-2 text-sm text-muted animate-pulse">
            <svg className="animate-spin h-4 w-4 text-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Redirecting to Instagram...
          </div>
        </div>
      </div>
    </div>
  );
}
