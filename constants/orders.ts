export const ORDER_STATUS_OPTIONS = [
  { label: 'Order Placed', value: 'Order Placed' },
  { label: 'Arranging', value: 'Arranging' },
  { label: 'Quality Inspected', value: 'Quality Inspected' },
  { label: 'Out for Delivery', value: 'Out for Delivery' },
  { label: 'Delivered', value: 'Delivered' },
  { label: 'Cancelled', value: 'Cancelled' },
];

export const ORDER_STATUS_TONE: Record<string, string> = {
  'Order Placed': 'bg-blue-50 text-blue-700 border-blue-100',
  Arranging: 'bg-violet-50 text-violet-700 border-violet-100',
  'Quality Inspected': 'bg-indigo-50 text-indigo-700 border-indigo-100',
  'Out for Delivery': 'bg-amber-50 text-amber-700 border-amber-100',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  Cancelled: 'bg-red-50 text-red-700 border-red-100',
};

export const ORDER_TRACKING_STEPS = [
  'Order Placed',
  'Arranging',
  'Quality Inspected',
  'Out for Delivery',
  'Delivered',
] as const;

export function getOrderStepIndex(status: string) {
  if (status === 'Cancelled') return -1;
  const index = ORDER_TRACKING_STEPS.indexOf(status as (typeof ORDER_TRACKING_STEPS)[number]);
  return index >= 0 ? index : 0;
}
