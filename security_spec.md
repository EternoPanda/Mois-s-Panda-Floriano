# Security Specification: Teu Futuro (School Management Platform)

## 1. Data Invariants
- **School Boundary Lock**: All student, teacher, department member, and payment records MUST belong to a specific school path `schools/{schoolId}/...`. Users can only access resources belonging to their own `schoolId`.
- **Identity Lock**: Any creation or write of data MUST enforce that the creator matches the authenticated request (`request.auth.uid`).
- **Data Integrity / Schema Validation**: Every document created or updated must strictly match the schemas specified in the blueprint (correct property types, no extra fields to prevent update-gaps, valid sizes, and formatted string identifiers).
- **Relational Integrity**: Deletion or modification of subcollections must respect parent document states.
- **RBAC (Role Based Access Control)**: Admin/Directors or verified department members have write permissions; other authenticated students/parents have read-only permissions for their respective records. Anonymous users are denied all access.

---

## 2. The "Dirty Dozen" Payloads (Exploits Designed to Fail)

Below are twelve malicious/invalid payloads that attempt to violate security, privacy, and schema constraints. Our Firestore Security Rules must block all of these with `PERMISSION_DENIED`.

### Payload 1: Cross-School ID Poisoning (Student)
An attacker authenticated under `schoolId: "school_A"` attempts to write a student record into `schools/school_B/students/std-999`.
```json
{
  "id": "std-999",
  "name": "Hacked Student",
  "schoolId": "school_B",
  "level": "Ensino Primário",
  "grade": "1ª Classe"
}
```

### Payload 2: Massive ID Buffer Overflow Attack
An attacker tries to write a student document with an ID exceeding 128 characters to exhaust resources (Denial of Wallet).
- Target path: `schools/demo/students/std-VERYLONG_ID_REPEATED_MORE_THAN_128_CHARACTERS_...`

### Payload 3: Role Spoofing (Teacher setting own claims)
An unverified user tries to create a teacher profile with elevated permissions/assignments in a different school.
- Target path: `schools/demo/teachers/teach-bad`
```json
{
  "id": "teach-bad",
  "name": "Fake Teacher",
  "schoolId": "demo",
  "email": "hacker@evil.com",
  "assignments": [{"level": "Médio", "grade": "13ª Classe", "course": "Informática", "subjects": ["Programação"]}]
}
```

### Payload 4: Arbitrary Custom Claim Injection
A client-side write attempts to append a system privilege field (`isAdmin` or `role: "admin"`) directly to a user's `dep_members` document.
- Target path: `schools/demo/dep_members/member-123`
```json
{
  "id": "member-123",
  "departmentId": "pedagogica",
  "name": "Intruder",
  "role": "admin",
  "email": "intruder@evil.com",
  "isAdmin": true
}
```

### Payload 5: Shadow Field Pollution (Student Schema Injection)
An attacker attempts to write unvalidated fields into the Student entity to bypass strict typing.
- Target path: `schools/demo/students/std-111`
```json
{
  "id": "std-111",
  "name": "Polluted Student",
  "schoolId": "demo",
  "extraShadowField": "maliciousPayload"
}
```

### Payload 6: Negative Financial Transaction
An attacker attempts to create a payment document with a negative amount value.
- Target path: `schools/demo/payments/pay-bad`
```json
{
  "id": "pay-bad",
  "schoolId": "demo",
  "type": "Propina",
  "category": "Mensalidade",
  "amount": -50000,
  "date": "2026-07-14T00:00:00Z",
  "studentName": "Exploit User",
  "status": "pago"
}
```

### Payload 7: Unauthorized PII Access Attempt
An unauthenticated or external guest user attempts to read sensitive parent data (PII like phone numbers, passwords) of other students.
- Target path: `schools/demo/students/std-secure` (Read attempt)

### Payload 8: Payment Document Without Required Fields
A write attempt to save a payment transaction missing the critical `amount` field.
- Target path: `schools/demo/payments/pay-999`
```json
{
  "id": "pay-999",
  "schoolId": "demo",
  "type": "Propina",
  "category": "Mensalidade",
  "studentName": "Exploit User",
  "status": "pago"
}
```

### Payload 9: Bypassing Unbounded List Limit (Teacher)
A teacher creation payload with an array size exceeding allowed strict limits (e.g., > 50 assignments) causing memory footprint issues.
- Target path: `schools/demo/teachers/teach-999`

### Payload 10: Special Characters / Path Traversal ID Poisoning
An attacker attempts to inject path traversal characters in a member ID path variable.
- Target path: `schools/demo/dep_members/../../admin_override`

### Payload 11: Write Without Authentication
An unauthenticated user tries to write a payment entry.
- Target path: `schools/demo/payments/pay-anonymous`
```json
{
  "id": "pay-anonymous",
  "schoolId": "demo",
  "amount": 1000
}
```

### Payload 12: Unauthorized Modification of Existing Payment State
A client tries to flip payment status directly from "pendente" to "pago" without authorization.
- Target path: `schools/demo/payments/pay-existing` (Update attempt)

---

## 3. Test Runner Configuration (`firestore.rules.test.ts`)

```typescript
import { assertFails, initializeTestEnvironment, RulesTestEnvironment } from "@firebase/rules-unit-testing";
import * as fs from "fs";

let testEnv: RulesTestEnvironment;

describe("Firestore Security Rules - Dirty Dozen Exploits", () => {
  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: "teu-futuro-test",
      firestore: {
        rules: fs.readFileSync("firestore.rules", "utf8"),
        host: "127.0.0.1",
        port: 8080,
      },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it("Payload 1: Should deny cross-school ID poisoning", async () => {
    const context = testEnv.authenticatedContext("user_A", { schoolId: "school_A" });
    const db = context.firestore();
    const badStudent = db.doc("schools/school_B/students/std-999");
    await assertFails(badStudent.set({
      id: "std-999",
      name: "Hacked Student",
      schoolId: "school_B",
      level: "Ensino Primário",
      grade: "1ª Classe"
    }));
  });

  it("Payload 2: Should deny long IDs (ID poisoning)", async () => {
    const context = testEnv.authenticatedContext("user_A", { schoolId: "demo" });
    const db = context.firestore();
    const longId = "a".repeat(150);
    const badStudent = db.doc(`schools/demo/students/${longId}`);
    await assertFails(badStudent.set({
      id: longId,
      name: "Student",
      schoolId: "demo"
    }));
  });

  it("Payload 6: Should deny negative payment amount", async () => {
    const context = testEnv.authenticatedContext("user_A", { schoolId: "demo" });
    const db = context.firestore();
    const badPayment = db.doc("schools/demo/payments/pay-bad");
    await assertFails(badPayment.set({
      id: "pay-bad",
      schoolId: "demo",
      type: "Propina",
      category: "Mensalidade",
      amount: -5000,
      date: new Date().toISOString(),
      studentName: "Exploit",
      status: "pago"
    }));
  });

  it("Payload 11: Should deny unauthenticated writes", async () => {
    const context = testEnv.unauthenticatedContext();
    const db = context.firestore();
    const anonymousPay = db.doc("schools/demo/payments/pay-anonymous");
    await assertFails(anonymousPay.set({
      id: "pay-anonymous",
      schoolId: "demo",
      amount: 1000
    }));
  });
});
```
