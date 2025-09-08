import React from 'react';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = "h-6 w-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path d="M18 0H2a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V2a2 2 0 00-2-2zM5 14l-1-1 4-4 4 4-1 1-3-3-3 3z"/>
    </svg>
);

export default WhatsAppIcon;