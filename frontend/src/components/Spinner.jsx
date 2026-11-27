export default function Spinner({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20" role="status">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-gray-200 border-t-gold" />
      <span className="text-sm text-gray-500">{label}</span>
    </div>
  );
}
