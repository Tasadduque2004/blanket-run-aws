# BlanketRun - Winter Relief Coordination (AWS Serverless)

**Live App:** https://blanket-run-aws-qxrqm0.amplify.app  
**Built for:** AWS x WeMakeDevs Winter Hacks (Dec 17-20)

## Problem
Winter blanket donation drives suffer from volunteer double-booking (two volunteers calling the same donor) and shelter stock changing mid-route.

## Solution & AWS Architecture
- **AWS Amplify**: Permanent CI/CD hosting connected to GitHub `main` branch.
- **AWS Lambda (Python 3.12 + Function URL)**: Serverless API in `ap-south-1` handling donations, atomic claims, and shelter updates.
- **Amazon DynamoDB**: Two tables (`BlanketPickups` & `ShelterNeeds`) using **Conditional Expressions** (`Attr('status').eq('AVAILABLE')`) so concurrent volunteer claims never cause double-booking.
- **Amazon CloudWatch**: Live request & error monitoring.
- **Firebase Auth + Offline Backup**: Google/Email authentication, LocalStorage disaster-recovery cache, and 1-click JSON snapshot export.
