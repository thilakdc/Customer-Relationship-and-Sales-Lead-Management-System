# Postman verification checklist

Set `baseUrl` to `http://localhost:8080`. Run the create requests in order on a clean database and use the returned IDs in later requests. JSON keys match the Angular/API DTO field names.

## Create requests

- [ ] `POST {{baseUrl}}/api/companies` — expect **201 Created**. Save `companyId` from the response.

```json
{
  "companyName": "Northstar Demo Systems",
  "industry": "Technology",
  "website": "https://northstar.example",
  "city": "Bengaluru",
  "phone": "918765432100",
  "status": "ACTIVE"
}
```

- [ ] `POST {{baseUrl}}/api/contacts` — use the created company ID; expect **201 Created**. Save `contactId`.

```json
{
  "companyId": 1,
  "firstName": "Avery",
  "lastName": "Shah",
  "designation": "VP of Operations",
  "email": "avery.shah@northstar.example",
  "phone": "+91 98765 43210"
}
```

- [ ] `POST {{baseUrl}}/api/leads` — create a qualified lead; expect **201 Created**. Save `leadId`.

```json
{
  "leadSource": "Referral",
  "companyId": 1,
  "contactId": 1,
  "assignedTo": "Jordan Lee",
  "createdDate": "2026-11-22",
  "status": "QUALIFIED",
  "rating": "HOT",
  "notes": "Interested in a multi-team rollout."
}
```

- [ ] `POST {{baseUrl}}/api/activities` — expect **201 Created**.

```json
{
  "leadId": 1,
  "activityType": "MEETING",
  "subject": "Discovery meeting",
  "dueDate": "2026-11-23T14:00:00",
  "completedDate": null,
  "outcome": "Pending",
  "notes": "Review requirements and timeline."
}
```

- [ ] `POST {{baseUrl}}/api/opportunities` — use the qualified lead ID; expect **201 Created**.

```json
{
  "leadId": 1,
  "opportunityName": "Northstar platform rollout",
  "estimatedValue": 125000.00,
  "expectedCloseDate": "2027-02-28",
  "stage": "PROSPECTING",
  "probability": 25
}
```

- [ ] `GET {{baseUrl}}/api/leads/1` — expect **200 OK** and verify `status` is now `CONVERTED`.

## Validation and relationship checks

- [ ] `POST {{baseUrl}}/api/contacts` with an invalid email — expect **400 Bad Request**.

```json
{
  "companyId": 1,
  "firstName": "Invalid",
  "lastName": "Email",
  "designation": "Buyer",
  "email": "not-an-email",
  "phone": "555-0101"
}
```

- [ ] `POST {{baseUrl}}/api/opportunities` with a negative estimated value — expect **400 Bad Request**.

```json
{
  "leadId": 1,
  "opportunityName": "Invalid negative-value opportunity",
  "estimatedValue": -50.00,
  "expectedCloseDate": "2027-02-28",
  "stage": "PROSPECTING",
  "probability": 10
}
```

- [ ] `POST {{baseUrl}}/api/leads` — create an unqualified lead; expect **201 Created**. Save its returned `leadId` (it is `2` in this clean-database sequence).

```json
{
  "leadSource": "Cold Call",
  "companyId": 1,
  "contactId": 1,
  "assignedTo": "Jordan Lee",
  "createdDate": "2026-11-22",
  "status": "NEW",
  "rating": "COLD",
  "notes": "Needs discovery before opportunity creation."
}
```

- [ ] `POST {{baseUrl}}/api/opportunities` for that lead — expect **400 Bad Request** with a message that only QUALIFIED or CONVERTED leads can generate opportunities.

```json
{
  "leadId": 2,
  "opportunityName": "Unqualified conversion attempt",
  "estimatedValue": 5000.00,
  "expectedCloseDate": "2027-02-28",
  "stage": "PROSPECTING",
  "probability": 10
}
```

- [ ] `DELETE {{baseUrl}}/api/companies/1` while it has a contact or lead — expect **409 Conflict**.
- [ ] `DELETE {{baseUrl}}/api/leads/1` while it has an activity or opportunity — expect **409 Conflict**.
- [ ] `DELETE {{baseUrl}}/api/contacts/1` while it is linked to a lead — expect **409 Conflict**.

Errors use the shared shape:

```json
{
  "timestamp": "2026-11-22T10:15:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Request validation failed",
  "fieldErrors": {
    "email": "must be a well-formed email address"
  }
}
```

## Remaining CRUD smoke checks

- [ ] `GET` collection and `GET /{id}` for each resource — **200 OK**.
- [ ] `PUT /{id}` for each resource with a valid complete DTO — **200 OK**.

Example update payloads for the records created above:

`PUT {{baseUrl}}/api/companies/1`:

```json
{
  "companyId": 1,
  "companyName": "Northstar Demo Systems",
  "industry": "Enterprise Technology",
  "website": "https://northstar.example",
  "city": "Bengaluru",
  "phone": "918765432100",
  "status": "ACTIVE"
}
```

`PUT {{baseUrl}}/api/contacts/1`:

```json
{
  "contactId": 1,
  "companyId": 1,
  "firstName": "Avery",
  "lastName": "Shah",
  "designation": "Chief Operating Officer",
  "email": "avery.shah@northstar.example",
  "phone": "+91 98765 43210"
}
```

`PUT {{baseUrl}}/api/leads/1`:

```json
{
  "leadId": 1,
  "leadSource": "Referral",
  "companyId": 1,
  "contactId": 1,
  "assignedTo": "Jordan Lee",
  "createdDate": "2026-11-22",
  "status": "CONVERTED",
  "rating": "HOT",
  "notes": "Qualified; opportunity created."
}
```

`PUT {{baseUrl}}/api/activities/1`:

```json
{
  "activityId": 1,
  "leadId": 1,
  "activityType": "MEETING",
  "subject": "Discovery meeting",
  "dueDate": "2026-11-23T14:00:00",
  "completedDate": "2026-11-23T15:00:00",
  "outcome": "Completed",
  "notes": "Requirements and timeline reviewed."
}
```

`PUT {{baseUrl}}/api/opportunities/1`:

```json
{
  "opportunityId": 1,
  "leadId": 1,
  "opportunityName": "Northstar platform rollout",
  "estimatedValue": 132500.00,
  "expectedCloseDate": "2027-02-28",
  "stage": "PROPOSAL",
  "probability": 60
}
```

- [ ] Delete a leaf activity or opportunity with no dependent records — **204 No Content**.

For example, `GET {{baseUrl}}/api/companies`, `GET {{baseUrl}}/api/contacts`, `GET {{baseUrl}}/api/leads`, `GET {{baseUrl}}/api/activities`, and `GET {{baseUrl}}/api/opportunities` each return **200 OK**.
