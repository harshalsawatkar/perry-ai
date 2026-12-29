import type { Metadata } from 'next'
import { AdminStudio } from '@/components/admin/admin-studio'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'PERRY AI — Video CMS',
  robots: { index: false, follow: false },
}

export default function AdminPage() {
  return <AdminStudio />
}
