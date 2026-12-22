import type { Metadata } from 'next'
import JsonLd from '@/components/JsonLd'
import Breadcrumb from '@/components/layout/Breadcrumb'
import { generatePageMetadata, generateBreadcrumbJsonLd } from '@/lib/metadata'
import { IDENTITY } from '@/data/identity'

export const metadata: Metadata = generatePageMetadata({
  title: 'Privacy Policy',
  description: 'How lawyer.id.vn handles personal data: the enquiry form, hosting on Cloudflare, Google Tag Manager and cookies, and your rights over your personal data.',
  path: '/privacy-policy',
})

const GTM_CONTAINER = 'GTM-N6BNVFH3'
const [headOffice] = IDENTITY.offices
const link = 'text-accent hover:underline'

// Wording: the November 2026 policy (24/11, form text dated 26/11/2026), which
// matches what the site actually runs (brand standard, section 9). Layout: the
// approved July 2026 page, unchanged.
export default function PrivacyPolicyPage() {
  const jsonLd = [
    generateBreadcrumbJsonLd([
      { name: 'Home', url: '/' },
      { name: 'Privacy Policy', url: '/privacy-policy' },
    ]),
  ]

  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="bg-primary pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-32 md:pb-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Privacy Policy' }]} />
          <div className="mt-8 max-w-3xl">
            <h1 className="text-4xl font-bold text-white md:text-5xl">Privacy Policy</h1>
            <p className="mt-4 text-white/60">Last updated: 26 November 2026</p>
          </div>
        </div>
      </section>

      <article className="py-10 sm:py-14 md:py-20">
        <div className="mx-auto max-w-3xl px-6 lg:px-8 prose prose-lg max-w-none">
          <div className="space-y-8 text-text-secondary leading-relaxed">
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-primary mt-0">1. Who Is Responsible</h2>
              <p>
                This website, lawyer.id.vn, is the professional profile of Vo Thien Hien, Managing Partner
                of {IDENTITY.firm}. {IDENTITY.firm} is responsible for the personal data processed through
                this website.
              </p>
              <p>
                <strong>{IDENTITY.firm}</strong><br />
                {headOffice.label}: {headOffice.lines.join(', ')}<br />
                Email: <a href={`mailto:${IDENTITY.email}`} className={link}>{IDENTITY.email}</a>
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-primary">2. Information We Collect</h2>
              <p>
                You can read this website without giving us any personal details. The only personal
                details the website asks you for are those in the enquiry form on the contact page; the
                technical data processed when a page loads is described under Hosting and Security and
                under Google Tag Manager and Cookies. The form asks for:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Contact information:</strong> your full name and email address (required), and your phone number and country or region (optional)</li>
                <li><strong>Matter information:</strong> the type of matter (optional) and your description of your situation (required)</li>
              </ul>
              <p>
                With each enquiry, the website also records the time it was sent, the address of the page
                from which it was sent, and the language and browser information that your browser sends
                with every request. Your IP address and email address are used in a one-way hashed form to
                limit repeated submissions; your IP address is not stored with your enquiry.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-primary">3. How We Use Your Information</h2>
              <p>We use the information in your enquiry to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Read and respond to your enquiry and assess whether and how we can assist</li>
                <li>Protect the enquiry form against automated and repeated submissions</li>
                <li>Comply with our legal and professional obligations</li>
              </ul>
              <p>We do not sell personal data and do not use enquiries for advertising.</p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-primary">4. How Enquiries Are Stored</h2>
              <p>
                Enquiries are stored in the website&apos;s own database on Cloudflare. They are read by
                authorised staff of {IDENTITY.firm} after signing in to the website&apos;s administration area.
              </p>
              <p>
                When an enquiry arrives, staff receive a notification email sent through Google&apos;s Gmail
                service. That email contains only a reference number and a sign-in link; it does not contain
                your name, contact details or the content of your enquiry.
              </p>
              <p>
                When the enquiry form is active, the contact page uses Cloudflare Turnstile, a service of
                Cloudflare, Inc., to check that the form is being sent by a person. To do so, your browser
                loads the Turnstile check from challenges.cloudflare.com, and Cloudflare processes technical
                information about your browser and device.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-primary">5. Confidentiality</h2>
              <p>
                Lawyers of {IDENTITY.firm} are bound by a professional duty to keep confidential the
                information they receive in their practice, including information sent through the enquiry
                form. Sending an enquiry does not by itself create a lawyer–client relationship.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-primary">6. Hosting and Security</h2>
              <p>
                This website is hosted on Cloudflare (Cloudflare Workers). Cloudflare processes your IP
                address and request data in order to serve and protect the website. Google and Cloudflare
                may process the technical data described in this policy on servers located outside Vietnam.
                We apply technical and
                organisational measures to protect personal data, including limiting access to enquiries to
                authorised staff who sign in.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-primary">7. Google Tag Manager and Cookies</h2>
              <p>
                This website uses Google Tag Manager (GTM), a service of Google LLC, to manage measurement
                and analytics tools in one place. When a page loads, your browser connects to Google&apos;s
                servers at www.googletagmanager.com to load the GTM code; Google may receive technical
                information such as your IP address, browser type and the address of the page you are
                viewing. GTM itself does not set cookies.
              </p>
              <p>
                As of the date of this policy, the website&apos;s GTM container ({GTM_CONTAINER}) does not
                activate any measurement or advertising tool. The website therefore records no visitor
                statistics and sets no analytics or advertising cookies. When {IDENTITY.firm} adds a
                measurement tool through GTM, such as Google Analytics, this policy will be updated to name
                the tool, the cookies it uses, their purpose and how long they are kept.
              </p>
              <p>
                The content of legal consultations, client files and confidential client information is
                never passed to GTM or to any measurement system.
              </p>
              <p>
                The public pages of this website set no cookies. Sign-in cookies are used only by staff in
                the website&apos;s administration area; visitors never receive them. You can block or delete
                cookies in your browser settings; the website keeps working.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-primary">8. How Long We Keep Data</h2>
              <p>
                We keep enquiries for as long as needed to respond to them and to meet our legal and
                professional obligations.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-primary">9. Your Rights</h2>
              <p>
                Under Vietnamese law on personal data protection, you have rights including the right to be
                informed about the processing of your personal data, to access it, to have it corrected or
                deleted, to withdraw your consent and to object to its processing; requests are handled in
                accordance with the law and a lawyer&apos;s professional obligations. To exercise these
                rights, contact us at <a href={`mailto:${IDENTITY.email}`} className={link}>{IDENTITY.email}</a>.
              </p>
              <p>
                If the data protection law of another country gives you further rights, you may send your
                request to <a href={`mailto:${IDENTITY.email}`} className={link}>{IDENTITY.email}</a>; we will consider it
                under the law that applies.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-primary">10. Contact</h2>
              <p>
                For questions about this privacy policy or your data, contact us at:
              </p>
              <p>
                <strong>Email:</strong> <a href={`mailto:${IDENTITY.email}`} className={link}>{IDENTITY.email}</a><br />
                <strong>Address:</strong> {IDENTITY.firm}, {headOffice.lines.join(', ')}
              </p>
            </section>
          </div>
        </div>
      </article>
    </>
  )
}
