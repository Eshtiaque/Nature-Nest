import { User } from "./user.model";

// --- CUSTOMER ID LOGIC ---
export const findLastCustomerId = async () => {
  const lastCustomer = await User.findOne(
    { role: 'customer' },
    { id: 1, _id: 0 }
  )
    .sort({ createdAt: -1 })
    .lean();

  return lastCustomer?.id ? lastCustomer.id : undefined;
};

export const generateCustomerId = async () => {
  let currentId = (0).toString(); // default 0000
  
  const lastCustomerId = await findLastCustomerId();

  if (lastCustomerId) {
    // যদি আইডি হয় "C-0001", তবে substring(2) দিলে পাওয়া যাবে "0001"
    // আর যদি কোন প্রিফিক্স না থাকে তবে substring দরকার নেই। 
    // আমি এখানে প্রিফিক্স 'C-' ধরে করছি যাতে আইডিগুলো আলাদা থাকে।
    currentId = lastCustomerId.substring(2); 
  }

  let incrementId = (Number(currentId) + 1).toString().padStart(4, '0');
  incrementId = `C-${incrementId}`; // Example: C-0001

  return incrementId;
};

// --- ADMIN ID LOGIC ---
export const findLastAdminId = async () => {
  const lastAdmin = await User.findOne(
    { role: 'admin' },
    { id: 1, _id: 0 }
  )
    .sort({ createdAt: -1 })
    .lean();

  // এখান থেকে শুধু আইডিটি রিটার্ন করুন, substring এখানে করার দরকার নেই
  return lastAdmin?.id ? lastAdmin.id : undefined;
};

export const generatedAdminId = async () => {
  let currentID = (0).toString();
  const lastAdminId = await findLastAdminId();

  if (lastAdminId) {
    // "A-0001" থেকে substring(2) করলে পাওয়া যাবে "0001"
    currentID = lastAdminId.substring(2);
  }

  let incrementId = (Number(currentID) + 1).toString().padStart(4, '0');
  incrementId = `A-${incrementId}`; // Example: A-0001

  return incrementId;
};