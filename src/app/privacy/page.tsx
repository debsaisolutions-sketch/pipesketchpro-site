import type { Metadata } from 'next'
import Link from 'next/link'
import LegalShell, { LegalSection } from '@/components/LegalShell'

export const metadata: Metadata = {
  title: 'Privacy Policy — PipeSketch Pro',
  description:
    'How PipeSketch Pro collects, uses, and stores account, job sketch, takeoff, and billing information.',
}

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy">
      <LegalSection heading="Who we are">
        <p>
          This policy describes how PipeSketch Pro at{' '}
          <a href="https://pipesketchpro.com" className="text-[#2E6DA4] font-bold hover:underline">
            https://pipesketchpro.com
          </a>{' '}
          handles information. PipeSketch Pro is operated by Debs AI Solutions / True Freedom Holdings, Kerrville, TX
          (&quot;PipeSketch Pro,&quot; &quot;we,&quot; &quot;us&quot;).
        </p>
        <p>
          PipeSketch Pro is a business tool for field pipe isometric sketching, bills of materials, PDF export, and
          cloud-saved jobs. Questions about this policy go to{' '}
          <a href="mailto:debsaisolutions@gmail.com" className="text-[#2E6DA4] font-bold hover:underline">
            debsaisolutions@gmail.com
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection heading="Information we collect">
        <p>We collect only what we need to run accounts, save your work, and process subscriptions.</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <span className="font-bold text-[#1a2f4a]">Account information.</span> The email address you use to log in,
            authentication records needed to sign you in, and basic account status. Passwords are handled by our
            authentication provider and are not stored in plain text on our application servers.
          </li>
          <li>
            <span className="font-bold text-[#1a2f4a]">Job sketches.</span> Job names, customer names, locations, dates,
            notes, pipe sizes, segments, fittings, and drawing settings you save.
          </li>
          <li>
            <span className="font-bold text-[#1a2f4a]">Saved takeoff standards.</span> The pipe sizes, materials, and
            fitting defaults you store so later sketches start from your standards.
          </li>
          <li>
            <span className="font-bold text-[#1a2f4a]">Bill-of-materials data.</span> Material lists generated from your
            sketches and any related takeoff details stored with a job.
          </li>
          <li>
            <span className="font-bold text-[#1a2f4a]">Payment and subscription data.</span> Subscription status and
            limited billing details processed through Stripe, such as a customer reference and the email tied to the
            purchase. We do not store full card numbers on our servers. Card details are handled by Stripe.
          </li>
          <li>
            <span className="font-bold text-[#1a2f4a]">Basic technical and usage data.</span> Information such as IP
            address, browser type, device type, and pages requested. We use this to deliver the site, keep sessions
            working, and diagnose errors or abuse.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="Where your data is stored">
        <p>
          Account records, job sketches, saved takeoff standards, and bill-of-materials data are stored in Supabase.
          The website is hosted on Vercel. Payments and subscriptions are processed by Stripe. Those providers process
          data so we can operate PipeSketch Pro. Their own privacy terms also apply to their services.
        </p>
      </LegalSection>

      <LegalSection heading="How we use information">
        <p>We use the information above to:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Create and secure your account and keep you signed in.</li>
          <li>Save, reopen, and export your jobs, standards, and material lists.</li>
          <li>Process subscriptions and confirm whether an account is paid.</li>
          <li>Operate, host, and troubleshoot the site.</li>
          <li>Respond when you contact us and handle deletion or support requests.</li>
          <li>Protect the service against misuse and meet legal obligations.</li>
        </ul>
        <p>We do not sell your personal information.</p>
      </LegalSection>

      <LegalSection heading="When we share information">
        <p>
          We share information with Supabase, Stripe, and Vercel so they can provide database, payment, and hosting
          services. We may also share information if the law requires it, or to protect the rights, safety, and
          security of our customers, our business, or the public. We do not give customer job data to other customers.
        </p>
      </LegalSection>

      <LegalSection heading="Data retention and account deletion">
        <p>
          We keep account information, job sketches, takeoff standards, and bill-of-materials data while your account
          is active and as needed to provide PipeSketch Pro. We may also keep limited records after that when we need
          them for security, dispute resolution, or legal and tax obligations — for example, subscription records
          related to payments processed by Stripe. Copies in routine backups may remain for a limited time before they
          are overwritten.
        </p>
        <p>
          You can ask us to delete your account and the personal information we control by emailing{' '}
          <a href="mailto:debsaisolutions@gmail.com" className="text-[#2E6DA4] font-bold hover:underline">
            debsaisolutions@gmail.com
          </a>
          . Include the email address on the account so we can find it. We will delete or anonymize that information
          unless we must keep a specific record for a legal reason described above.
        </p>
      </LegalSection>

      <LegalSection heading="Children's privacy">
        <p>
          PipeSketch Pro is a business tool for adults. It is intended for people 18 and older. We do not knowingly
          collect personal information from children. If you believe a child has given us personal information, email{' '}
          <a href="mailto:debsaisolutions@gmail.com" className="text-[#2E6DA4] font-bold hover:underline">
            debsaisolutions@gmail.com
          </a>{' '}
          and we will delete it.
        </p>
      </LegalSection>

      <LegalSection heading="Policy updates">
        <p>
          We may update this policy as the product or the law changes. When we do, we will post the new version on this
          page and change the effective date. The date at the top of this page is the current version.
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
          <Link href="/terms" className="text-[#2E6DA4] font-bold hover:underline">
            Terms of Service
          </Link>
          .
        </p>
      </LegalSection>
    </LegalShell>
  )
}
