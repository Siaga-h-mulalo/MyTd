# MyTertiary AI — setup notes

The feature is being developed on `feature/mytertiary-ai-assistant`. It is not deployed to the live website.

## What has been added
- A floating public chat interface in `ai-assistant.js`.
- A Firebase callable function in `functions/index.js`.
- OpenAI calls happen only on the server. The API key must never be placed in browser code.

## Prerequisites
- Firebase CLI installed and authenticated.
- Access to the `mytertiary-za` Firebase project.
- Billing enabled for Firebase Functions and an OpenAI API account with API billing configured.

## Configure and deploy
From the repository root:

```bash
npm install -g firebase-tools
firebase login
firebase use mytertiary-za
cd functions
npm install
cd ..
firebase functions:secrets:set OPENAI_API_KEY
firebase deploy --only functions
```

When prompted, paste the OpenAI API key into the terminal prompt. Do not commit the key to GitHub, paste it into website JavaScript, or share it in chat.

After deployment, test the callable function before publishing the website files. Public access should be protected with Firebase App Check and appropriate usage limits/budget alerts before production launch.

## Notes
- The assistant is intentionally read-only in this first version. It does not submit applications or modify Firestore records.
- It warns users to verify deadlines, admission requirements and funding rules with official institutions.
- The website frontend will need to be deployed from this feature branch (or merged through a reviewed pull request) before visitors can see the chat button.
