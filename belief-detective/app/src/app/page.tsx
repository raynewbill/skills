import Link from 'next/link'
import { SignedIn, SignedOut, SignInButton, SignUpButton } from '@clerk/nextjs'

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white">
        <div className="flex items-center gap-2">
          <span className="text-indigo-600 text-xl">✦</span>
          <span className="font-bold text-gray-900 text-lg">InnerArrow</span>
        </div>
        <div className="flex items-center gap-3">
          <SignedOut>
            <SignInButton mode="modal">
              <button className="text-sm text-gray-600 hover:text-gray-900 font-medium px-4 py-2">
                Sign in
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 transition-colors">
                Get started free
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <Link
              href="/dashboard"
              className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
            >
              Go to Dashboard →
            </Link>
          </SignedIn>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="text-6xl mb-6">✦</div>
        <h1 className="text-5xl font-bold text-gray-900 mb-4 max-w-2xl leading-tight">
          Trace every feeling to its source
        </h1>
        <p className="text-xl text-gray-500 mb-8 max-w-lg">
          InnerArrow helps you discover the core belief driving your emotions — through a gentle,
          guided detective session.
        </p>
        <SignedOut>
          <SignUpButton mode="modal">
            <button className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-semibold text-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100">
              Start free — no card needed
            </button>
          </SignUpButton>
        </SignedOut>
        <SignedIn>
          <Link
            href="/session"
            className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-semibold text-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
          >
            Begin a session →
          </Link>
        </SignedIn>
        <p className="text-sm text-gray-400 mt-4">3 sessions free per month. No credit card required.</p>

        {/* How it works */}
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-4 gap-6 max-w-3xl w-full text-left">
          {[
            { icon: '💬', step: '1', title: 'Share a feeling', body: "Describe any emotion you're experiencing right now." },
            { icon: '🔍', step: '2', title: 'Follow the arrow', body: 'InnerArrow asks one question at a time to trace deeper.' },
            { icon: '💡', step: '3', title: 'Find the belief', body: 'Discover the core belief pattern underneath.' },
            { icon: '📓', step: '4', title: 'Journal it', body: 'Save your insight and track patterns over time.' },
          ].map((item) => (
            <div key={item.step} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="text-2xl mb-3">{item.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
              <p className="text-sm text-gray-500">{item.body}</p>
            </div>
          ))}
        </div>

        {/* Pricing */}
        <div className="mt-20 max-w-3xl w-full">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Simple pricing</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { name: 'Free', price: '$0', period: '', features: ['3 sessions/month', 'Core belief detection', 'Journal entries'], cta: 'Get started', highlight: false },
              { name: 'Premium', price: '$9.99', period: '/month', features: ['Unlimited sessions', 'Belief pattern tracking', 'Full history', 'Priority support'], cta: 'Start Premium', highlight: true },
              { name: 'Lifetime', price: '$49.99', period: ' one-time', features: ['Everything in Premium', 'Pay once, use forever', 'All future features'], cta: 'Get Lifetime', highlight: false },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 border ${plan.highlight ? 'border-indigo-300 bg-indigo-50 shadow-lg shadow-indigo-100' : 'border-gray-200 bg-white'}`}
              >
                <h3 className={`font-bold text-lg mb-1 ${plan.highlight ? 'text-indigo-700' : 'text-gray-900'}`}>{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-500 text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="text-sm text-gray-600 flex items-center gap-2">
                      <span className="text-indigo-500">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <SignUpButton mode="modal">
                  <button className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors ${plan.highlight ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                    {plan.cta}
                  </button>
                </SignUpButton>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-gray-400 border-t border-gray-100">
        <p>InnerArrow is a self-reflection tool, not a substitute for professional mental health care.</p>
        <p className="mt-1">© {new Date().getFullYear()} InnerArrow</p>
      </footer>
    </div>
  )
}
