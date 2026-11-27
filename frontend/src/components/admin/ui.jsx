// Small shared pieces for the admin pages
export const Th = ({ children, className = "" }) => (
  <th className={`whitespace-nowrap px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 ${className}`}>{children}</th>
);
export const Td = ({ children, className = "" }) => <td className={`px-3 py-3 align-middle text-sm ${className}`}>{children}</td>;

export const TableWrap = ({ children }) => (
  <div className="overflow-x-auto border border-gray-200">
    <table className="min-w-full divide-y divide-gray-200">{children}</table>
  </div>
);

export const PageTitle = ({ title, children }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
    <h1 className="font-serif text-3xl">{title}</h1>
    {children}
  </div>
);

export const selectCls = "border border-gray-300 bg-white px-2 py-1 text-sm outline-none focus:border-gold disabled:bg-gray-50 disabled:text-gray-400";
