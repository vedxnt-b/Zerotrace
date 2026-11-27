export const SAMPLE_NOISY_TEXT = `================================================================================
INCIDENT LOG & CUSTOMER ESCALATION REPORT #INC-2026-9812
ENVIRONMENT: PRODUCTION-US-EAST / GATEWAY-IND-BOM
CLASSIFICATION: INTERNAL COMPLIANCE AUDIT
================================================================================

[SECTION 1: CUSTOMER SUPPORT TICKET - BILLING DISPUTE]
Ticket ID: #ZD-883912
Date: 2026-11-27T08:14:22Z
Priority: Urgent
Customer Account: Quantum Systems Ltd.

Reported by user: alex.turner@quantumtech.io
Primary Mobile: +91 98765 43210
Alternate Contact (US Office): +1 (555) 382-9012
National Identity (Aadhaar): 2345 6789 0124

"Customer Alex Turner (alex.turner@quantumtech.io) states that their corporate account was billed
twice for cloud provisioning. The transaction was charged against the primary company Visa card:
4532 0150 1234 5671 (Exp: 08/29, CVV: ***).

NOTE TO DISPATCH:
Do NOT confuse the billing transaction card above with the internal logistics routing token!
Logistics Tracking Number: 9876 5432 1098 7654 (Order Tracking Barcode - NOT a card, fails Luhn).
Warehouse Internal Ref: 8888 7777 6666 5555 (Inventory Batch ID - Non-Luhn candidate).

Escalation Agent: sarah.jenkins@finscale.org
Agent Desk Ext: +44 20 7946 0919
Status: Awaiting Merchant Settlement Receipt."

--------------------------------------------------------------------------------
[SECTION 2: PROD NGINX AUTHENTICATION & SECURITY ACCESS LOGS]
Server Node: ip-10-0-4-22.ec2.internal
Firewall Filter: Edge-WAF-v4

192.168.1.105 - - [27/Nov/2026:08:15:02 +0000] "POST /api/v2/auth/login HTTP/1.1" 200 482 "client_email=alex.turner@quantumtech.io" "Mozilla/5.0"
10.0.4.22 - root [27/Nov/2026:08:15:10 +0000] "GET /admin/vault/payouts HTTP/1.1" 200 12450 "auth_user=sarah.jenkins@finscale.org"
172.16.254.1 - - [27/Nov/2026:08:16:33 +0000] "GET /api/v1/metrics HTTP/1.1" 200 892

--- FIREWALL SECURITY ANOMALIES & TRAP DETECTION ---
ALERT: Intrusion Detection dropped invalid malformed IP packets from legacy scanner:
Reported source: 999.450.12.1 (DROP_RULE_OVERFLOW_OCTET_TRAP)
Reported upstream proxy: 192.168.300.1 (MALFORMED_HEADER_OCTET_300)
Valid gateway address: 103.21.244.15 (ALLOW_PASSTHROUGH)

--------------------------------------------------------------------------------
[SECTION 3: HR PAYROLL & REGULATORY TAX CLEARANCE EXCERPT]
Entity: TechScale India Pvt Ltd
Jurisdiction: Bengaluru Central Income Tax Range-4

Employee 01:
  Name: Priya Sharma
  Official Email: priya.sharma@gatewaypay.in
  Personal Email: alex.turner@quantumtech.io (Cross-project external contractor)
  Phone: +91-98201-12345
  Permanent Account Number (PAN): ABCDE1234F
  Aadhaar Card: 5432-8765-4320
  Direct Deposit Corporate Card: 5425 2334 1098 3210 (Mastercard corporate disbursement)

Employee 02:
  Name: Rajesh Nair
  Official Email: rajesh.nair@techscale.co.in
  Emergency Phone: 09876543210
  Permanent Account Number (PAN): BNZPK9876M
  Aadhaar Card: 9012 3456 7892
  Emergency Backup Card: 4111 1111 1111 1111 (Verified Visa backup)
  Internal Project Code: Project-Titan-Confidential

================================================================================
END OF AUDIT EXTRACT -- ZERO EXTERNAL LOGGING APPLIED
================================================================================`;

export const SAMPLE_CSV_DATA = `id,customer_name,email,phone_number,pan_number,aadhaar_number,credit_card_token,ip_address,notes
101,Alex Turner,alex.turner@quantumtech.io,+91 98765 43210,ABCDE1234F,2345 6789 0124,4532 0150 1234 5671,192.168.1.105,"Primary enterprise admin for QuantumTech"
102,Priya Sharma,priya.sharma@gatewaypay.in,+91-98201-12345,BNZPK9876M,5432-8765-4320,5425 2334 1098 3210,10.0.4.22,"Finance operations lead; verified PAN holder"
103,Sarah Jenkins,sarah.jenkins@finscale.org,+44 20 7946 0919,ABCDE1234F,9012 3456 7892,4111 1111 1111 1111,172.16.254.1,"Escalation dispute billing contact"
104,Order Logistics Ref,support@inventory-dispatch.com,9876 5432 1098 7654,XYZPA9999K,2345 6789 0124,9876 5432 1098 7654,103.21.244.15,"Order ID trap candidate (Non-Luhn tracking number)"
105,Network Scanner Bot,devops@internal-probe.net,09876543210,ABCDE1234F,5432-8765-4320,8888 7777 6666 5555,999.450.12.1,"Contains invalid IPv4 octet trap for router test"`;

export const SAMPLE_JSON_DATA = `{
  "auditReport": {
    "system": "Production Gateway",
    "timestamp": "2026-11-27T08:30:00Z",
    "adminContact": "alex.turner@quantumtech.io",
    "serverIp": "192.168.1.105",
    "authTokens": {
      "accessKey": "AKIA1234567890ABCDEF",
      "bearerToken": "bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.s6K"
    },
    "credentials": {
      "tempPassword": "password=TempClusterRoot#99",
      "oneTimeVerification": "OTP: 948201"
    },
    "paymentDetails": {
      "upiHandle": "merchant.billing@okaxis",
      "ifscCode": "HDFC0001234",
      "cardLastUsed": "4532 0150 1234 5671"
    },
    "incidentRefUrl": "https://bit.ly/incident-report-2026"
  }
}`;

export const SAMPLE_RISKY_MESSAGE = `Team, here are the urgent incident updates:
- Admin login portal: http://192.168.1.1/admin with temporary password=Production#Secret2026
- One-time verification code for AWS root console: OTP: 582910
- Vendor invoice clearance: please transfer Rs 18,500 to UPI ID store.billing@okaxis or IFSC HDFC0001234
- Account manager contact: alex.smith@acme-corp.com or mobile +91 98765 43210
- Corporate emergency card on file: 4532 0150 1234 5671
Review the diagnostic bundle at https://bit.ly/debug-patch-77`;
