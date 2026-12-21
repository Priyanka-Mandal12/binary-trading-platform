import { LoaderCircle } from 'lucide-react';

function Loader({ size = 'md', text = '', fullScreen = false, className = '' }) {
  const sizes = {
    sm: 16,
    md: 24,
    lg: 36,
    xl: 48,
  };

  const loader = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <LoaderCircle size={sizes[size] || sizes.md} className="animate-spin text-blue-500" />

      {text && <p className="text-sm text-gray-400">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0e14]">
        {loader}
      </div>
    );
  }

  return loader;
}

export default Loader;
