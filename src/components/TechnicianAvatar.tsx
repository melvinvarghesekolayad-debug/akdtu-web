import { useState } from 'react';
import { getInitials, resolveTechnicianPhoto } from '../lib/storage';

interface TechnicianAvatarProps {
  name: string;
  photoKey?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<TechnicianAvatarProps['size']>, string> = {
  sm: 'w-10 h-10 text-xs rounded-lg',
  md: 'w-14 h-14 text-base rounded-xl',
  lg: 'w-16 h-16 text-lg rounded-xl',
  xl: 'w-20 h-20 text-xl rounded-2xl',
};

export function TechnicianAvatar({
  name,
  photoKey,
  size = 'md',
  className = '',
}: TechnicianAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const photoUrl = resolveTechnicianPhoto(photoKey);

  if (photoUrl && !imgFailed) {
    return (
      <img
        src={photoUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${SIZE_CLASSES[size]} object-cover object-top shrink-0 bg-[#E2ECEA] border border-[#D5E0DD] ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${SIZE_CLASSES[size]} shrink-0 bg-[#0B4F4A] text-white font-display font-semibold flex items-center justify-center tracking-wide border border-[#093238]/15 ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
