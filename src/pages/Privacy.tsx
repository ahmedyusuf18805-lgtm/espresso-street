import type { ReactNode } from 'react'
import { usePageMeta } from '../lib/meta'
import { COMPANY, CONTACT_EMAIL } from '../lib/data'
import { Intro } from '../components/Motion'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-steel-line py-8">
      <h2 className="text-[21px] font-semibold">{title}</h2>
      <div className="mt-3 space-y-3 text-[17px] leading-relaxed text-espresso-soft [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-espresso">{children}</div>
    </section>
  )
}

export default function Privacy() {
  usePageMeta('Privacy · Espresso St', 'How Espresso St uses the details you send us, and the anonymous visit counts this website keeps.', '/privacy')
  return (
    <div className="wrap max-w-[760px] py-12 sm:py-16 lg:py-20">
      <Intro>
        <h1 className="display text-[65px] sm:text-[81px]">Privacy</h1>
        <p className="lead mt-4">What we collect through this website, why, and what you can ask us to do with it. Last updated December 2026.</p>
      </Intro>

      <div className="mt-10">
        <Block title="Who we are">
          <p>
            This website is run by {COMPANY.name}, trading as Espresso St, a mobile coffee van based in Leicester. If you have any question
            about your data, email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="link text-espresso">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </Block>

        <Block title="When you send a booking request">
          <p>
            We collect your name, email address, phone number and the event details you give us (date, location, guest numbers, hours and
            any notes).
          </p>
          <p>
            We use them only to reply to you, send a quote and organise your booking. Our legal basis is that you asked us to, so we can take
            steps towards a contract with you. We don’t use them for marketing and we never sell them.
          </p>
          <p>
            We keep them for as long as we need to deal with your request and booking, and for as long as we have to keep business records
            for tax and accounting.
          </p>
        </Block>

        <Block title="Visit counts">
          <p>
            To see how the website is used, we count page visits. We record the page, which site sent you (for example instagram.com), and
            whether you’re on a phone, tablet or computer.
          </p>
          <p>
            We don’t use cookies or store anything on your device for this, and we don’t record your IP address, name or anything else that
            identifies you. If your browser sends a Do Not Track or Global Privacy Control signal, we don’t count your visit at all.
          </p>
        </Block>

        <Block title="Services we use">
          <ul className="space-y-1">
            <li>
              <strong>Supabase</strong> stores booking requests and visit counts, in London.
            </li>
            <li>
              <strong>Vercel</strong> hosts the website.
            </li>
            <li>
              <strong>Resend</strong> sends us an email when a booking request arrives.
            </li>
            <li>
              <strong>Google Maps</strong> only loads if you press Show map. Google’s own privacy policy then applies.
            </li>
          </ul>
        </Block>

        <Block title="Your rights">
          <p>
            You can ask us for a copy of the details we hold about you, ask us to correct them, or ask us to delete them. Email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="link text-espresso">
              {CONTACT_EMAIL}
            </a>{' '}
            and we’ll reply within one month.
          </p>
          <p>
            If you’re not happy with how we’ve handled your data, you can complain to the Information Commissioner’s Office at{' '}
            <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noreferrer" className="link text-espresso">
              ico.org.uk
            </a>
            .
          </p>
        </Block>
      </div>
    </div>
  )
}
