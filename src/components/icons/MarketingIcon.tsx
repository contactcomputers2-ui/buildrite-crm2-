import React from 'react';

const MarketingIcon: React.FC<{ className?: string }> = ({ className = "h-6 w-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3 3-3 3m5 0h3M4 6h16v12H4z" />
    </svg>
);

export default MarketingIcon;