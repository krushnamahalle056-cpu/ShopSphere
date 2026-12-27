import asyncHandler from "../utils/asyncHandler.js";
import * as addressService from "../services/addressService.js";

export const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await addressService.listAddresses(req.user._id);
  res.status(200).json({ success: true, data: { addresses } });
});

export const addAddress = asyncHandler(async (req, res) => {
  const addresses = await addressService.addAddress(req.user._id, req.body);
  res
    .status(201)
    .json({ success: true, message: "Address added", data: { addresses } });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const addresses = await addressService.updateAddress(
    req.user._id,
    req.params.addressId,
    req.body,
  );
  res
    .status(200)
    .json({ success: true, message: "Address updated", data: { addresses } });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const addresses = await addressService.deleteAddress(
    req.user._id,
    req.params.addressId,
  );
  res
    .status(200)
    .json({ success: true, message: "Address deleted", data: { addresses } });
});
