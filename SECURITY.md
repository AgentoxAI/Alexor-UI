# Security Policy

## Supported Versions

We release patches for security vulnerabilities in the following versions:

| Version | Supported          |
| ------- | ------------------ |
| Latest  | :white_check_mark: |
| < Latest| :x:                |

## Reporting a Vulnerability

We take the security of Alexor-UI seriously. If you believe you have found a security vulnerability, please report it to us as described below.

### How to Report

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to: **hello@agentox.ai**

You should receive a response within 48 hours. If for some reason you do not, please follow up via email to ensure we received your original message.

### What to Include

Please include the following information in your report:

- Type of issue (e.g., buffer overflow, SQL injection, cross-site scripting, etc.)
- Full paths of source file(s) related to the manifestation of the issue
- The location of the affected source code (tag/branch/commit or direct URL)
- Any special configuration required to reproduce the issue
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the issue, including how an attacker might exploit it

This information will help us triage your report more quickly.

### Preferred Languages

We prefer all communications to be in English.

## Security Best Practices for Users

When deploying this application, please ensure you:

1. **Environment Variables**: Never commit `.env` files containing secrets to version control
2. **API Keys**: Store all API keys (Google OAuth, Twilio, OpenAI, etc.) in environment variables
3. **HTTPS**: Always use HTTPS in production environments
4. **Authentication**: Implement proper authentication and authorization
5. **Updates**: Keep dependencies up to date to patch known vulnerabilities
6. **Database**: Use strong passwords and restrict database access
7. **CORS**: Configure CORS properly to prevent unauthorized access

## Disclosure Policy

When we receive a security bug report, we will:

1. Confirm the problem and determine the affected versions
2. Audit code to find any similar problems
3. Prepare fixes for all supported versions
4. Release new security fix versions as soon as possible

## Comments on this Policy

If you have suggestions on how this process could be improved, please submit a pull request or open an issue.

## Attribution

This security policy is adapted from the [GitHub Security Policy template](https://github.com/github/.github/blob/master/SECURITY.md).
