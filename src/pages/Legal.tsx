import React from 'react';

type Section = { heading: string; body: React.ReactNode };

function LegalShell({ title, subtitle, updated, sections }: { title: string; subtitle: string; updated: string; sections: Section[] }) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16 space-y-10">
      <div className="space-y-3">
        <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight">{title}</h1>
        <p className="text-slate-400 text-lg">{subtitle}</p>
        <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">Last updated: {updated}</p>
      </div>

      <div className="space-y-8">
        {sections.map((s) => (
          <section key={s.heading} className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 space-y-3">
            <h2 className="text-xl font-bold text-brand-sage">{s.heading}</h2>
            <div className="text-slate-400 leading-relaxed space-y-3">{s.body}</div>
          </section>
        ))}
      </div>

      <div className="p-8 rounded-3xl bg-brand-blue/10 border border-brand-blue/20 space-y-2">
        <p className="font-semibold text-brand-sage">Questions about this policy?</p>
        <p className="text-slate-300 text-sm">
          Contact Dwaraka Medical Agencies at{' '}
          <a href="mailto:k.naresh9619@gmail.com" className="text-brand-blue hover:underline">
            k.naresh9619@gmail.com
          </a>{' '}
          or call{' '}
          <a href="tel:9703731199" className="text-brand-blue hover:underline">
            9703731199
          </a>
          .
        </p>
      </div>
    </div>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalShell
      title="Privacy Policy"
      subtitle="How Dwaraka Medical Agencies collects, uses, and protects your information."
      updated="20 December 2026"
      sections={[
        {
          heading: '1. Information We Collect',
          body: (
            <>
              <p>When you use this website we may collect information you provide directly, including:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Account details — your name, email address, and encrypted password.</li>
                <li>Order details — the products you purchase, quantities, pricing, and shipping address.</li>
                <li>Contact submissions — your name, email address, and message when you use our contact form.</li>
              </ul>
              <p>We do not collect payment card numbers on our servers. Card and payment details are handled by our payment provider, Razorpay, under its own privacy terms.</p>
            </>
          ),
        },
        {
          heading: '2. How We Use Your Information',
          body: (
            <>
              <p>We use your information to:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Create and manage your account.</li>
                <li>Process and fulfil your orders, including sending order confirmations.</li>
                <li>Respond to inquiries submitted through the contact form.</li>
                <li>Improve the website, its products, and your experience.</li>
                <li>Comply with applicable legal and regulatory obligations.</li>
              </ul>
              <p>We do not sell your personal information to third parties.</p>
            </>
          ),
        },
        {
          heading: '3. Storage and Local Data',
          body: (
            <p>
              We use browser local storage to keep your session token and shopping cart on your device. This data stays on your device and can be cleared at any time through your browser settings.
            </p>
          ),
        },
        {
          heading: '4. Sharing With Third Parties',
          body: (
            <p>
              We share information only with service providers necessary to operate the website, such as our payment processor (Razorpay) and email delivery provider. These providers process your data on our behalf and are bound to protect it. We may also disclose information where required by law.
            </p>
          ),
        },
        {
          heading: '5. Data Security',
          body: (
            <p>
              We take reasonable administrative, technical, and physical measures to protect your information. Passwords are stored as secure hashes. No method of transmission over the internet is completely secure, and we cannot guarantee absolute security.
            </p>
          ),
        },
        {
          heading: '6. Your Rights',
          body: (
            <>
              <p>You may request access to, correction of, or deletion of your personal information at any time by contacting us using the details below. You may also stop using the website and delete your account at any time.</p>
            </>
          ),
        },
        {
          heading: '7. Contact',
          body: (
            <p>
              For any privacy-related request, contact Dwaraka Medical Agencies, Door No: 103-7-114, Beside Rajavolu AMG Hospital, Rajamahendravaram Rural, East Godavari, 533124. Email k.naresh9619@gmail.com or call 9703731199.
            </p>
          ),
        },
      ]}
    />
  );
}

