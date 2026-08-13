import { getUserInitial } from '@/hooks/useCurrentUser';

interface UserAvatarProps {
  name?: string | null;
  image?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  fallbackClassName?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-9 h-9 text-xs',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-20 h-20 sm:w-24 sm:h-24 text-3xl sm:text-4xl',
};

export default function UserAvatar({
  name,
  image,
  size = 'md',
  className = '',
  fallbackClassName = 'bg-primary-500 text-white',
}: UserAvatarProps) {
  const sizeClass = sizeClasses[size];
  const initial = getUserInitial(name);

  if (image?.trim()) {
    return (
      <img
        src={image}
        alt={name ? `${name} profile photo` : 'User profile photo'}
        referrerPolicy='no-referrer'
        className={`${sizeClass} rounded-full object-cover shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full font-bold flex items-center justify-center shrink-0 ${fallbackClassName} ${className}`}
    >
      {initial}
    </div>
  );
}
