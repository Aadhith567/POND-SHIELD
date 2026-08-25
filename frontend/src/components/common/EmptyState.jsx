export default function EmptyState({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      {Icon && (
        <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-teal-100 text-teal-700">
          <Icon size={22} />
        </div>
      )}
      <p className="font-medium text-ink">{title}</p>
      {subtitle && <p className="text-sm text-ink-faint mt-1 max-w-sm">{subtitle}</p>}
    </div>
  );
}
