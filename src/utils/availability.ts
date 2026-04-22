export interface DateRange {
  checkIn: string; // ISO format YYYY-MM-DD
  checkOut: string; // ISO format YYYY-MM-DD
}

/**
 * Checks if two date ranges overlap.
 * Assumes checkOut is morning, checkIn is afternoon, 
 * so checkOut === checkIn is allowed.
 */
export const hasOverlap = (range1: DateRange, range2: DateRange): boolean => {
  const start1 = new Date(range1.checkIn).getTime();
  const end1 = new Date(range1.checkOut).getTime();
  const start2 = new Date(range2.checkIn).getTime();
  const end2 = new Date(range2.checkOut).getTime();

  return start1 < end2 && end1 > start2;
};

/**
 * Checks if a proposed stay overlaps with any confirmed reservations.
 */
export const checkCabinAvailability = (
  cabinId: number,
  checkIn: string,
  checkOut: string,
  existingBookings: { cabinId: number, checkIn: string, checkOut: string, status: string }[]
): boolean => {
  if (!checkIn || !checkOut) return true;
  
  const proposed: DateRange = { checkIn, checkOut };

  const conflicts = existingBookings.filter(
    b => b.status === 'confirmed' && b.cabinId === cabinId
  );

  for (const conflict of conflicts) {
    if (hasOverlap(proposed, { checkIn: conflict.checkIn, checkOut: conflict.checkOut })) {
      return false; // Not available
    }
  }

  return true; // Available
};
