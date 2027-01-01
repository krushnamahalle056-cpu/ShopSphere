const LOW_STOCK_THRESHOLD = 5; // same as the backend

const StockBadge = ({ stock }) => {
  if (stock === 0) {
    return (
      <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
        Out of stock
      </span>
    );
  }
  if (stock <= LOW_STOCK_THRESHOLD) {
    return (
      <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
        {stock} left
      </span>
    );
  }
  return <span className="font-medium text-slate-700">{stock}</span>;
};

export default StockBadge;
