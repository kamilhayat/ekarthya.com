'use client';

import ProductForm from '../../ProductForm';
import { useProduct } from '@/hooks/useProducts';

export interface AdminProductEditClientProps {
  productId: string;
}

export default function AdminProductEditClient({
  productId,
}: AdminProductEditClientProps) {
  const { data: product, isLoading } = useProduct(productId);

  if (isLoading) {
    return (
      <div className='p-12 text-center text-xs font-semibold text-gray-400 animate-pulse'>
        Loading Product Details...
      </div>
    );
  }

  return (
    <ProductForm
      isEditMode
      productId={productId}
      initialData={product}
    />
  );
}
