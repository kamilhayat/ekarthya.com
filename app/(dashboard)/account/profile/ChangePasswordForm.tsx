'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Eye, EyeOff, Lock, ShieldCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { changeUserPassword } from '@/server/actions/user.action';

interface FieldState {
  value: string;
  show: boolean;
}

export default function ChangePasswordForm() {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);

  const [current, setCurrent] = useState<FieldState>({ value: '', show: false });
  const [newPass, setNewPass] = useState<FieldState>({ value: '', show: false });
  const [confirm, setConfirm] = useState<FieldState>({ value: '', show: false });

  const strength = (() => {
    const p = newPass.value;
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  })();

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', 'bg-red-400', 'bg-amber-400', 'bg-primary-400', 'bg-emerald-500'][strength];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.email) return toast.error('Session expired. Please sign in again.');
    if (newPass.value !== confirm.value) return toast.error('New passwords do not match.');
    if (newPass.value.length < 8) return toast.error('Password must be at least 8 characters.');

    setIsLoading(true);
    try {
      const result = await changeUserPassword(session.user.email, current.value, newPass.value);
      if (result?.success) {
        toast.success('Password updated successfully!');
        setCurrent({ value: '', show: false });
        setNewPass({ value: '', show: false });
        setConfirm({ value: '', show: false });
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const PasswordField = ({
    label,
    field,
    setField,
    placeholder,
  }: {
    label: string;
    field: FieldState;
    setField: (v: FieldState) => void;
    placeholder: string;
  }) => (
    <div className='space-y-1.5'>
      <label className='text-[10px] font-bold text-gray-400 uppercase tracking-wider block'>
        {label}
      </label>
      <div className='relative'>
        <Lock className='absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 pointer-events-none' />
        <input
          type={field.show ? 'text' : 'password'}
          value={field.value}
          onChange={(e) => setField({ ...field, value: e.target.value })}
          placeholder={placeholder}
          required
          className='w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300 transition-all bg-white'
        />
        <button
          type='button'
          onClick={() => setField({ ...field, show: !field.show })}
          className='absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer'
        >
          {field.show ? <EyeOff className='w-4 h-4' /> : <Eye className='w-4 h-4' />}
        </button>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      <PasswordField
        label='Current Password'
        field={current}
        setField={setCurrent}
        placeholder='Enter your current password'
      />

      <PasswordField
        label='New Password'
        field={newPass}
        setField={setNewPass}
        placeholder='Min. 8 characters'
      />

      {/* Strength Indicator */}
      {newPass.value && (
        <div className='space-y-1'>
          <div className='flex gap-1'>
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? strengthColor : 'bg-gray-100'
                  }`}
              />
            ))}
          </div>
          <p className={`text-[10px] font-semibold ${['', 'text-red-500', 'text-amber-500', 'text-primary-500', 'text-emerald-600'][strength]}`}>
            {strengthLabel} password
          </p>
        </div>
      )}

      <PasswordField
        label='Confirm New Password'
        field={confirm}
        setField={setConfirm}
        placeholder='Re-enter new password'
      />

      {/* Match indicator */}
      {confirm.value && (
        <p className={`text-[10px] font-semibold ${newPass.value === confirm.value ? 'text-emerald-600' : 'text-red-500'}`}>
          {newPass.value === confirm.value ? '✓ Passwords match' : '✗ Passwords do not match'}
        </p>
      )}

      <button
        type='submit'
        disabled={isLoading || !current.value || !newPass.value || !confirm.value}
        className='w-full py-2.5 px-4 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs mt-2'
      >
        {isLoading ? (
          <Loader2 className='w-4 h-4 animate-spin' />
        ) : (
          <ShieldCheck className='w-4 h-4' />
        )}
        {isLoading ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  );
}
