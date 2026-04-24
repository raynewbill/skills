import Link from 'next/link'
import { UserButton } from '@clerk/nextjs'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white sticky top-0 z-10">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-indigo-600 text-xl">✦</span>
          <span className="font-bold text-gray-900 text-lg">InnerArrow</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/session" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            New Session
          </Link>
          <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            History
          </Link>
          <UserButton afterSignOutUrl="/" />
        </div>
      </nav>
      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}
