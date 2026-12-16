import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="grid min-h-[100vh] place-items-center bg-gray-100 px-6 py-24 sm:py-32 lg:px-8">
      <div className="rounded-md bg-white px-24 py-8 text-center shadow-md">
        <p className="text-brand-600 text-base font-semibold">404</p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-6 text-base leading-7 text-gray-600">
          Sorry, we couldn’t find the page you’re looking for.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <Link
            href="/"
            className="bg-brand focus-visible:outline-brand-600 hover:bg-brand-500 rounded-md px-3.5 py-2.5 text-sm font-semibold text-white no-underline shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Go back home
          </Link>
        </div>
      </div>
    </main>
  );
}
