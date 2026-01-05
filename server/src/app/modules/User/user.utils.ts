import { User } from "./user.model";

// --- CUSTOMER ID LOGIC ---
export const findLastCustomerId = async () => {
  const lastCustomer = await User.findOne(
    { role: 'customer' },
    { id: 1, _id: 0 }
  )
    .sort({ createdAt: -1 })
    .lean();

  return lastCustomer?.id ? (lastCustomer.id as string) : undefined;
};

export const generateCustomerId = async () => {
  let currentId = "0"; 
  const lastCustomerId = await findLastCustomerId();

  if (lastCustomerId) {
    currentId = lastCustomerId.substring(2); 
  }

  let incrementNum = Number(currentId) + 1;
  let finalId = `C-${incrementNum.toString().padStart(4, '0')}`;

  // --- ডুপ্লিকেট চেক লজিক ---
  // যদি এই আইডিটি অলরেডি অন্য কারো থাকে, তবে এটি সংখ্যা বাড়াতে থাকবে যতক্ষণ না ইউনিক আইডি পায়
  while (await User.findOne({ id: finalId })) {
    incrementNum++;
    finalId = `C-${incrementNum.toString().padStart(4, '0')}`;
  }

  return finalId;
};

// --- ADMIN ID LOGIC ---
export const findLastAdminId = async () => {
  const lastAdmin = await User.findOne(
    { role: 'admin' },
    { id: 1, _id: 0 }
  )
    .sort({ createdAt: -1 })
    .lean();

  return lastAdmin?.id ? (lastAdmin.id as string) : undefined;
};

export const generatedAdminId = async () => {
  let currentId = "0";
  const lastAdminId = await findLastAdminId();

  if (lastAdminId) {
    currentId = lastAdminId.substring(2);
  }

  let incrementNum = Number(currentId) + 1;
  let finalId = `A-${incrementNum.toString().padStart(4, '0')}`;

  // --- ডুপ্লিকেট চেক লজিক ---
  while (await User.findOne({ id: finalId })) {
    incrementNum++;
    finalId = `A-${incrementNum.toString().padStart(4, '0')}`;
  }

  return finalId;
};