# CRM database ER diagram

```mermaid
erDiagram
    COMPANIES {
        BIGINT company_id PK
        VARCHAR company_name UK
        VARCHAR industry
        VARCHAR website
        VARCHAR city
        VARCHAR phone
        VARCHAR status
    }

    CONTACTS {
        BIGINT contact_id PK
        BIGINT company_id FK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR designation
        VARCHAR email UK
        VARCHAR phone
    }

    LEADS {
        BIGINT lead_id PK
        VARCHAR lead_source
        BIGINT company_id FK
        BIGINT contact_id FK "nullable"
        VARCHAR assigned_to
        DATE created_date
        VARCHAR status
        VARCHAR rating
        TEXT notes
    }

    ACTIVITIES {
        BIGINT activity_id PK
        BIGINT lead_id FK
        VARCHAR activity_type
        VARCHAR subject
        DATETIME due_date
        DATETIME completed_date "nullable"
        VARCHAR outcome
        TEXT notes
    }

    OPPORTUNITIES {
        BIGINT opportunity_id PK
        BIGINT lead_id FK
        VARCHAR opportunity_name
        DECIMAL estimated_value
        DATE expected_close_date
        VARCHAR stage
        INTEGER probability
    }

    COMPANIES ||--o{ CONTACTS : company_id
    COMPANIES ||--o{ LEADS : company_id
    CONTACTS |o--o{ LEADS : optional_contact_id
    LEADS ||--o{ ACTIVITIES : lead_id
    LEADS ||--o{ OPPORTUNITIES : lead_id
```

`CONTACTS |o--o{ LEADS` represents a lead's optional contact reference: each lead has zero or one contact, and a contact can be linked to zero or many leads. Foreign keys use restrictive deletion; the service also returns HTTP 409 when a parent has dependent records.
