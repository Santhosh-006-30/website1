import React, { useState } from 'react';

interface MemberAvatarProps {
  src?: string;
  name: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

function getInitials(name: string): string {
  if (!name) return 'LIA';
  const cleanName = name
    .replace(/^Rtr\.\s*/i, '')
    .replace(/^PP\.\s*/i, '')
    .replace(/^IPP\.\s*/i, '')
    .trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'LIA';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const MemberAvatar: React.FC<MemberAvatarProps> = ({
  src,
  name,
  className = '',
  size = 'md',
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = getInitials(name);

  const sizeClasses = {
    sm: 'w-10 h-10 text-xs',
    md: 'w-16 h-16 text-base',
    lg: 'w-24 h-24 text-xl',
    xl: 'w-32 h-32 text-3xl',
  };

  const containerSize = sizeClasses[size] || sizeClasses.md;

  if (src && !imageFailed) {
    return (
      <div
        className={`relative overflow-hidden bg-[#040812] border border-[rgba(245,241,232,0.12)] ${containerSize} ${className}`}
      >
        <img
          src={src}
          alt={name}
          className="w-full h-full object-cover object-top"
          onError={() => setImageFailed(true)}
          loading="eager"
          decoding="async"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center bg-[#152A4A] border border-[rgba(245,241,232,0.12)] text-[#C9A961] font-display font-semibold tracking-wider select-none ${containerSize} ${className}`}
      title={name}
      aria-label={`Avatar for ${name}`}
    >
      <span>{initials}</span>
    </div>
  );
};
