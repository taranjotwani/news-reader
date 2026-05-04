import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-black dark:to-zinc-900 px-4">
      <div className="w-full max-w-4xl">
        {/* Hero Section */}
        <div className="text-center py-20">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-zinc-900 dark:text-white mb-6">
            News Reader
          </h1>
          <p className="text-xl md:text-2xl text-zinc-600 dark:text-zinc-300 mb-8 max-w-2xl mx-auto">
            A modern platform for sharing and discovering news. Built with Next.js, AWS, and designed for scale.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              href="/login/register?role=reader"
              className="px-8 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors inline-block"
            >
              Register as Reader
            </Link>
            <Link
              href="/login/register?role=author"
              className="px-8 py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors inline-block"
            >
              Register as Author
            </Link>
            <Link
              href="/login"
              className="px-8 py-3 rounded-lg border-2 border-zinc-300 dark:border-zinc-600 text-zinc-900 dark:text-white font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors inline-block"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 gap-12 py-16 border-y border-zinc-200 dark:border-zinc-800">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">For Readers</h2>
            <ul className="space-y-3 text-zinc-700 dark:text-zinc-300">
              <li className="flex items-start">
                <span className="text-blue-600 mr-3 font-bold">✓</span>
                <span>Discover news from quality authors</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-3 font-bold">✓</span>
                <span>Clean, distraction-free interface</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-3 font-bold">✓</span>
                <span>Fast, reliable access to content</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-3 font-bold">✓</span>
                <span>Secure authentication with Cognito</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">For Authors</h2>
            <ul className="space-y-3 text-zinc-700 dark:text-zinc-300">
              <li className="flex items-start">
                <span className="text-emerald-600 mr-3 font-bold">✓</span>
                <span>Easy-to-use article submission</span>
              </li>
              <li className="flex items-start">
                <span className="text-emerald-600 mr-3 font-bold">✓</span>
                <span>Reach readers instantly</span>
              </li>
              <li className="flex items-start">
                <span className="text-emerald-600 mr-3 font-bold">✓</span>
                <span>Track your published articles</span>
              </li>
              <li className="flex items-start">
                <span className="text-emerald-600 mr-3 font-bold">✓</span>
                <span>Secure content management</span>
              </li>
            </ul>
          </div>
        </div>

        {/* System Design */}
        <div className="py-16 space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-4">Built on Proven Architecture</h2>
            <p className="text-zinc-700 dark:text-zinc-300 mb-6">
              Our platform uses a fan-out strategy optimized for news distribution:
            </p>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-zinc-800 p-6 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <h3 className="font-bold text-lg text-zinc-900 dark:text-white mb-3">Current: DynamoDB</h3>
                <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <li>✅ Simple, fast implementation</li>
                  <li>✅ Cost-effective at scale</li>
                  <li>✅ Reliable news storage</li>
                  <li>⚠️ Read-time fan-out model</li>
                </ul>
              </div>

              <div className="bg-white dark:bg-zinc-800 p-6 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <h3 className="font-bold text-lg text-zinc-900 dark:text-white mb-3">Future: PostgreSQL</h3>
                <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <li>✅ Write-time fan-out</li>
                  <li>✅ Materialized user feeds</li>
                  <li>✅ O(1) read latency</li>
                  <li>✅ Millions of users ready</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Tech Stack */}
        <div className="py-16 space-y-6 border-t border-zinc-200 dark:border-zinc-800">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Tech Stack</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: "Next.js", version: "16" },
              { name: "React", version: "19" },
              { name: "AWS Cognito", version: "Auth" },
              { name: "Lambda", version: "API" },
              { name: "DynamoDB", version: "DB" },
              { name: "Tailwind CSS", version: "Styling" },
              { name: "AWS Amplify", version: "Integration" },
              { name: "Postgres", version: "Soon™" },
            ].map((tech) => (
              <div
                key={tech.name}
                className="bg-white dark:bg-zinc-800 p-4 rounded-lg border border-zinc-200 dark:border-zinc-700 text-center"
              >
                <p className="font-semibold text-zinc-900 dark:text-white">{tech.name}</p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">{tech.version}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="py-12 text-center border-t border-zinc-200 dark:border-zinc-800">
          <p className="text-zinc-600 dark:text-zinc-400 mb-4">
            Ready to get started?
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-500">
            © 2026 News Reader. Built with Next.js and AWS.
          </p>
        </div>
      </div>
    </div>
  );
}
