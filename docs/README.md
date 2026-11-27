# Verification and demo assets

- [Database ER diagram](./database-erd.md) — the five InnoDB tables, keys, and relationship cardinalities.
- [Postman test checklist](./postman-test-checklist.md) — JSON requests and expected success, validation, and conflict statuses.
- [Local MySQL setup](./mysql-local-setup.md) — configure the localhost connection without putting the password in source.
- [Seed data](../database/seed.sql) — five companies, six contacts, six leads, six activities, and four opportunities for an empty `work_app`.

For a fresh local MySQL database, apply `database/schema.sql` first and then `database/seed.sql`. The seed script uses explicit IDs and is intended to run once against empty CRM tables.
