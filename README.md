# NIRNAY — AI Tax Filing Companion

A multi-step, citizen-first Indian income-tax filing prototype designed for the Build What Moves India brief.

## What is included

- Landing / onboarding
- Mock sign-in
- Mock Form 16 / payslip upload
- AI-style document extraction screen
- Conversational tax interview
- Old vs new regime comparison
- Claim/evidence validation
- Mock document room
- Filing readiness screen
- Mock submission + acknowledgement
- Optional OpenAI Responses API route

## Run locally

Requirements: Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The demo works without an API key.

## Optional OpenAI integration

Create `.env.local`:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-5
```

Then:

```bash
npm run dev
```

The API route is `/api/ai`.

## Deploy

Recommended: Vercel.

```bash
npm install -g vercel
vercel --prod
```

Or push the folder to GitHub and import the repository into Vercel.

If using OpenAI in production, add `OPENAI_API_KEY` in the Vercel project's Environment Variables. Never put the key in browser-side code.

## Important prototype note

The tax engine in this demo is intentionally illustrative. It is NOT production tax software and should not be used for an actual ITR. Before production, replace `calcTax()` with a versioned deterministic rule engine tied to the applicable assessment year and verified official tax rules.

All sample documents, credentials, refund figures and government submission states are synthetic.
