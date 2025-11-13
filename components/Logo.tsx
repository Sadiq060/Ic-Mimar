import React from 'react';

const Logo: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      aria-label="İç Mimar Logosu"
    >
      <path 
        d="M12 2L2 7V21H22V7L12 2Z" 
        stroke="currentColor" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
      <path 
        d="M12 21V15C12 13.3431 10.6569 12 9 12V12C7.34315 12 6 13.3431 6 15V21" 
        stroke="currentColor" 
        strokeWidth="1.5"
      />
      <path 
        d="M18 21V11" 
        stroke="currentColor" 
        strokeWidth="1.5" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Logo;
