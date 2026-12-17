export default async function Home() {
  const response = await fetch(
    process.env.API_URL!,
    {
      cache: 'no-store',
    },
  );

  if (!response.ok) {
    throw new Error('Backend request failed');
  }

  const message = await response.text();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-bold">
        ANOTHER STAGE
      </h1>

      <p>AI-Native Entertainment Platform</p>

      <div className="rounded-lg border p-4">
        <p>Backend Response</p>
        <p className="text-green-500">
          {message}
        </p>
      </div>
    </main>
  );
}