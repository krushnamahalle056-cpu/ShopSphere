import formatPrice from "../../utils/formatPrice.js";

// "2026-12-28" -> "28 Dec"
const formatDay = (date) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
};

const SalesChart = ({ data }) => {
  const total = data.reduce((sum, day) => sum + day.revenue, 0);
  const max = Math.max(...data.map((day) => day.revenue), 1);
  const labelEvery = data.length > 10 ? 5 : 1; // a label for every 5th day on the 30 day chart

  if (total === 0) {
    return (
      <p className="py-12 text-center text-sm text-slate-500">
        No sales in this period yet.
      </p>
    );
  }

  return (
    <div>
      <div
        className="flex h-48 items-end gap-1 sm:gap-2"
        role="img"
        aria-label={`Sales for the last ${data.length} days. Total ${formatPrice(total)}.`}
      >
        {data.map((day, index) => (
          <div
            key={day.date}
            className="group flex h-full flex-1 flex-col justify-end"
            title={`${formatDay(day.date)}: ${formatPrice(day.revenue)} from ${day.orders} order${
              day.orders === 1 ? "" : "s"
            }`}
          >
            <div
              className={`w-full rounded-t group-hover:bg-brand-700 ${
                index === data.length - 1 ? "bg-brand-700" : "bg-brand-500"
              }`}
              style={{ height: `${Math.max((day.revenue / max) * 100, 1.5)}%` }}
            />
          </div>
        ))}
      </div>

      <div className="mt-2 flex gap-1 sm:gap-2" aria-hidden="true">
        {data.map((day, index) => (
          <span
            key={day.date}
            className="flex-1 whitespace-nowrap text-center text-[10px] text-slate-500 sm:text-xs"
          >
            {index % labelEvery === 0 ? formatDay(day.date) : ""}
          </span>
        ))}
      </div>

      <table className="sr-only">
        <caption>Sales per day</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Sales</th>
            <th scope="col">Orders</th>
          </tr>
        </thead>
        <tbody>
          {data.map((day) => (
            <tr key={day.date}>
              <td>{formatDay(day.date)}</td>
              <td>{formatPrice(day.revenue)}</td>
              <td>{day.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SalesChart;
