export default function TermsOfService() {
    return (
        <div className="min-h-screen bg-background">
            {/* Header with Logo */}
            <header className="border-b bg-card shadow-sm">
                <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-3">
                    <img
                        src="/alexor_logo_bg.png"
                        alt="Alexor Logo"
                        className="h-8 w-8 object-contain"
                    />
                    <h1 className="text-xl font-bold text-foreground">Alexor</h1>
                </div>
            </header>

            {/* Content */}
            <main className="max-w-4xl mx-auto px-6 py-12">
                <div className="space-y-8">
                    <div>
                        <h1 className="text-4xl font-bold text-foreground border-b-2 border-border pb-4">
                            Terms of Service
                        </h1>
                        <p className="text-muted-foreground mt-2">Last Updated: February 5, 2026</p>
                    </div>

                    <p className="text-foreground leading-relaxed">
                        By accessing or using the services provided by <strong>Agentox AI</strong> ("Alexor," "we," "us," or "our")
                        via{' '}
                        <a
                            href="https://yourdomain.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                        >
                            https://yourdomain.com
                        </a>
                        , you agree to be bound by these Terms of Service.
                    </p>

                    <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 rounded-md p-4">
                        <p className="font-bold text-yellow-900 dark:text-yellow-100">
                            PLEASE READ THE SECTION ON "AI LIMITATIONS" AND "CALLING COMPLIANCE" CAREFULLY, AS THEY GOVERN YOUR USE OF
                            AUTOMATED AGENTS.
                        </p>
                    </div>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground uppercase">1. Description of Service</h2>
                        <p className="text-foreground leading-relaxed">
                            Alexor provides an AI-driven platform for managing outbound and inbound voice calls, campaign automation, and CRM
                            integrations (including Google Calendar and Zoho CRM). The service includes AI agents that interact with humans
                            via voice.
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground uppercase">2. User Responsibilities & Legal Compliance</h2>
                        <p className="text-foreground leading-relaxed">
                            You are solely responsible for your use of the platform. You represent and warrant that:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-foreground ml-4">
                            <li>
                                You will comply with all applicable local, state, national, and international laws, including but not
                                limited to the <strong>Telephone Consumer Protection Act (TCPA)</strong> and <strong>GDPR</strong>.
                            </li>
                            <li>
                                You have obtained all necessary consents from individuals before initiating automated calls through Alexor.
                            </li>
                            <li>You will not use Alexor for illegal spoofing, harassment, or fraudulent activities.</li>
                        </ul>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground uppercase">3. AI Limitations & Disclaimers</h2>
                        <p className="text-foreground leading-relaxed">
                            Alexor uses Large Language Models (LLMs) to power voice interactions. You acknowledge that:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-foreground ml-4">
                            <li>AI outputs may occasionally contain errors, inaccuracies, or "hallucinations."</li>
                            <li>
                                Alexor is not liable for any misunderstandings or incorrect information provided by an AI agent during a
                                call.
                            </li>
                            <li>
                                You are responsible for reviewing and supervising the "System Prompts" and instructions given to your
                                agents.
                            </li>
                        </ul>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground uppercase">4. Integration with Third-Party Services</h2>
                        <p className="text-foreground leading-relaxed">
                            If you connect your Google Calendar or Zoho CRM to Alexor:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-foreground ml-4">
                            <li>
                                You grant Alexor permission to access, read, and write data to those accounts to perform the requested
                                actions (e.g., booking a meeting).
                            </li>
                            <li>
                                Your use of such services is also governed by the respective third-party terms (e.g., Google's Terms of
                                Service).
                            </li>
                        </ul>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground uppercase">5. Billing and Payments</h2>
                        <p className="text-foreground leading-relaxed">
                            Fees for Alexor are based on the subscription plan and usage (minutes/calls). Payments are non-refundable unless
                            otherwise stated. Failure to pay will result in immediate suspension of the service.
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground uppercase">6. Limitation of Liability</h2>
                        <p className="text-foreground leading-relaxed">
                            TO THE MAXIMUM EXTENT PERMITTED BY LAW, ALEXOR SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
                            DAMAGES ARISING FROM THE USE OF OUR AI AGENTS OR ANY TELECOMMUNICATIONS DISRUPTIONS.
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground uppercase">7. Governing Law</h2>
                        <p className="text-foreground leading-relaxed">
                            These terms shall be governed by and construed in accordance with the laws of <strong>Pakistan</strong>.
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground uppercase">8. Contact Information</h2>
                        <p className="text-foreground leading-relaxed">
                            For questions regarding these Terms, please contact <strong>hello@agentox.ai</strong> and{' '}
                            <strong>reveorai@gmail.com</strong>.
                        </p>
                    </section>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t bg-card mt-12">
                <div className="max-w-4xl mx-auto px-6 py-6 text-center text-sm text-muted-foreground">
                    <p>© 2026 Alexor by Agentox AI. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
