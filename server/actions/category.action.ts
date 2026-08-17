'use server';

import { revalidatePath } from 'next/cache';
import slugify from 'slugify';
import connectToDatabase from '@/server/mongoose';
import Category from '@/server/models/category.model';
import Product from '@/server/models/product.model';
import { categorySchema, CategoryFormData } from '@/server/schemas/category.schema';
import { buildMongoQuery, CommonFilterParams } from '@/lib/mongoQueryBuilder';
import {
  toPlainObject,
  handleServerError,
  AppError,
  StatusCodes,
} from '@/lib/actionHelpers';
import { requireAdmin } from '@/lib/requireAdmin';
import { PaginatedResponse } from '@/types/pagination';

export interface CategoryFilterParams extends CommonFilterParams {
  isActive?: string | boolean;
}

export async function createCategory(rawCategoryData: CategoryFormData) {
  try {
    await requireAdmin();
    const validatedData = categorySchema.parse(rawCategoryData);
    await connectToDatabase();

    const slug = slugify(validatedData.name, {
      lower: true,
      strict: true,
      trim: true,
    });

    const existingCategory = await Category.findOne({
      $or: [{ name: validatedData.name }, { slug }],
    });

    if (existingCategory) {
      throw new AppError(
        'Category with this name or slug already exists',
        StatusCodes.CONFLICT,
      );
    }

    const newCategory = await Category.create({
      ...validatedData,
      slug,
    });

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/categories');

    return toPlainObject(newCategory);
  } catch (error) {
    handleServerError(error, 'Failed to create category');
  }
}

export async function getAllCategories(
  filters?: CategoryFilterParams,
): Promise<PaginatedResponse<any>> {
  try {
    await connectToDatabase();

    const { query, page, limit, skip } = buildMongoQuery(filters, [
      'name',
      'slug',
      'description',
    ]);

    const totalCount = await Category.countDocuments(query);
    const categories = await Category.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Compute live product count for each category
    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const productsCount = await Product.countDocuments({ category: cat._id });
        return {
          ...toPlainObject(cat),
          productsCount,
        };
      }),
    );

    const totalPages = Math.ceil(totalCount / limit) || 1;

    return {
      data: categoriesWithCount,
      totalCount,
      totalPages,
      page,
      limit,
    };
  } catch (error) {
    handleServerError(error, 'Failed to fetch categories');
  }
}

export async function getCategoryById(idOrSlug: string) {
  try {
    await connectToDatabase();
    if (!idOrSlug) return null;

    let category = null;
    if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
      category = await Category.findById(idOrSlug);
    }
    if (!category) {
      category = await Category.findOne({
        $or: [{ slug: idOrSlug }, { _id: idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? idOrSlug : null }].filter(Boolean),
      });
    }

    if (!category) return null;
    return toPlainObject(category);
  } catch (error) {
    console.error('getCategoryById Error:', error);
    return null;
  }
}

export async function getCategoryBySlug(slug: string) {
  try {
    await connectToDatabase();
    if (!slug) return null;

    const category = await Category.findOne({
      $or: [{ slug }, { _id: slug.match(/^[0-9a-fA-F]{24}$/) ? slug : null }].filter(Boolean),
    });
    if (!category) return null;
    return toPlainObject(category);
  } catch (error) {
    console.error('getCategoryBySlug Error:', error);
    return null;
  }
}

export async function updateCategory(
  id: string,
  rawCategoryData: Partial<CategoryFormData>,
) {
  try {
    await requireAdmin();
    await connectToDatabase();

    const updateData: any = { ...rawCategoryData };
    if (updateData.name) {
      updateData.slug = slugify(updateData.name, {
        lower: true,
        strict: true,
        trim: true,
      });
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true },
    );

    if (!updatedCategory) {
      throw new AppError('Category not found', StatusCodes.NOT_FOUND);
    }

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/categories');
    revalidatePath(`/categories/${updatedCategory.slug || id}`);

    return toPlainObject(updatedCategory);
  } catch (error) {
    handleServerError(error, 'Failed to update category');
  }
}

export async function deleteCategory(id: string) {
  try {
    await requireAdmin();
    await connectToDatabase();
    const deletedCategory = await Category.findByIdAndDelete(id);
    if (!deletedCategory) {
      throw new AppError('Category not found', StatusCodes.NOT_FOUND);
    }

    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath('/categories');

    // Optional cleanup or orphan product update
    return toPlainObject(deletedCategory);
  } catch (error) {
    handleServerError(error, 'Failed to delete category');
  }
}
