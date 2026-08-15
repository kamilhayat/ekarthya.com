'use client';

import { useState } from 'react';
import { Shield, User, ShieldCheck, Mail, Calendar, MapPin, Trash2 } from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import Select from '@/components/ui/select';
import UserAvatar from '@/components/misc/UserAvatar';
import DeleteModal from '@/components/misc/DeleteModal';
import { useUsers, useUpdateUserRole, useDeleteUser, UserRecord } from '@/hooks/useUsers';
import { useTableParams } from '@/hooks/useTableParams';

export default function AdminUsersClient() {
  const {
    searchQuery,
    dateFilter,
    page,
    limit,
    getParam,
    setParam,
    resetParams,
    isFiltered,
  } = useTableParams();

  const roleFilter = getParam('role', 'all');

  // Server-side filtered & paginated users via React Query & Server Action
  const { data, isLoading } = useUsers({
    search: searchQuery,
    role: roleFilter,
    dateRange: dateFilter,
    page,
    limit,
  });

  const users = data?.data || [];
  const totalCount = data?.totalCount || 0;
  const totalPages = data?.totalPages || 1;

  const updateUserRoleMutation = useUpdateUserRole();
  const deleteUserMutation = useDeleteUser();

  const [userToDelete, setUserToDelete] = useState<UserRecord | null>(null);

  const handleRoleToggle = (user: UserRecord) => {
    const newRole = user.role === 'admin' ? 'customer' : 'admin';
    updateUserRoleMutation.mutate({ userId: user._id, newRole });
  };

  const handleDeleteConfirm = () => {
    if (!userToDelete) return;
    deleteUserMutation.mutate(userToDelete._id, {
      onSuccess: () => setUserToDelete(null),
    });
  };

  const columns: Column<UserRecord>[] = [
    {
      header: 'User Profile',
      accessorKey: 'name',
      render: (row) => {
        const isAdmin = row.role === 'admin';

        return (
          <div className='flex items-center gap-3 min-w-50'>
            <UserAvatar
              name={row.name}
              image={row.image}
              size='md'
              className='rounded-xl shadow-sm'
              fallbackClassName={
                isAdmin
                  ? 'rounded-xl bg-primary-600 text-secondary-300'
                  : 'rounded-xl bg-primary-100 text-secondary-400'
              }
            />
            <div className='min-w-0'>
              <p className='font-bold text-primary-700 truncate'>{row.name}</p>
              <p className='text-gray-400 text-[11px] font-medium truncate flex items-center gap-1'>
                <Mail className='w-3 h-3' /> {row.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      header: 'Role',
      accessorKey: 'role',
      render: (row) => {
        const isAdmin = row.role === 'admin';
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${isAdmin
                ? 'bg-primary-600 text-secondary-300'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
              }`}
          >
            {isAdmin ? (
              <ShieldCheck className='w-3.5 h-3.5 text-secondary-300' />
            ) : (
              <User className='w-3.5 h-3.5 text-emerald-600' />
            )}
            <span>{isAdmin ? 'Super Admin' : 'Customer'}</span>
          </span>
        );
      },
    },
    {
      header: 'Saved Addresses',
      align: 'center',
      render: (row) => {
        const count = row.addresses?.length || 0;
        return (
          <span className='inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 text-xs font-semibold'>
            <MapPin className='w-3 h-3 text-secondary-400' />
            <span>{count} Saved</span>
          </span>
        );
      },
    },
    {
      header: 'Joined Date',
      accessorKey: 'createdAt',
      render: (row) => {
        const dateStr = row.createdAt
          ? new Date(row.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
          : 'Aug 2026';
        return (
          <span className='text-gray-500 font-medium flex items-center gap-1.5'>
            <Calendar className='w-3.5 h-3.5 text-gray-400' />
            <span>{dateStr}</span>
          </span>
        );
      },
    },
  ];

  return (
    <div className='space-y-6'>
      <HeadingBar
        title='Users Management'
        description='Manage registered customer accounts, view saved address metrics, toggle administrator roles, or remove accounts.'
        filterBar={
          <MasterFilter
            searchable
            searchQuery={searchQuery}
            searchPlaceholder='Search by name, email...'
            onSearchChange={(q) => setParam('search', q)}
            showReset={isFiltered}
            onReset={resetParams}
            filters={
              <>
                <Select
                  icon={Shield}
                  value={roleFilter}
                  options={[
                    { label: 'All Roles', value: 'all' },
                    { label: 'Super Admin', value: 'admin' },
                    { label: 'Customer', value: 'customer' },
                  ]}
                  onChange={(val) => setParam('role', val)}
                />
                <Select
                  icon={Calendar}
                  value={dateFilter}
                  options={[
                    { label: 'All Time', value: 'all' },
                    { label: 'Today', value: 'today' },
                    { label: 'Last 7 Days', value: '7days' },
                    { label: 'Last 30 Days', value: '30days' },
                  ]}
                  onChange={(val) => setParam('dateRange', val)}
                />
              </>
            }
          />
        }
      />

      <MasterTable<UserRecord>
        data={users}
        columns={columns}
        keyExtractor={(row) => row._id}
        isLoading={isLoading}
        emptyMessage='No users found matching the selected criteria.'
        serverPagination={{
          currentPage: page,
          totalPages,
          totalRecords: totalCount,
          pageSize: limit,
          onPageChange: (newPage) => setParam('page', newPage),
          onPageSizeChange: (newLimit) => setParam('limit', newLimit),
        }}
        actions={(row) => (
          <div className='flex items-center gap-2'>
            <button
              type='button'
              disabled={updateUserRoleMutation.isPending}
              onClick={() => handleRoleToggle(row)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap disabled:opacity-50 ${row.role === 'admin'
                  ? 'bg-secondary-50 text-secondary-400 border border-secondary-200 hover:bg-secondary-400 hover:text-white'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                }`}
            >
              {row.role === 'admin' ? 'Demote to Customer' : 'Promote to Admin'}
            </button>

            <button
              type='button'
              onClick={() => setUserToDelete(row)}
              className='p-1.5 rounded-xl text-red-500 bg-red-50 hover:bg-red-100 border border-red-100 transition-colors cursor-pointer'
              title='Delete User'
            >
              <Trash2 className='w-4 h-4' />
            </button>
          </div>
        )}
      />

      <DeleteModal
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title='Delete User Account'
        itemName={userToDelete?.name || userToDelete?.email}
        isLoading={deleteUserMutation.isPending}
      />
    </div>
  );
}
