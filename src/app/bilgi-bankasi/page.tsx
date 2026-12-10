import Link from 'next/link'
import { getAllFaqs } from '@/lib/markdown'
import { plainText } from '@/lib/markdownBlocks'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mobilparcamerkezi.com'

export const metadata = {
  title: 'Bilgi Bankası: Şarj, Ekran ve Teknik Servis Rehberleri | Mobil Parça Merkezi',
  description: 'Hızlı şarj protokolleri, kablo seçimi, dokunmatik ve soket arızaları, parça test adımları: teknik servisler ve kullanıcılar için rehberler.',
  alternates: { canonical: `${SITE_URL}/bilgi-bankasi` },
}

export default async function KnowledgeBasePage() {
  const faqs = await getAllFaqs()

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl md:text-4xl font-display font-extrabold text-ink mb-3">Bilgi Bankası</h1>
      <p className="text-ink-soft mb-10">Teknik servisler ve kullanıcılar için şarj, ekran ve onarım rehberleri.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {faqs.map((faq) => (
          <Link key={faq.slug} href={`/bilgi-bankasi/${faq.slug}`} className="bg-white p-5 rounded-md border border-paper-2 hover:border-yellow-500 transition">
            <h2 className="text-lg font-bold text-ink mb-2">{faq.title}</h2>
            <p className="text-sm text-ink-soft line-clamp-3">{plainText(faq.content)}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
