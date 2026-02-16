export default function PrivacyPolicy() {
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
                            Privacy Policy
                        </h1>
                        <p className="text-muted-foreground mt-2">Last Updated: February 5, 2026</p>
                    </div>

                    <p className="text-foreground leading-relaxed">
                        Welcome to Alexor. We value your privacy and are committed to protecting your personal data. This Privacy Policy
                        explains how we collect, use, and safeguard your information when you use our AI calling platform and integrate
                        your Google Calendar.
                    </p>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground">1. Information We Collect</h2>
                        <p className="text-foreground leading-relaxed">
                            When you connect your Google Account to Alexor, we collect and process the following data:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-foreground ml-4">
                            <li><strong>Account Information:</strong> Your name and email address.</li>
                            <li><strong>Google Calendar Data:</strong> We access your calendar to read available meeting slots and create
                                new bookings on your behalf as directed by your AI agents.</li>
                        </ul>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground">2. How We Use Your Data</h2>
                        <p className="text-foreground leading-relaxed">
                            We use the data collected strictly for the following purposes:
                        </p>
                        <ul className="list-disc list-inside space-y-2 text-foreground ml-4">
                            <li>To identify available time slots for scheduling calls.</li>
                            <li>To book and manage appointments directly in your calendar.</li>
                            <li>To provide core service functionality for your AI agents.</li>
                        </ul>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground">3. Google API Limited Use Disclosure</h2>
                        <div className="bg-muted/50 border-l-4 border-primary p-4 italic">
                            <p className="text-foreground">
                                Alexor's use and transfer of information received from Google APIs to any other app will adhere to the{' '}
                                <a
                                    href="https://developers.google.com/terms/api-services-user-data-policy"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline"
                                >
                                    Google API Services User Data Policy
                                </a>
                                , including the Limited Use requirements.
                            </p>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground">4. Data Sharing and Disclosure</h2>
                        <p className="text-foreground leading-relaxed">
                            <strong>We do not share, sell, or trade your personal data or Google user data with any third parties.</strong>
                        </p>
                        <p className="text-foreground leading-relaxed">
                            Data is only transferred to third-party Large Language Model (LLM) providers (like OpenAI) for the sole purpose
                            of processing your specific voice agent instructions. This data is not used by those providers to train their
                            models.
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground">5. Data Storage and Security</h2>
                        <p className="text-foreground leading-relaxed">
                            Your Google OAuth tokens are stored using industry-standard AES-256 encryption. We implement robust security
                            measures to prevent unauthorized access, disclosure, or destruction of your data.
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground">6. User Control and Deletion</h2>
                        <p className="text-foreground leading-relaxed">
                            You may revoke Alexor's access to your Google Calendar at any time via your Alexor dashboard or through your{' '}
                            <a
                                href="https://myaccount.google.com/permissions"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                            >
                                Google Security Settings
                            </a>
                            . Upon request or account termination, we will delete all stored Google user data from our servers within 30 days.
                        </p>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-foreground">7. Contact Us</h2>
                        <p className="text-foreground leading-relaxed">
                            If you have any questions regarding this Privacy Policy, please contact us at:
                        </p>
                        <p className="text-foreground">
                            Email: <strong>hello@agentox.ai</strong> and <strong>reveorai@gmail.com</strong>
                            <br />
                            Website:{' '}
                            <a
                                href="https://yourdomain.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                            >
                                https://yourdomain.com
                            </a>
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