export function TermsOfService() {
  return (
    <LegalShell
      title="Terms of Service"
      subtitle="The terms that govern your use of this website and purchases made through it."
      updated="20 December 2026"
      sections={[
        {
          heading: '1. Acceptance of Terms',
          body: (
            <p>
              By accessing or using this website, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please do not use the website.
            </p>
          ),
        },
        {
          heading: '2. Product Information',
          body: (
            <>
              <p>Products offered on this website are ophthalmic preparations sold through Dwaraka Medical Agencies, a medical distribution business.</p>
              <p>
                Product descriptions, pricing, and availability are provided for general information only and may change without notice. Product listings are not medical advice. Always read the label, follow the instructions, and consult a qualified healthcare professional before using any product, especially if you have an existing eye condition, wear contact lenses, are pregnant, or are taking other medication.
              </p>
            </>
          ),
        },
        {
          heading: '3. Orders and Pricing',
          body: (
            <>
              <p>All prices are shown in Indian Rupees (₹). A shipping fee may be applied at checkout and is displayed before you confirm your order.</p>
              <p>We reserve the right to refuse or cancel any order, including in cases of suspected fraud, pricing errors, or unavailability. If an order is cancelled after payment, we will issue a refund to the original payment method.</p>
            </>
          ),
        },
        {
          heading: '4. Payments',
          body: (
            <p>
              Payments are processed securely by Razorpay. By placing an order you agree to be charged the total shown at checkout. We do not store your full card details on our servers.
            </p>
          ),
        },
        {
          heading: '5. Shipping and Returns',
          body: (
            <p>
              Orders are dispatched from our location in Rajamahendravaram, Andhra Pradesh. Return and replacement requests should be made by contacting us. Returns of opened pharmaceutical products may be limited for safety and regulatory reasons, and will be handled on a case-by-case basis.
            </p>
          ),
        },
        {
          heading: '6. Accounts',
          body: (
            <p>
              You are responsible for keeping your account credentials confidential and for all activity that occurs under your account. You must provide accurate information when registering.
            </p>
          ),
        },
        {
          heading: '7. Intellectual Property',
          body: (
            <p>
              The content of this website, including text, graphics, logos, and the OcuNano brand, is owned by or licensed to Dwaraka Medical Agencies and may not be reproduced without permission, except for personal, non-commercial use.
            </p>
          ),
        },
        {
          heading: '8. Limitation of Liability',
          body: (
            <p>
              To the maximum extent permitted by law, Dwaraka Medical Agencies shall not be liable for any indirect, incidental, or consequential damages arising from your use of this website or the products purchased through it. Nothing in these terms limits liability that cannot be limited by law.
            </p>
          ),
        },
        {
          heading: '9. Governing Law',
          body: (
            <p>
              These terms are governed by the laws of India, and any disputes shall be subject to the jurisdiction of the courts of Rajamahendravaram, Andhra Pradesh.
            </p>
          ),
        },
      ]}
    />
  );
}

export function FdaCompliance() {
  return (
    <LegalShell
      title="FDA & Regulatory Compliance"
      subtitle="Our commitment to regulatory standards in the manufacturing and distribution of ophthalmic products."
      updated="20 December 2026"
      sections={[
        {
          heading: '1. Scope',
          body: (
            <p>
              This page describes the regulatory and quality framework under which the ophthalmic products sold through this website are manufactured and distributed. Dwaraka Medical Agencies is a medical distribution business based in Rajamahendravaram, Andhra Pradesh, India.
            </p>
          ),
        },
        {
          heading: '2. Manufacturing Standards',
          body: (
            <p>
              Products are sourced from manufacturers that follow Good Manufacturing Practices (GMP) and maintain sterile production environments appropriate for ophthalmic preparations. Sterile products are produced in controlled facilities with validated processes for filling, sealing, and quality control.
            </p>
          ),
        },
        {
          heading: '3. Quality Assurance',
          body: (
            <p>
              Each product batch is subject to quality control testing to verify identity, purity, sterility, and stability. Product labels include dosage and usage instructions, and should be read carefully before use.
            </p>
          ),
        },
        {
          heading: '4. Distribution and Storage',
          body: (
            <p>
              Products are stored and transported under conditions that maintain their efficacy and safety, and are handled only through our licensed distribution channel. We do not sell products that are expired or that have been compromised in storage.
            </p>
          ),
        },
        {
          heading: '5. Reporting',
          body: (
            <p>
              If you experience an adverse reaction or have a concern about a product, please contact us immediately using the details below so it can be documented and escalated to the relevant manufacturer and authorities.
            </p>
          ),
        },
        {
          heading: '6. Certification Details',
          body: (
            <p>
              Specific registration and certification details for individual products and manufacturers are available on request. Please contact Dwaraka Medical Agencies at k.naresh9619@gmail.com or call 9703731199, and our team will provide the relevant documentation.
            </p>
          ),
        },
      ]}
    />
  );
}
