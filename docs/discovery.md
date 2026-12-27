# Dellivery NDR Agent — Discovery Note

## 1. Problem Overview

Dellivery supports approximately 2,000 D2C brands. Cash on Delivery (COD) shipments frequently experience Non-Delivery Reports (NDRs) when delivery attempts fail.

Failed deliveries increase Return-to-Origin (RTO) costs, create additional operational workload, and negatively affect customer experience.

The proposed AI-powered NDR Agent aims to automate customer communication, understand delivery failure reasons, and assist in resolving NDR cases through integration with the Transport Management System (TMS).

## 2. Target Users

### Primary Users

**Customers**

- Need to reschedule delivery.
- Want to correct their delivery address.
- Need help with online payment.
- Want to refuse or cancel delivery.

**Operations Team**

- Monitors open and unresolved NDR cases.
- Handles customer communication.
- Coordinates with delivery partners.
- Reviews cases requiring human intervention.

### Secondary Users

**D2C Brand Operations Teams**

- Monitor delivery performance.
- Track NDR resolution.
- Reduce RTO-related costs.

## 3. Existing NDR Process

The typical NDR resolution workflow:

1. Delivery executive attempts delivery.
2. Delivery attempt fails.
3. TMS records an NDR event with a failure reason.
4. Operations team reviews the NDR.
5. Customer is contacted for clarification.
6. Customer provides instructions.
7. Operations team updates the shipment or schedules another delivery attempt.
8. Shipment status is monitored until resolution.

### Key Challenges

- Manual customer communication.
- Delayed response to NDR events.
- Repetitive operational work.
- Language barriers.
- Incomplete customer information.
- Incorrect or duplicate shipment updates.
- Increased RTO risk.

## 4. Proposed Solution

Build an AI-powered conversational agent that integrates with the TMS and helps automate NDR resolution.

### Proposed Workflow

1. Retrieve open NDR records from TMS.
2. Identify the shipment and delivery failure reason.
3. Initiate customer communication.
4. Understand the customer's message using an AI intent classifier.
5. Ask follow-up questions when required.
6. Collect delivery preferences and necessary information.
7. Request customer confirmation before sensitive shipment actions.
8. Execute authorized TMS updates.
9. Maintain a conversation and shipment event history.
10. Escalate unresolved or ambiguous cases to human operators.

### Supported Resolution Intents

- Delivery reattempt.
- Address correction.
- Prepaid payment request.
- Return to Origin (RTO).
- Notification opt-out.
- Human support escalation.

## 5. Success Metrics

The following metrics will be used to evaluate the solution:

| Metric                    | Purpose                                                 |
| ------------------------- | ------------------------------------------------------- |
| Contact Rate              | Percentage of NDR customers successfully contacted      |
| Resolution Rate           | Percentage of NDR cases resolved                        |
| Rescue Rate               | Percentage of shipments rescued from RTO                |
| Time to Resolution        | Time taken to resolve an NDR                            |
| Automation Rate           | Percentage of cases resolved without human intervention |
| Duplicate Action Rate     | Frequency of duplicate TMS updates                      |
| Cost per Rescued Shipment | Operational cost of rescuing a shipment                 |

Actual targets should be established after collecting a baseline from the TMS and operations team.

## 6. Project Scope

### In Scope

- TMS NDR retrieval and shipment lookup.
- AI-based intent classification.
- English, Hindi, Hinglish and Tamil message understanding.
- Conversational delivery reattempt workflow.
- Date and delivery-slot confirmation.
- Address and payment intent handling.
- RTO and opt-out intent handling.
- TMS integration and safe write-back.
- Retry handling and idempotency.
- Human handoff for uncertain cases.
- Conversation and shipment event tracking.
- Operations dashboard and evaluation framework.

### Out of Scope

- Refund processing.
- Discounts or promotional offers.
- Independent courier dispatch management.
- Guaranteed delivery-time commitments.
- Unverified address or pincode updates.
- Autonomous decisions for ambiguous customer requests.

## 7. Risks and Mitigation

| Risk                                     | Mitigation                                                  |
| ---------------------------------------- | ----------------------------------------------------------- |
| Incorrect AI intent classification       | Validate intent and use human handoff for uncertain cases   |
| Duplicate TMS updates                    | Use idempotency keys and track action status                |
| TMS API failures                         | Retry with backoff and handle rate limits                   |
| Customer data exposure                   | Mask sensitive information in AI prompts and logs           |
| Incorrect delivery scheduling            | Ask for explicit date and slot confirmation                 |
| Language misunderstanding                | Support multilingual classification and fallback            |
| Customer opt-out violation               | Respect STOP requests and suppress further notifications    |
| Lost API response after successful write | Reconcile shipment state before retrying an uncertain write |

## 8. Safety and Operational Considerations

- Store API credentials in environment variables.
- Never expose customer personal information unnecessarily.
- Validate customer inputs before TMS updates.
- Require confirmation before scheduling delivery changes.
- Respect customer STOP and opt-out requests.
- Do not promise refunds, discounts or guaranteed delivery.
- Maintain an audit trail of important actions.
- Use dry-run mode during development and testing.

## 9. Expected Outcome

The expected outcome is an AI-assisted NDR resolution system that reduces repetitive manual work, improves customer communication, supports faster issue resolution, and helps delivery operations teams reduce avoidable RTO cases.

The system should combine AI automation with TMS validation and human oversight to ensure safe and reliable shipment operations.

---

**Project:** Dellivery NDR Agent  
**Document:** Discovery Note  
**Version:** 1.0
