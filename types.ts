export interface User {
  userId: number;
  username: string;
}

export interface Plan {
  id: string;
  name: string;
  media: string; // YouTube ID or image URL
  mediaType: "youtube" | "image";
  description?: string;
  options: { duration: string; price: number }[];
  telegramLink?: string;
  telegramText?: string;
}

export interface Order {
  id: string;
  userId: number;
  planName: string;
  price: number;
  duration: string;
  status: string;
  adminMessageOrKey?: string;
  utrId: string;
  accountName: string;
  phoneNumber: string;
  deviceType?: string;
  paymentScreenshot?: string;
  createdAt: string;
  username?: string; // from join in admin
}
