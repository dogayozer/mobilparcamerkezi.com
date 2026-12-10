import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getFaqBySlug, getAllFaqs } from '@/lib/markdown'
import { ArticleBody } from '@/components/ArticleBody'
import { parseBlocks, extractFaq, plainText } from '@/lib/markdownBlocks'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mobilparcamerkezi.com'

export const dynamicParams = false

export async function generateStaticParams() {
  const faqs = await getAllFaqs()
  return faqs.map((faq) => ({ slug: faq.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const faq = await getFaqBySlug((await params).slug)
  if (!faq) return { title: 'Bulunamadı | Mobil Parça Merkezi' }
  const url = `${SITE_URL}/bilgi-bankasi/${faq.slug}`
  const description = plainText(faq.content).substring(0, 160)
  return {
    title: `${faq.title} | Mobil Parça Merkezi`,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'article', title: faq.title, description, url },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const faq = await getFaqBySlug((await params).slug)
  if (!faq) notFound()

  const blocks = parseBlocks(faq.content)
  const questions = extractFaq(blocks)
  const url = `${SITE_URL}/bilgi-bankasi/${faq.slug}`
  const modified = faq.updated || faq.date
  const org = { '@type': 'Organization', name: 'Mobil Parça Merkezi', url: SITE_URL }
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: faq.title,
      description: plainText(faq.content),
      datePublished: faq.date,
      dateModified: modified,
      mainEntityOfPage: url,
      author: org,
      publisher: org,
    },
    ...(questions.length ? [{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: questions.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    }] : []),
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Link href="/bilgi-bankasi" className="text-sm font-semibold text-yellow-800 hover:underline">← Bilgi Bankası</Link>
      <article className="bg-white rounded-md border border-paper-2 p-6 md:p-10 mt-4">
        <h1 className="text-2xl md:text-3xl font-display font-extrabold text-ink mb-3 leading-snug">{faq.title}</h1>
        {modified && (
          <p className="text-sm text-ink-soft mb-6">
            Son güncelleme: <time dateTime={modified}>{new Date(modified).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</time>
          </p>
        )}
        <ArticleBody blocks={blocks} />
      </article>
    </div>
  )
}
