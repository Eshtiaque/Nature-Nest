export type TDeliverySetting = {
  insideDistrictName: string;   // টার্গেট জেলার নাম (যেমন: Dhaka)
  insideDistrictPrice: number;  // ওই জেলার জন্য ডেলিভারি চার্জ
  outsideDistrictPrice: number; // বাকি সব জেলার জন্য ডেলিভারি চার্জ
};