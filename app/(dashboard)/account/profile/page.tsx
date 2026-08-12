'use client';

import { useSession } from 'next-auth/react';
import {
  User, Mail, Shield, MapPin, Package,
  Heart, Sparkles, ChevronRight, Star, Lock,
} from 'lucide-react';
import Link from 'next/link';
import ChangePasswordForm from './ChangePasswordForm';

const QUICK_LINKS = [
  {
    href: '/account/my-orders',
    icon: Package,
    label: 'My Orders',
    sublabel: 'Track & view your orders',
    accent: 'bg-primary-50 text-primary-500',
    border: 'border-primary-100',
    hover: 'hover:border-primary-200 hover:bg-primary-50/40',
  },
  {
    href: '/account/addresses',
    icon: MapPin,
    label: 'Saved Addresses',
    sublabel: 'Manage delivery locations',
    accent: 'bg-secondary-50 text-secondary-400',
    border: 'border-secondary-100',
    hover: 'hover:border-secondary-200 hover:bg-secondary-50/40',
  },
  {
    href: '/account/wishlist',
    icon: Heart,
    label: 'My Wishlist',
    sublabel: 'Saved favorite products',
    accent: 'bg-primary-50 text-primary-400',
    border: 'border-primary-100',
    hover: 'hover:border-primary-200 hover:bg-primary-50/40',
  },
] as const;

const INFO_FIELDS = (name?: string | null, email?: string | null, role?: string) => [
  { icon: User,   label: 'Full Name',      value: name  || 'Not provided' },
  { icon: Mail,   label: 'Email Address',  value: email || 'Not provided' },
  { icon: Shield, label: 'Role Access',    value: role  || 'Customer', accent: true },
];

export default function ProfilePage() {
  const { data: session } = useSession();

  const userInitial = session?.user?.name
    ? session.user.name.charAt(0).toUpperCase()
    : 'U';

  const role = (session?.user as any)?.role || 'Customer';
  const fields = INFO_FIELDS(session?.user?.name, session?.user?.email, role);

  return (
    <div className='space-y-5 pb-8'>

      {/* ── Hero Banner ───────────────────────────────────────────── */}
      <div className='relative overflow-hidden rounded-3xl bg-linear-to-br from-primary-700 via-primary-600 to-primary-700 p-6 sm:p-8 text-white shadow-lg'>
        <div className='absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none' />
        <div className='absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-white/5 blur-2xl pointer-events-none' />

        <div className='relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6'>
          {/* Avatar */}
          <div className='relative shrink-0'>
            <div className='w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-secondary-300 text-primary-700 font-serif font-extrabold text-3xl sm:text-4xl flex items-center justify-center shadow-md border-4 border-white/20'>
              {userInitial}
            </div>
            <div className='absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-emerald-400 border-2 border-white flex items-center justify-center'>
              <span className='w-2 h-2 rounded-full bg-white' />
            </div>
          </div>

          {/* Identity text */}
          <div className='flex-1 space-y-2.5 text-center sm:text-left'>
            <div>
              <div className='flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1'>
                <h1 className='font-serif text-2xl sm:text-3xl font-bold tracking-tight'>
                  {session?.user?.name || 'Valued Member'}
                </h1>
                <span className='px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-secondary-200 text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-1'>
                  <Sparkles className='w-3 h-3' /> {role}
                </span>
              </div>
              <p className='text-primary-100 text-xs sm:text-sm flex items-center justify-center sm:justify-start gap-2 font-light'>
                <Mail className='w-3.5 h-3.5 text-secondary-300 shrink-0' />
                {session?.user?.email || 'user@example.com'}
              </p>
            </div>

            <div className='flex flex-wrap items-center justify-center sm:justify-start gap-2'>
              <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-[10px] font-bold uppercase tracking-wide'>
                <span className='w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse' />
                Active Member
              </span>
              <span className='inline-flex items-center gap-1 text-[10px] text-primary-200 font-medium'>
                <Star className='w-3 h-3 text-secondary-300' /> Verified Account
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Quick Links (3 cols) ───────────────────────────────────── */}
      <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
        {QUICK_LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`group bg-white p-4 rounded-2xl border ${link.border} shadow-xs ${link.hover} transition-all duration-200 flex items-center justify-between`}
            >
              <div className='flex items-center gap-3'>
                <div className={`w-10 h-10 rounded-xl ${link.accent} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-200`}>
                  <Icon className='w-4.5 h-4.5' />
                </div>
                <div>
                  <p className='font-bold text-gray-900 text-xs leading-tight'>{link.label}</p>
                  <p className='text-[10px] text-gray-400 font-medium mt-0.5'>{link.sublabel}</p>
                </div>
              </div>
              <ChevronRight className='w-4 h-4 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all shrink-0' />
            </Link>
          );
        })}
      </div>

      {/* ── Split Layout: Info (left) + Password (right) ──────────── */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>

        {/* Left — Personal Information */}
        <div className='bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden'>
          <div className='flex items-center gap-3 px-5 py-4 border-b border-gray-100 bg-gray-50/60'>
            <div className='w-8 h-8 rounded-xl bg-primary-50 flex items-center justify-center'>
              <User className='w-4 h-4 text-primary-500' />
            </div>
            <h2 className='font-serif text-sm font-bold text-gray-800'>Personal Information</h2>
          </div>

          <div className='divide-y divide-gray-50'>
            {fields.map(({ icon: Icon, label, value, accent }) => (
              <div key={label} className='flex items-center justify-between px-5 py-4'>
                <div>
                  <p className='text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5'>{label}</p>
                  <p className={`font-bold text-sm capitalize ${accent ? 'text-primary-600' : 'text-gray-800'}`}>
                    {value}
                  </p>
                </div>
                <Icon className='w-4 h-4 text-gray-300 shrink-0' />
              </div>
            ))}

            {/* Account Status row */}
            <div className='flex items-center justify-between px-5 py-4'>
              <div>
                <p className='text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5'>Account Status</p>
                <span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-[11px] font-bold'>
                  <span className='w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse' />
                  Active Member
                </span>
              </div>
              <Sparkles className='w-4 h-4 text-gray-300 shrink-0' />
            </div>
          </div>
        </div>

        {/* Right — Change Password */}
        <div className='bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden'>
          <div className='flex items-center gap-3 px-5 py-4 border-b border-gray-100 bg-gray-50/60'>
            <div className='w-8 h-8 rounded-xl bg-primary-50 flex items-center justify-center'>
              <Lock className='w-4 h-4 text-primary-500' />
            </div>
            <div>
              <h2 className='font-serif text-sm font-bold text-gray-800'>Change Password</h2>
              <p className='text-[10px] text-gray-400 font-medium'>Keep your account secure</p>
            </div>
          </div>
          <div className='px-5 py-5'>
            <ChangePasswordForm />
          </div>
        </div>

      </div>
    </div>
  );
}