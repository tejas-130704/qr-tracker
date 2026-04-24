'use client';

import { useState, useEffect, useRef } from 'react';

export default function UIPreview() {
  const [isLoading, setIsLoading] = useState(true);
  const [count, setCount] = useState<number>(0);
  const [displayCount, setDisplayCount] = useState<number>(0);
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState<string>('/');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const initializePage = async () => {
      const startTime = Date.now();
      
      try {
        // 1. Extract qr_id
        const params = new URLSearchParams(window.location.search);
        const qrId = params.get('qr_id') || 'test-qr-001';

        // 2. Get or create device_id
        let deviceId = localStorage.getItem('device_id');
        if (!deviceId) {
          deviceId = crypto.randomUUID();
          localStorage.setItem('device_id', deviceId);
        }

        // 3. Fetch from API
        const response = await fetch('/api/scan', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            qr_id: qrId,
            device_id: deviceId
          })
        });

        if (response.ok) {
          const data = await response.json();
          setCount(data.total_count);
          setIsFirstVisit(data.isNewDevice);
          setRedirectUrl(data.redirectUrl);
        } else {
          console.error("Failed to fetch count:", await response.text());
        }

      } catch (error) {
        console.error("Error during initialization:", error);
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
  const [animatePop, setAnimatePop] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (isFirstVisit) {
        // Animate counter from (total_count - 1) to total_count
        const prevCount = Math.max(0, count - 1);
        setDisplayCount(prevCount);
        
        // Wait 1.2 seconds so the user registers the previous number
        // Then flip to the new number with a quick "pop" animation
        const flipTimer = setTimeout(() => {
          setDisplayCount(count);
          setAnimatePop(true);
          
          // Remove the pop scale after it finishes
          setTimeout(() => setAnimatePop(false), 300);
        }, 1200);

        // Handle redirection after the UI has been shown
        const redirectTimeout = setTimeout(() => {
          if (redirectUrl && redirectUrl !== '/') {
            window.location.href = redirectUrl;
          }
        }, 3500);

        return () => {
          clearTimeout(flipTimer);
          clearTimeout(redirectTimeout);
        };
      } else {
        // Already visited: Show the same count immediately without increment/animation
        setDisplayCount(count);

        // Handle redirection
        const redirectTimeout = setTimeout(() => {
          if (redirectUrl && redirectUrl !== '/') {
            window.location.href = redirectUrl;
          }
        }, 3500);

        return () => clearTimeout(redirectTimeout);
      }
    }
  }, [isLoading, isFirstVisit, count, redirectUrl]);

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
              className={`text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-400 drop-shadow-lg transition-transform duration-300 ease-out ${animatePop ? 'scale-125' : 'scale-100'}`}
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
            Redirecting...
          </div>
        </div>
      </div>
    </div>
  );
}

