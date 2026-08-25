export default function Card({ children, className = '', padded = true }) {
  return (
    <div className={`rounded-xl2 border border-line bg-surface shadow-panel ${padded ? 'p-5' : ''} ${className}`}>
      {children}
    </div>
  );
}
