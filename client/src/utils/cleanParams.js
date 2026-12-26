// Removes empty values so they are not sent to the API as "key="
const cleanParams = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) =>
        value !== "" &&
        value !== undefined &&
        value !== null &&
        value !== false,
    ),
  );

export default cleanParams;
