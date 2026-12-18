# BlanketRun - Real-Time Winter Relief Coordination Platform

[![Live App](https://img.shields.io/badge/Live%20Demo-AWS%20Amplify-0284c7?style=for-the-badge&logo=amazonaws)](https://blanket-run-aws-qxrqm0.amplify.app)
[![AWS Region](https://img.shields.io/badge/AWS%20Region-ap--south--1%20(Mumbai)-ff9900?style=for-the-badge&logo=amazonaws)](https://aws.amazon.com/)
[![Serverless](https://img.shields.io/badge/Backend-AWS%20Lambda%20%2B%20DynamoDB-10b981?style=for-the-badge)](https://aws.amazon.com/lambda/)
[![Hackathon](https://img.shields.io/badge/WeMakeDevs%20x%20AWS-Winter%20Hacks-6366f1?style=for-the-badge)](https://wemakedevs.org/aws/winter)

**BlanketRun** is a serverless winter relief coordination platform built for **AWS x WeMakeDevs Winter Hacks (Dec 17-20)**. It connects warm blanket **Donors**, field **Volunteers**, and **Night Shelters** in real time?eliminating duplicate donor calls, protecting home addresses until pickup assignment, and keeping shelter inventory synchronized.

**Live Production App:** https://blanket-run-aws-qxrqm0.amplify.app

---

## Problem Statement

Winter blanket donation drives commonly break down due to three operational gaps:
1. **Volunteer Double-Booking:** Two volunteers call or travel to the same donor simultaneously due to uncoordinated spreadsheets.
2. **Address & Contact Privacy Risks:** Posting exact residential addresses and phone numbers publicly exposes donors to spam or safety risks.
3. **Stale Shelter Needs:** Volunteers arrive at night shelters whose blanket requirements changed mid-route.

---

## Key Features

- **Atomic Claim Locking:** DynamoDB Conditional Expressions (`Attr('status').eq('AVAILABLE') & Attr('donorEmail').ne(actor_email)`) prevent concurrent double-claims and block donors from claiming their own bundles. Includes a built-in **Test Concurrency Lock** tracer (`HTTP 200 OK` vs `HTTP 409 Conflict`).
- **Privacy-First Role Views:** Public boards show only general neighborhood areas. Exact addresses, GPS pins, 10-digit mobile numbers, and 4-digit Handoff PINs are sanitized in Lambda and revealed **only** to the donor and assigned volunteer.
- **Live GPS & Google Maps Routing:** One-click browser Geolocation + OpenStreetMap Nominatim reverse geocoding auto-fills locations and unlocks direct Google Maps pins and `tel:` call links.
- **Direct-to-S3 Bundle Photo Proof:** Uses short-lived AWS Lambda Pre-Signed `PUT` URLs (`S3v4`) so photos upload straight from the browser to Amazon S3.
- **Priority Shelter Matching & Offline Auto-Backup:** Ranks shelters by remaining shortfall (`[PRIORITY]`), updates progress bars live on delivery, and caches data locally for offline resilience.

---

## System Architecture

    +-------------------------------------------------------------------+
    |               React + Vite + Tailwind Frontend                    |
    |              Hosted & Auto-Deployed via AWS Amplify               |
    +---------------+-----------------------------------+---------------+
                    |                                   |
                    | Auth (Google / Verified Email)    | Direct Photo PUT
                    v                                   | (Pre-Signed URL)
       +-------------------------+                      v
       | Firebase Authentication |        +-----------------------------+
       +-------------------------+        |   Amazon S3 (ap-south-1)    |
                                          | blanket-run-media-971950499429
                                          +-----------------------------+
                    |
                    | HTTPS JSON API (GET / POST)
                    v
    +-------------------------------------------------------------------+
    |           AWS Lambda Function URL (blanketRunAPI)                 |
    |     Python 3.12 | S3v4 Signer | Privacy Sanitizer | Validation    |
    +---------------+-----------------------------------+---------------+
                    |                                   |
                    | Conditional Writes & Queries      | Execution Logs
                    v                                   v
    +-----------------------------------+  +----------------------------+
    |   Amazon DynamoDB (ap-south-1)    |  |     Amazon CloudWatch      |
    | - BlanketPickups (Atomic Locks)   |  |  /aws/lambda/blanketRunAPI |
    | - ShelterNeeds (Live Inventory)   |  +----------------------------+
    +-----------------------------------+

---

## AWS Services Breakdown

| Service | Resource Name | Purpose |
| :--- | :--- | :--- |
| **AWS Amplify** | `blanket-run-aws` | Continuous CI/CD build & HTTPS hosting from GitHub `main` branch (`amplify.yml`) |
| **AWS Lambda** | `blanketRunAPI` | Python 3.12 serverless REST API via Function URL (`ap-south-1`) |
| **Amazon DynamoDB** | `BlanketPickups`, `ShelterNeeds` | Serverless NoSQL storage with `ConditionExpression` atomic locking & live stock sync |
| **Amazon S3** | `blanket-run-media-971950499429` | Direct browser media uploads via 300s Pre-Signed `PUT` URLs with CORS |
| **AWS IAM** | `BlanketRunLambdaRole` | Execution role for Lambda, DynamoDB, S3, and CloudWatch |
| **Amazon CloudWatch** | `/aws/lambda/blanketRunAPI` | Real-time API monitoring and request logs |

---

## Project Structure

    blanket-run-aws/
    |-- amplify.yml                 # AWS Amplify CI/CD build configuration
    |-- index.html                  # App entry & typography
    |-- package.json                # React, Vite, Firebase, Lucide dependencies
    |-- backend/
    |   |-- lambda_function.py      # Python 3.12 AWS Lambda handler
    |-- src/
        |-- main.jsx                # React root mount
        |-- firebase.js             # Firebase client initialization
        |-- App.jsx                 # Landing page, Auth gates, Role-aware Workspace & Settings

---

## Local Development Setup

    git clone https://github.com/Tasadduque2004/blanket-run-aws.git
    cd blanket-run-aws
    npm install
    npm run dev

---

## AI Tools Disclosure

Per hackathon guidelines, AI coding assistance was used during development for UI layout iteration, debugging deployment commands, and documentation. All architecture decisions, AWS deployments, and live tests were performed and verified on AWS.
