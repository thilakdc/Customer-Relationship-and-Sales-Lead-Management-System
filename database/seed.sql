-- Demonstration dataset for a fresh work_app schema.
-- Run once after schema.sql; these explicit IDs assume the CRM tables are empty.

USE work_app;
START TRANSACTION;

INSERT INTO companies
    (company_id, company_name, industry, website, city, phone, status)
VALUES
    (1, 'BluePeak Analytics', 'Technology', 'https://bluepeak.example', 'Bengaluru', '918000100001', 'ACTIVE'),
    (2, 'Meridian Health Group', 'Healthcare', 'https://meridian.example', 'Mumbai', '912200100002', 'ACTIVE'),
    (3, 'Cedar & Stone Retail', 'Retail', 'https://cedarstone.example', 'Pune', '912000100003', 'ACTIVE'),
    (4, 'Atlas Manufacturing', 'Manufacturing', 'https://atlasmfg.example', 'Chennai', '914400100004', 'ACTIVE'),
    (5, 'Harborlight Finance', 'Financial Services', 'https://harborlight.example', 'Hyderabad', '914000100005', 'INACTIVE');

INSERT INTO contacts
    (contact_id, company_id, first_name, last_name, designation, email, phone)
VALUES
    (1, 1, 'Maya', 'Rao', 'Chief Technology Officer', 'maya.rao@bluepeak.example', '+91 98765 10001'),
    (2, 1, 'Arjun', 'Nair', 'Director of Operations', 'arjun.nair@bluepeak.example', '+91 98765 10002'),
    (3, 2, 'Ishita', 'Mehta', 'VP, Digital Health', 'ishita.mehta@meridian.example', '+91 98765 10003'),
    (4, 3, 'Kabir', 'Desai', 'Head of Customer Experience', 'kabir.desai@cedarstone.example', '+91 98765 10004'),
    (5, 4, 'Ananya', 'Iyer', 'Plant Systems Lead', 'ananya.iyer@atlasmfg.example', '+91 98765 10005'),
    (6, 5, 'Rohan', 'Kapoor', 'Chief Information Officer', 'rohan.kapoor@harborlight.example', '+91 98765 10006');

INSERT INTO leads
    (lead_id, lead_source, company_id, contact_id, assigned_to, created_date, status, rating, notes)
VALUES
    (1, 'Website', 1, 1, 'Jordan Lee', CURRENT_DATE, 'NEW', 'HOT', 'Requested a product walkthrough for the analytics team.'),
    (2, 'Referral', 2, 3, 'Priya Menon', DATE_SUB(CURRENT_DATE, INTERVAL 3 DAY), 'CONVERTED', 'WARM', 'Referral from a hospital network partner; rollout scope under review.'),
    (3, 'LinkedIn', 3, 4, 'Jordan Lee', DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY), 'CONVERTED', 'HOT', 'Looking to unify customer and loyalty data.'),
    (4, 'Cold Call', 4, 5, 'Sam Patel', DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), 'CONTACTED', 'COLD', 'Initial conversation completed; follow-up requested.'),
    (5, 'Event', 5, 6, 'Priya Menon', DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY), 'DISQUALIFIED', 'COLD', 'No active budget in the current planning cycle.'),
    (6, 'Website', 1, 2, 'Sam Patel', DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'CONVERTED', 'HOT', 'Operations team evaluating a multi-site deployment.');

INSERT INTO activities
    (activity_id, lead_id, activity_type, subject, due_date, completed_date, outcome, notes)
VALUES
    (1, 1, 'CALL', 'First discovery call', DATE_SUB(NOW(), INTERVAL 2 HOUR), NULL, 'Pending', 'Call the prospect and confirm stakeholder list.'),
    (2, 2, 'MEETING', 'Healthcare rollout planning', DATE_ADD(CURRENT_DATE, INTERVAL 23 HOUR), NULL, 'Pending', 'Prepare a phased rollout proposal.'),
    (3, 3, 'FOLLOW_UP', 'Retail data requirements follow-up', DATE_ADD(NOW(), INTERVAL 2 DAY), NULL, 'Pending', 'Share the integration checklist.'),
    (4, 4, 'EMAIL_LOG', 'Send manufacturing overview', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 20 HOUR), 'Sent', 'Overview and relevant case study sent.'),
    (5, 5, 'CALL', 'Budget timing check-in', DATE_ADD(NOW(), INTERVAL 5 DAY), NULL, 'Pending', 'Revisit after the next budget cycle.'),
    (6, 6, 'MEETING', 'Operations deployment review', DATE_SUB(NOW(), INTERVAL 1 DAY), NULL, 'Pending', 'Reschedule the missed deployment review.');

INSERT INTO opportunities
    (opportunity_id, lead_id, opportunity_name, estimated_value, expected_close_date, stage, probability)
VALUES
    (1, 2, 'Meridian digital health rollout', 185000.00, DATE_ADD(CURRENT_DATE, INTERVAL 35 DAY), 'PROPOSAL', 65),
    (2, 3, 'Cedar & Stone customer data platform', 92000.00, DATE_SUB(CURRENT_DATE, INTERVAL 12 DAY), 'CLOSED_WON', 100),
    (3, 6, 'BluePeak multi-site operations suite', 245000.00, DATE_ADD(CURRENT_DATE, INTERVAL 50 DAY), 'NEGOTIATION', 80),
    (4, 2, 'Meridian legacy reporting renewal', 48000.00, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), 'CLOSED_LOST', 0);

COMMIT;
