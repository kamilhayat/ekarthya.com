export interface CouponDiscountInput {
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxDiscountAmount?: number;
}

export function calculateCouponDiscount(
  coupon: CouponDiscountInput,
  orderAmount: number,
): number {
  if (orderAmount <= 0) return 0;

  let discount = 0;

  if (coupon.discountType === 'fixed') {
    discount = coupon.discountValue;
  } else {
    discount = (orderAmount * coupon.discountValue) / 100;
    if (
      coupon.maxDiscountAmount !== undefined &&
      coupon.maxDiscountAmount !== null &&
      discount > coupon.maxDiscountAmount
    ) {
      discount = coupon.maxDiscountAmount;
    }
  }

  return Math.min(Math.round(discount), orderAmount);
}

export function formatCouponLabel(coupon: CouponDiscountInput): string {
  if (coupon.discountType === 'fixed') {
    return `₹${coupon.discountValue} OFF`;
  }
  return `${coupon.discountValue}% OFF`;
}
