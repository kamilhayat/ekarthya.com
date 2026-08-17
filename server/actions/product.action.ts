'use server';

import { revalidatePath } from 'next/cache';
import slugify from 'slugify';
import connectToDatabase from '@/server/mongoose';
import Product from '@/server/models/product.model';
import Category from '@/server/models/category.model';
import { productSchema, ProductFormData } from '@/server/schemas/product.schema';
import { buildMongoQuery, CommonFilterParams } from '@/lib/mongoQueryBuilder';
import { requireAdmin } from '@/lib/requireAdmin';
import {
  toPlainObject,
  handleServerError,
  AppError,
  StatusCodes,
} from '@/lib/actionHelpers';
import { PaginatedResponse } from '@/types/pagination';

export interface ProductFilterParams extends CommonFilterParams {
  category?: string;
  stockStatus?: 'in_stock' | 'out_of_stock' | 'all';
  isActive?: string | boolean;
}

export async function createProduct(rawProductData: ProductFormData) {
  try {
    await requireAdmin();
    const validatedData = productSchema.parse(rawProductData);
    await connectToDatabase();

    const slug = slugify(validatedData.slug || validatedData.title, {
      lower: true,
      strict: true,
      trim: true,
    });

    const existingProduct = await Product.findOne({
      $or: [{ sku: validatedData.sku.toUpperCase() }, { slug }],
    });

    if (existingProduct) {
      throw new AppError(
        'Product with this SKU or slug already exists',
        StatusCodes.CONFLICT,
      );
    }

    const newProduct = await Product.create({
      ...validatedData,
      sku: validatedData.sku.toUpperCase(),
      slug,
    });

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/categories');

    return toPlainObject(newProduct);
  } catch (error) {
    handleServerError(error, 'Failed to create product');
  }
}

export async function getAllProducts(
  filters?: ProductFilterParams,
): Promise<PaginatedResponse<any>> {
  try {
    await connectToDatabase();

    const { query, page, limit, skip } = buildMongoQuery(
      filters ? { ...filters, search: undefined } : filters,
      ['title', 'sku', 'slug', 'description'],
    );

    if (filters?.search && filters.search.trim()) {
      const searchRegex = new RegExp(filters.search.trim(), 'i');
      const orConditions: Record<string, unknown>[] = [
        { title: searchRegex },
        { sku: searchRegex },
        { slug: searchRegex },
        { description: searchRegex },
      ];

      const matchingCategories = await Category.find({ name: searchRegex })
        .select('_id')
        .lean();

      if (matchingCategories.length > 0) {
        orConditions.push({
          category: { $in: matchingCategories.map((cat) => cat._id) },
        });
      }

      query.$or = orConditions;
    }

    if (filters?.category && filters.category !== 'all') {
      if (filters.category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = filters.category;
      } else {
        const catObj = await Category.findOne({ slug: filters.category });
        if (catObj) {
          query.category = catObj._id;
        } else {
          query.category = filters.category;
        }
      }
    }

    if (filters?.stockStatus && filters.stockStatus !== 'all') {
      if (filters.stockStatus === 'in_stock') {
        query.stock = { $gt: 0 };
      } else if (filters.stockStatus === 'out_of_stock') {
        query.stock = { $lte: 0 };
      }
    }

    const totalCount = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalCount / limit) || 1;

    return {
      data: toPlainObject(products),
      totalCount,
      totalPages,
      page,
      limit,
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch products');
  }
}

export async function getProductById(id: string) {
  try {
    await connectToDatabase();
    const product = await Product.findOne({
      $or: [{ slug: id }, ...(id.match(/^[a-f\d]{24}$/i) ? [{ _id: id }] : [])],
    }).populate('category', 'name slug');
    if (!product) {
      throw new AppError('Product not found', StatusCodes.NOT_FOUND);
    }
    return toPlainObject(product);
  } catch (error) {
    handleServerError(error, 'Failed to fetch product details');
  }
}


export async function updateProduct(
  id: string,
  rawProductData: Partial<ProductFormData>,
) {
  try {
    await requireAdmin();
    await connectToDatabase();

    const updateData: any = { ...rawProductData };
    if (updateData.title || updateData.slug) {
      updateData.slug = slugify(updateData.slug || updateData.title, {
        lower: true,
        strict: true,
        trim: true,
      });
    }
    if (updateData.sku) {
      updateData.sku = updateData.sku.toUpperCase();
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate('category', 'name slug');

    if (!updatedProduct) {
      throw new AppError('Product not found', StatusCodes.NOT_FOUND);
    }

    revalidatePath('/');
    revalidatePath('/products');
    const catSlug = (updatedProduct.category as any)?.slug;
    if (catSlug) {
      revalidatePath(`/categories/${catSlug}`);
    }

    return toPlainObject(updatedProduct);
  } catch (error) {
    handleServerError(error, 'Failed to update product');
  }
}

export async function deleteProduct(id: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    const deletedProduct = await Product.findByIdAndDelete(id).populate('category', 'slug');
    if (!deletedProduct) {
      throw new AppError('Product not found', StatusCodes.NOT_FOUND);
    }

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/categories');
    if (deletedProduct.slug) {
      revalidatePath(`/products/${deletedProduct.slug}`);
    }

    return toPlainObject(deletedProduct);
  } catch (error) {
    handleServerError(error, 'Failed to delete product');
  }
}
