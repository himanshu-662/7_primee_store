export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export const FREE_SHIPPING_INR = 499;
export const SHIPPING_FEE_INR = 79;
