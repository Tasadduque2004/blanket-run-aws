# BlanketRun - AWS Winter Relief Coordination

Built for **AWS x WeMakeDevs Winter Hacks (Dec 17-20)**.

## Problem
Winter blanket donation drives often suffer from two volunteers calling the same donor and shelter stock changing mid-route.

## AWS Architecture
- **AWS Amplify**: Permanent CI/CD hosting connected to GitHub `main` branch.
- **AWS Lambda (Python 3.12 + Function URL)**: Serverless API handling pickup lifecycle and shelter sync.
- **Amazon DynamoDB**: Two tables (`BlanketPickups` & `ShelterNeeds`) using **Conditional Expressions** (`ConditionExpression=Attr('status').eq('AVAILABLE')`) for atomic concurrency locking.
- **Amazon CloudWatch**: Live request and error logs.
- **Firebase Auth**: Email/Password & Google Sign-In with instant Demo Backup mode.
