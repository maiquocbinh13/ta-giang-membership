
export interface Cabin {
  id: number;
  name: string;
  image: string;
  position: string;
  description: string;
}

export const CABINS: Cabin[] = [
  {"id": 1, "name": "Cabin 01: Whispering Pine", "image": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1000&auto=format&fit=crop", "position": "Khu A - Tầng mây", "description": "Tầm nhìn ôm trọn thung lũng thông xanh."},
  {"id": 2, "name": "Cabin 02: Mist Morning", "image": "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?q=80&w=1000&auto=format&fit=crop", "position": "Khu A - Tầng mây", "description": "Đón gió và sương sớm ban mai."},
  {"id": 3, "name": "Cabin 03: River Flow", "image": "https://images.unsplash.com/photo-1542332213-31f87348057f?q=80&w=1000&auto=format&fit=crop", "position": "Khu B - Suối nguồn", "description": "Nghe tiếng suối chảy róc rách suốt ngày đêm."}
];


export interface MembershipTier {
  id: number;
  name: string;
  price: string;
  stayNights: number;
  leaves: number;
  benefits: string[];
  color: string;
}

export interface Service {
  id: string;
  name: string;
  leaves: number;
  category: 'stay' | 'trekking' | 'dining';
  description: string;
}

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: 1,
    name: "Tier 1: Whispering Woods",
    price: "5,000,000 VNĐ",
    stayNights: 2,
    leaves: 10,
    benefits: ["2 Đêm nghỉ dưỡng", "Ăn sáng mỗi ngày", "Welcome drink"],
    color: "bg-retreat-leaf"
  },
  {
    id: 2,
    name: "Tier 2: Mountain Mist",
    price: "10,000,000 VNĐ",
    stayNights: 5,
    leaves: 25,
    benefits: ["5 Đêm nghỉ dưỡng", "Ăn sáng mỗi ngày", "1 Buổi Trekking miễn phí", "Ưu tiên check-in sớm"],
    color: "bg-retreat-earth"
  },
  {
    id: 3,
    name: "Tier 3: Golden Valley",
    price: "20,000,000 VNĐ",
    stayNights: 12,
    leaves: 60,
    benefits: ["12 Đêm nghỉ dưỡng", "Toàn bộ trải nghiệm ẩm thực", "2 Buổi Trekking", "Dịch vụ đưa đón sân bay"],
    color: "bg-retreat-forest"
  },
  {
    id: 4,
    name: "Tier 4: Celestial Peak",
    price: "50,000,000 VNĐ",
    stayNights: 30,
    leaves: 160,
    benefits: ["30 Đêm nghỉ dưỡng", "Đặc quyền VIP toàn hệ thống", "Trải nghiệm không giới hạn", "Quà tặng thượng lưu"],
    color: "bg-black"
  }
];

export const SERVICES: Service[] = [
  { id: 'trekking', name: 'Trekking Khám phá', leaves: 4, category: 'trekking', description: 'Hành trình chinh phục thiên nhiên Tà Giang' },
  { id: 'breakfast', name: 'Bữa sáng bản địa', leaves: 1, category: 'dining', description: 'Khởi đầu ngày mới với đặc sản địa phương' },
  { id: 'dinner', name: 'Bữa tối ấm cúng', leaves: 2, category: 'dining', description: 'Thưởng thức ẩm thực dưới ánh nến' },
  { id: 'afternoon-tea', name: 'Set Trà chiều', leaves: 2, category: 'dining', description: 'Thưởng trà và bánh ngọt giữa biển mây' },
  { id: 'bbq-dinner', name: 'BBQ Tối ngoài trời', leaves: 3, category: 'dining', description: 'Tiệc nướng sôi động bên bếp lửa hồng' },
];
