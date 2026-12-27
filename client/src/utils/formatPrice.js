const formatters = {};

const getFormatter = (decimals) => {
  if (!formatters[decimals]) {
    formatters[decimals] = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }
  return formatters[decimals];
};

// formatPrice(2999.4) -> ₹2,999     formatPrice(2999.4, 2) -> ₹2,999.40
const formatPrice = (value, decimals = 0) =>
  getFormatter(decimals).format(value ?? 0);

export default formatPrice;
