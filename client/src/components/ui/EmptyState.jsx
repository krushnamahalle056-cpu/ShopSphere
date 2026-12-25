const EmptyState = ({ icon: Icon, title, message, action }) => (
  <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
    {Icon && <Icon className="h-10 w-10 text-slate-300" aria-hidden="true" />}
    <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
    {message && <p className="max-w-md text-sm text-slate-500">{message}</p>}
    {action}
  </div>
);

export default EmptyState;
