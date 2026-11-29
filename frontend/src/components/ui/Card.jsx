

export function Card({ children, className = "" }) {
    return (
      <div className={`rounded-xl border border-gray-700 bg-white px-4 py-2 shadow-md ${className}`}>
        {children}
      </div>
    );
  }
  
  export function CardContent({ children, className = "" }) {
    return <div className={`mt-2 ${className}`}>{children}</div>;
  }
 