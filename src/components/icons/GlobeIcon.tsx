import React from 'react';

const GlobeIcon: React.FC<{ className?: string }> = ({ className = "h-5 w-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.527-1.973 6.002 6.002 0 011.912 2.706C15.988 8.45 16 9.225 16 10c0 .775-.012 1.55-.04 2.318a6.01 6.01 0 01-1.912 2.706A6.005 6.005 0 014 10c0-.775.012-1.55.04-2.318z" clipRule="evenodd" />
    </svg>
);

export default GlobeIcon;