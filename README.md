# BlanketRun - Winter Relief Coordination (AWS Serverless)

**Live App:** https://blanket-run-aws-qxrqm0.amplify.app  
**Built for:** AWS x WeMakeDevs Winter Hacks (Dec 17-20)

## Problem
Winter blanket donation drives often fail due to two volunteers calling the same donor and night shelter stock changing mid-route.

## AWS Cloud Architecture (4 Core Services)
- **AWS Amplify**: Permanent CI/CD hosting connected to GitHub `main` branch.
- **AWS Lambda (Python 3.12 + Function URL)**: Serverless API in `ap-south-1` generating S3 pre-signed URLs, 4-digit handoff PINs, and atomic claim locks.
- **Amazon DynamoDB**: Conditional Expressions (`Attr('status').eq('AVAILABLE')`) across `BlanketPickups` & `ShelterNeeds` prevent duplicate claims and sync shelter inventory.
- **Amazon S3**: Direct browser-to-S3 donation photo proof uploads via short-lived Pre-Signed PUT URLs.
- **Amazon CloudWatch + Firebase Auth**: Live API monitoring, Google/Email login, and offline JSON snapshot backups.
