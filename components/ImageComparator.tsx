import React, { useState, useRef, useEffect } from 'react';

interface ImageComparatorProps {
  originalImage: string;
  generatedImage: string;
}

const ImageComparator: React.FC<ImageComparatorProps> = ({ originalImage, generatedImage }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPosition(Number(e.target.value));
  };
  
  return (
    <div ref={containerRef} className="relative w-full aspect-video select-none rounded-lg overflow-hidden group shadow-2xl shadow-neutral-500/20">
      <img
        src={originalImage}
        alt="Original Room"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
      <div
        className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none"
        style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
      >
        <img
          src={generatedImage}
          alt="Generated Design"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          style={{ width: containerWidth, maxWidth: 'none' }}
        />
      </div>

      <div
        className="absolute top-0 bottom-0 bg-white/40 w-0.5 cursor-ew-resize pointer-events-none transition-opacity duration-300 opacity-50 group-hover:opacity-100 backdrop-blur-sm"
        style={{ left: `calc(${sliderPosition}% - 1px)` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -left-[18px] bg-white/80 backdrop-blur-md rounded-md h-12 w-9 flex items-center justify-center shadow-lg border border-gray-200/50">
           <svg className="w-6 h-6 text-black" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9 3L9 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M15 3L15 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
      </div>
      
      <input
        type="range"
        min="0"
        max="100"
        value={sliderPosition}
        onChange={handleSliderChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        aria-label="Resim karşılaştırma kaydırıcısı"
      />
    </div>
  );
};

export default ImageComparator;