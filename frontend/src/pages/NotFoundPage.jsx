import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b0e14] px-4 text-white">
      <h1 className="text-6xl font-bold text-blue-500">404</h1>

      <p className="mt-4 text-lg text-gray-300">Page not found</p>

      <Link
        to="/"
        className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-700"
      >
        Return to Trading
      </Link>
    </div>
  );
}

export default NotFoundPage;
