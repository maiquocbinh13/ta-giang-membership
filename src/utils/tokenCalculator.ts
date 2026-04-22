export interface TokenRulesConfig {
  weekdayStay: number;
  weekendStay: number;
  holidayStay: number;
  holidays: string[];
  services: Record<string, number>;
}

export const DEFAULT_HOLIDAYS = [
  '2026-04-30', '2026-05-01', '2026-09-02', '2026-12-31', '2027-01-01'
];

export const DEFAULT_RULES_CONFIG: TokenRulesConfig = {
  weekdayStay: 1,
  weekendStay: 2,
  holidayStay: 3,
  holidays: DEFAULT_HOLIDAYS,
  services: {
    'trekking': 4,
    'breakfast': 1,
    'dinner': 2,
    'afternoon-tea': 2,
    'bbq-dinner': 3,
  }
};

export const calculateStayTokens = (
  startDate: string, 
  endDate: string, 
  config: TokenRulesConfig
): number => {
  if (!startDate || !endDate) return 0;
  let total = 0;
  let current = new Date(startDate);
  const last = new Date(endDate);

  while (current < last) {
    const dateStr = current.toISOString().split('T')[0];
    const day = current.getDay(); // 0 = Sunday, 6 = Saturday

    if (config.holidays.includes(dateStr)) {
      total += config.holidayStay;
    } else if (day === 0 || day === 5 || day === 6) { // Fri, Sat, Sun
      total += config.weekendStay;
    } else {
      total += config.weekdayStay;
    }
    current.setDate(current.getDate() + 1);
  }
  return total;
};

export interface SelectedService {
  serviceId: string;
  quantity: number;
}

export const calculateTokenCost = (
  checkIn: string, 
  checkOut: string, 
  services: SelectedService[], 
  config: TokenRulesConfig
): number => {
  const stayCost = calculateStayTokens(checkIn, checkOut, config);
  const servicesCost = services.reduce((acc, item) => {
    const costPerToken = config.services[item.serviceId] || 0;
    return acc + costPerToken * item.quantity;
  }, 0);
  
  return stayCost + servicesCost;
};
