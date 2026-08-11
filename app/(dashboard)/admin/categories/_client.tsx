'use client';

import { useState } from 'react';
import {
  FolderTree,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  CheckCircle2,
  XCircle,
  Package,
} from 'lucide-react';
import MasterTable, { Column } from '@/components/dashboard/table/MasterTable';
import MasterFilter from '@/components/dashboard/table/MasterFilter';
import HeadingBar from '@/components/dashboard/HeadingBar';
import Select from '@/components/ui/select';
import DeleteModal from '@/components/misc/DeleteModal';
import {
  useCategories,
  useUpdateCategory,
  useDeleteCategory,
  CategoryRecord,
} from '@/hooks/useCategories';
import { useTableParams } from '@/hooks/useTableParams';
import CategoryFormModal from './CategoryFormModal';

export default function AdminCategoriesClient() {
  const {
    searchQuery,
    dateFilter,
    page,
    limit,
    setParam,
    resetParams,
    isFiltered,
  } = useTableParams();

  // Server-side filtered & paginated categories
  const { data, isLoading } = useCategories({
    search: searchQuery,
    dateRange: dateFilter,
    page,
    limit,
  });

  const categories = data?.data || [];
  const totalCount = data?.totalCount || 0;
  const totalPages = data?.totalPages || 1;

  // React Query Mutations
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<CategoryRecord | null>(null);

  const openCreateModal = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const openEditModal = (category: CategoryRecord) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!deletingCategory) return;
    deleteCategoryMutation.mutate(deletingCategory._id, {
      onSuccess: () => setDeletingCategory(null),
    });
  };

  const toggleCategoryStatus = (category: CategoryRecord) => {
    updateCategoryMutation.mutate({
      id: category._id,
      data: { isActive: !category.isActive },
    });
  };

  const columns: Column<CategoryRecord>[] = [
    {
      header: 'Category Name',
      accessorKey: 'name',
      render: (row) => (
        <div className='flex items-center gap-3 min-w-44'>
          {row.image ? (
            <img
              src={row.image}
              alt={row.name}
              className='w-10 h-10 rounded-xl object-cover border border-secondary-200 shrink-0 shadow-2xs'
            />
          ) : (
            <div className='w-10 h-10 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center font-bold text-secondary-400 shrink-0 shadow-2xs'>
              <FolderTree className='w-5 h-5 text-secondary-400' />
            </div>
          )}
          <div className='min-w-0 space-y-0.5'>
            <p className='font-bold text-primary-700 text-xs truncate'>{row.name}</p>
            <span className='font-mono text-[10px] text-gray-400 block'>
              /{row.slug}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: 'Description',
      accessorKey: 'description',
      render: (row) => (
        <p className='text-gray-500 text-xs font-normal max-w-xs line-clamp-1 italic'>
          {row.description || 'No description provided.'}
        </p>
      ),
    },
    {
      header: 'Total Products',
      accessorKey: 'productsCount',
      align: 'center',
      render: (row) => (
        <span className='px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 text-xs font-bold font-mono inline-flex items-center gap-1.5'>
          <Package className='w-3.5 h-3.5 text-gray-400' />
          <span>{row.productsCount || 0} products</span>
        </span>
      ),
    },
    {
      header: 'Created Date',
      accessorKey: 'createdAt',
      render: (row) => {
        const dateStr = row.createdAt
          ? new Date(row.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
          : 'N/A';
        return (
          <span className='text-gray-500 font-medium flex items-center gap-1.5 text-xs'>
            <Calendar className='w-3.5 h-3.5 text-gray-400' />
            <span>{dateStr}</span>
          </span>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'isActive',
      align: 'center',
      render: (row) => (
        <button
          type='button'
          onClick={() => toggleCategoryStatus(row)}
          title='Click to toggle status'
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${row.isActive
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100'
              : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
            }`}
        >
          {row.isActive ? (
            <>
              <CheckCircle2 className='w-3.5 h-3.5 text-emerald-600' />
              <span>Active</span>
            </>
          ) : (
            <>
              <XCircle className='w-3.5 h-3.5 text-gray-400' />
              <span>Disabled</span>
            </>
          )}
        </button>
      ),
    },
  ];

  return (
    <div className='space-y-6'>
      <HeadingBar
        title='Product Categories'
        description='Organize your store products into structured floral & craft categories.'
        filterBar={
          <MasterFilter
            searchable
            searchQuery={searchQuery}
            searchPlaceholder='Search categories by name or slug...'
            onSearchChange={(q) => setParam('search', q)}
            showReset={isFiltered}
            onReset={resetParams}
            filters={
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
            }
            actions={
              <button
                type='button'
                onClick={openCreateModal}
                className='flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 text-xs font-bold transition-all cursor-pointer shadow-xs whitespace-nowrap'
              >
                <Plus className='w-4 h-4 text-secondary-300' />
                <span>Create Category</span>
              </button>
            }
          />
        }
      />

      <MasterTable<CategoryRecord>
        data={categories}
        columns={columns}
        keyExtractor={(row) => row._id}
        isLoading={isLoading}
        emptyMessage='No categories found. Click "Create Category" to add your first floral category.'
        selectable
        serverPagination={{
          currentPage: page,
          totalPages,
          totalRecords: totalCount,
          pageSize: limit,
          onPageChange: (newPage) => setParam('page', newPage),
          onPageSizeChange: (newLimit) => setParam('limit', newLimit),
        }}
        actions={(row) => (
          <div className='flex items-center gap-1.5'>
            <button
              type='button'
              onClick={() => openEditModal(row)}
              className='p-1.5 rounded-lg text-primary-700 bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer border border-gray-200/60 shadow-2xs'
              title='Edit Category'
            >
              <Edit2 className='w-3.5 h-3.5' />
            </button>
            <button
              type='button'
              onClick={() => setDeletingCategory(row)}
              className='p-1.5 rounded-lg text-red-600 bg-red-50 border border-red-100 hover:bg-red-100 transition-colors cursor-pointer shadow-2xs'
              title='Delete Category'
            >
              <Trash2 className='w-3.5 h-3.5' />
            </button>
          </div>
        )}
      />

      {/* Dedicated Category Form Modal Component */}
      <CategoryFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingCategory={editingCategory}
      />

      {/* Universal Reusable Delete Modal Component */}
      <DeleteModal
        isOpen={Boolean(deletingCategory)}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDeleteConfirm}
        title='Delete Category?'
        itemName={deletingCategory?.name}
        isLoading={deleteCategoryMutation.isPending}
      />
    </div>
  );
}
