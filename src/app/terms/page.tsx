import type { Metadata } from 'next'
import Link from 'next/link'
import LegalShell, { LegalSection } from '@/components/LegalShell'

export const metadata: Metadata = {
  title: 'Terms of Service — PipeSketch Pro',
  description:
    'Terms for using PipeSketch Pro, including accounts, subscriptions, customer data, and field-use disclaimers.',
}

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Service">
      <LegalSection heading="Agreement to these terms">
        <p>
          These Terms of Service are a contract between you and PipeSketch Pro, operated by Debs AI Solutions / True
          Freedom Holdings, Kerrville, TX (&quot;PipeSketch Pro,&quot; &quot;we,&quot; &quot;us&quot;). They cover use
          of{' '}
          <a href="https://pipesketchpro.com" className="text-[#2E6DA4] font-bold hover:underline">
            https://pipesketchpro.com
          </a>{' '}
          and the PipeSketch Pro service.
        </p>
        <p>
          By visiting the site, creating an account, or starting a subscription, you agree to these terms and to our{' '}
          <Link href="/privacy" className="text-[#2E6DA4] font-bold hover:underline">
            Privacy Policy
          </Link>
          . If you use PipeSketch Pro for a company, you confirm that you have authority to bind that company. If you
          do not agree, do not use the service.
        </p>
      </LegalSection>

      <LegalSection heading="What PipeSketch Pro is">
        <p>
          PipeSketch Pro is a field tool for pipe isometric sketching. You can build sketches, generate a bill of
          materials, export a PDF, and keep jobs saved in the cloud so you can reopen them later. It is built for
          working trades such as plumbing, pipefitting, welding, and HVAC.
        </p>
        <p>
          It is a drawing and takeoff aid. It is not an engineering stamp, a code inspection, or a guarantee that a
          sketch is ready to build.
        </p>
      </LegalSection>

      <LegalSection heading="Your account">
        <p>
          You need an account to use the paid product. You agree to give a real email address you control, keep your
          password private, and tell us at{' '}
          <a href="mailto:debsaisolutions@gmail.com" className="text-[#2E6DA4] font-bold hover:underline">
            debsaisolutions@gmail.com
          </a>{' '}
          if you believe someone else is using your account. You are responsible for activity that happens under your
          login.
        </p>
      </LegalSection>

      <LegalSection heading="Acceptable use">
        <p>You agree not to:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Use the service to break the law or to infringe someone else&apos;s rights.</li>
          <li>Try to open another customer&apos;s account, jobs, or standards.</li>
          <li>Probe, scrape, overload, or disrupt the site or its infrastructure.</li>
          <li>Upload malware or use the service to send spam or other abusive content.</li>
          <li>Share your login so other people can avoid paying for their own subscription.</li>
          <li>Copy, resell, or reverse engineer the service except where the law expressly allows it.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="Subscriptions and billing">
        <p>
          Paid access is billed through Stripe. Pricing is shown at checkout before you pay, and the amount due is
          the price displayed there when you subscribe.
        </p>
        <p>
          Subscriptions renew automatically at the then-current price until you cancel. You can cancel anytime.
          Cancellation stops future renewals. Unless we close the account for a violation of these terms, you keep
          access through the period you have already paid for. We do not store your full card number on our servers.
          Stripe processes the payment.
        </p>
        <p>
          To cancel or ask a billing question, email{' '}
          <a href="mailto:debsaisolutions@gmail.com" className="text-[#2E6DA4] font-bold hover:underline">
            debsaisolutions@gmail.com
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection heading="Your data">
        <p>
          You own the job sketches, notes, saved takeoff standards, and bill-of-materials data you create in
          PipeSketch Pro. You give us a limited permission to host, store, back up, and display that data, and to
          generate drawings and PDFs from it, so we can provide the service. You confirm that you have the right to
          enter any customer names, job locations, and other details you save.
        </p>
      </LegalSection>

      <LegalSection heading="Our intellectual property">
        <p>
          PipeSketch Pro, including the software, site design, and the PipeSketch Pro name and branding, belongs to
          us or our licensors. A subscription gives you a limited, non-exclusive, non-transferable right to use the
          service while your account is in good standing. It does not transfer ownership of the software or the brand.
        </p>
      </LegalSection>

      <LegalSection heading="Third-party services">
        <p>PipeSketch Pro depends on other companies to run:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Supabase, for accounts and stored job, standard, and material data.</li>
          <li>Stripe, for checkout, payments, and subscription billing.</li>
          <li>Vercel, for hosting the website.</li>
        </ul>
        <p>
          Those services have their own terms. We are not responsible for an outage or change that comes from a
          third-party provider, though we will work to restore the service when we can.
        </p>
      </LegalSection>

      <LegalSection heading="Disclaimers">
        <p>
          PipeSketch Pro is provided as is and as available. Drawings, dimensions, and bills of materials come from
          the information you enter and from the calculations in the tool. You are responsible for verifying every
          drawing, measurement, and takeoff before you order materials or use them in the field. Do not treat an
          export as approved for construction until you have checked it.
        </p>
        <p>
          We disclaim warranties of merchantability, fitness for a particular purpose, and non-infringement, and we do
          not warrant that the service will be uninterrupted or error-free, to the fullest extent Texas law allows.
        </p>
      </LegalSection>

      <LegalSection heading="Limitation of liability">
        <p>
          To the fullest extent allowed by Texas law, PipeSketch Pro, Debs AI Solutions, and True Freedom Holdings are
          not liable for indirect, incidental, special, consequential, or lost-profit damages, including field rework,
          wasted material, or job delays that result from a sketch or takeoff you did not verify.
        </p>
        <p>
          Our total liability for any claim related to the service is limited to the amount you paid us for PipeSketch
          Pro during the three months before the claim. Some jurisdictions do not allow certain limits, so parts of
          this section may not apply to you. These limits do not apply where the law forbids them, including liability
          that cannot legally be limited.
        </p>
      </LegalSection>

      <LegalSection heading="Termination">
        <p>
          You may stop using PipeSketch Pro at any time and may cancel a subscription as described above. We may
          suspend or close an account if you break these terms, if we need to do so for security or legal reasons, or
          if payment fails and the subscription ends. When access ends, your right to use the service ends. Sections
          that by their nature should continue — including your data ownership, intellectual property, disclaimers,
          limitation of liability, and governing law — stay in effect.
        </p>
      </LegalSection>

      <LegalSection heading="Texas law">
        <p>
          These terms are governed by the laws of the State of Texas, without regard to conflict-of-law rules. Courts
          located in the State of Texas are the exclusive venue for disputes arising out of these terms or the
          service, except where applicable law requires otherwise.
        </p>
      </LegalSection>

      <LegalSection heading="Changes to these terms">
        <p>
          We may update these terms. When we do, we will post the new version on this page and change the effective
          date. If you keep using PipeSketch Pro after the update, you accept the revised terms. If you do not agree
          to a change, stop using the service and cancel your subscription.
        </p>
      </LegalSection>

      <LegalSection heading="Contact">
        <p>
          PipeSketch Pro
          <br />
          Operated by Debs AI Solutions / True Freedom Holdings
          <br />
          Kerrville, TX
        </p>
        <p>
          Email:{' '}
          <a href="mailto:debsaisolutions@gmail.com" className="text-[#2E6DA4] font-bold hover:underline">
            debsaisolutions@gmail.com
          </a>
        </p>
        <p>
          See also our{' '}
          <Link href="/privacy" className="text-[#2E6DA4] font-bold hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </LegalSection>
    </LegalShell>
  )
}
