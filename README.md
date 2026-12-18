# BlanketRun - Winter Relief Coordination (AWS Serverless)

[![Live App](https://img.shields.io/badge/Live%20Demo-AWS%20Amplify-0284c7?style=for-the-badge)](https://blanket-run-aws-qxrqm0.amplify.app)
[![AWS](https://img.shields.io/badge/AWS-ap--south--1-ff9900?style=for-the-badge)](https://aws.amazon.com/)
[![Hackathon](https://img.shields.io/badge/WeMakeDevs%20x%20AWS-Winter%20Hacks-6366f1?style=for-the-badge)](https://wemakedevs.org/aws/winter)

**BlanketRun** is a serverless winter relief platform built for **AWS x WeMakeDevs Winter Hacks (Dec 17-20)**. It connects blanket **Donors**, field **Volunteers**, and **Night Shelters** in real time?preventing duplicate donor calls, protecting home addresses until claimed, and syncing shelter stock live.

**Live URL:** https://blanket-run-aws-qxrqm0.amplify.app

## Problem & Solution
- **Double-Booking:** DynamoDB Conditional Expressions (`Attr('status').eq('AVAILABLE') & Attr('donorEmail').ne(actor_email)`) lock pickups atomically so two volunteers never claim the same bundle?and donors cannot claim their own listings.
- **Address & Phone Privacy:** Public boards show only general neighborhood areas. Exact address, GPS coordinates, 10-digit mobile number, and 4-digit Handoff PIN are sanitized in Lambda and revealed **only** to the donor and assigned volunteer.
- **Live GPS & Google Maps:** Browser Geolocation + OpenStreetMap reverse geocoding auto-fills pickup/shelter locations and provides 1-click Google Maps directions.
- **S3 Photo Proof:** Short-lived AWS Lambda Pre-Signed PUT URLs (`S3v4`) upload bundle photos directly from browser to Amazon S3.
- **Priority Shelters & Offline Auto-Backup:** Ranks shelters by urgency/shortfall, updates stock live on delivery, and caches data locally for offline resilience.

## Architecture
- **AWS Amplify:** Automated CI/CD hosting from GitHub `main` branch (`amplify.yml`)
- **AWS Lambda (`blanketRunAPI`):** Python 3.12 serverless API via Function URL (`ap-south-1`)
- **Amazon DynamoDB:** `BlanketPickups` & `ShelterNeeds` with atomic conditional locking
- **Amazon S3 (`blanket-run-media-971950499429`):** Direct browser photo uploads via pre-signed URLs
- **Amazon CloudWatch:** Live Lambda execution & API logs
- **Firebase Auth:** Google Sign-In & mandatory Email Verification (`sendEmailVerification`)

## Local Setup

    git clone https://github.com/Tasadduque2004/blanket-run-aws.git
    cd blanket-run-aws
    npm install
    npm run dev

## AI Tools Disclosure
AI coding assistance was used during development for UI layout iteration, debugging deployment commands, and documentation. All AWS services, architecture, and live workflows were deployed and verified on AWS.
