'use client';

import { useState, useRef, useEffect, ChangeEvent } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import { uploadToR2 } from '@/r2-storage/actions';
import { updateUserProfileImage } from '@/server/actions/user.action';
import UserAvatar from '@/components/misc/UserAvatar';

interface ProfileAvatarUploadProps {
  name?: string | null;
  image?: string | null;
  email?: string | null;
}

export default function ProfileAvatarUpload({
  name,
  image,
  email,
}: ProfileAvatarUploadProps) {
  const { update: updateSession } = useSession();
  const [currentImage, setCurrentImage] = useState<string | undefined | null>(image);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (image) {
      setCurrentImage(image);
    }
  }, [image]);

  const cleanUsername = (name || email?.split('@')[0] || 'user')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_');
  const userFolder = `users/${cleanUsername}`;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !email) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB.');
      return;
    }

    setIsUploading(true);

    try {
      const base64String = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = reader.result as string;
          const base64Data = res.split(',')[1] || res;
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // Upload to R2 under users/username folder
      const uploadRes = await uploadToR2({
        base64String,
        fileName: file.name,
        contentType: file.type,
        folder: userFolder,
      });

      if (!uploadRes.success || !uploadRes.url) {
        throw new Error(uploadRes.error || 'Failed to upload image');
      }

      // Update MongoDB user record
      const updatedUser = await updateUserProfileImage(email, uploadRes.url);

      if (updatedUser) {
        setCurrentImage(uploadRes.url);
        await updateSession({ image: uploadRes.url });
        toast.success('Profile picture updated!');
      }
    } catch (err: any) {
      console.error('Profile image upload failed:', err);
      toast.error(err.message || 'Failed to upload profile picture.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className='relative shrink-0 group'>
      <UserAvatar
        name={name}
        image={currentImage}
        size='xl'
        className='rounded-2xl border-4 border-white/20 shadow-md transition-opacity group-hover:opacity-90'
        fallbackClassName='rounded-2xl bg-secondary-300 text-primary-700 font-serif font-extrabold border-4 border-white/20 shadow-md'
      />

      {/* Floating camera action button on avatar corner */}
      <button
        type='button'
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className='absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-secondary-300 hover:bg-secondary-400 text-primary-700 border-2 border-white flex items-center justify-center shadow-md transition-all cursor-pointer disabled:opacity-50 hover:scale-105 active:scale-95'
        title='Change Profile Picture'
      >
        {isUploading ? (
          <Loader2 className='w-4 h-4 animate-spin' />
        ) : (
          <Camera className='w-4 h-4' />
        )}
      </button>

      <input
        ref={fileInputRef}
        type='file'
        accept='image/*'
        onChange={handleFileChange}
        className='hidden'
      />
    </div>
  );
}
