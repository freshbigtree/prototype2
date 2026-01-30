import Link from 'next/link';

export default function Navigation() {
  return (
    <nav className="bg-gray-800 p-4">
      <div className="container mx-auto flex justify-between">
        <div className="flex space-x-4">
          <Link href="/" className="text-white hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium">홈</Link>
          <Link href="/practice" className="text-white hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium">문장 필사</Link>
          <Link href="/word-sprint" className="text-white hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium">단어 스프린트</Link>
          <Link href="/accuracy-practice" className="text-white hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium">정확도 우선</Link>
          <Link href="/stats" className="text-white hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium">통계</Link>
        </div>
      </div>
    </nav>
  );
}
