import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import pick from "../utils/pick.js";

const MAX_ADDRESSES = 10;
const FIELDS = [
  "fullName",
  "phone",
  "street",
  "city",
  "state",
  "pincode",
  "country",
  "isDefault",
];

export const listAddresses = async (userId) => {
  const user = await User.findById(userId);
  return user.addresses;
};

export const addAddress = async (userId, body) => {
  const user = await User.findById(userId);
  if (user.addresses.length >= MAX_ADDRESSES) {
    throw new ApiError(400, `You can save up to ${MAX_ADDRESSES} addresses`);
  }

  const data = pick(body, FIELDS);
  // The first address is always the default one
  const makeDefault = data.isDefault === true || user.addresses.length === 0;
  if (makeDefault)
    user.addresses.forEach((address) => (address.isDefault = false));

  user.addresses.push({ ...data, isDefault: makeDefault });
  await user.save();
  return user.addresses;
};

export const updateAddress = async (userId, addressId, body) => {
  const user = await User.findById(userId);
  const address = user.addresses.id(addressId);
  if (!address) throw new ApiError(404, "Address not found");

  const data = pick(body, FIELDS);
  if (data.isDefault === true) {
    user.addresses.forEach((item) => (item.isDefault = false));
  } else {
    delete data.isDefault; // to change the default, make another address the default
  }

  address.set(data);
  await user.save();
  return user.addresses;
};

export const deleteAddress = async (userId, addressId) => {
  const user = await User.findById(userId);
  const address = user.addresses.id(addressId);
  if (!address) throw new ApiError(404, "Address not found");

  const wasDefault = address.isDefault;
  user.addresses.pull({ _id: addressId });
  if (wasDefault && user.addresses.length > 0)
    user.addresses[0].isDefault = true;

  await user.save();
  return user.addresses;
};
