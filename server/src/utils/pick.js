// Copies only the allowed keys from an object (mass assignment protection)
const pick = (obj, keys) =>
  keys.reduce((result, key) => {
    if (obj && obj[key] !== undefined) result[key] = obj[key];
    return result;
  }, {});

export default pick;
