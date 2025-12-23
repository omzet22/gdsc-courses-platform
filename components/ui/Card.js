/**
 * Modern Card Component
 * 
 * Reusable card with hover effects and variants
 */

export default function Card({
  children,
  className = '',
  hover = true,
  onClick,
  padding = 'p-6',
  ...props
}) {
  const baseClasses = 'bg-white rounded-xl shadow-md transition-all duration-300';
  const hoverClasses = hover ? 'hover:shadow-xl hover:-translate-y-1 cursor-pointer' : '';
  const clickClasses = onClick ? 'cursor-pointer' : '';

  return (
    <div
      onClick={onClick}
      className={`${baseClasses} ${hoverClasses} ${clickClasses} ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}





