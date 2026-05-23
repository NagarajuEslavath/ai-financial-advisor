-- Advisor AI — Seed Data
-- Run after schema.sql is applied

-- Advisors (schema uses VARCHAR IDs for compatibility with mock_data service)
INSERT INTO advisors (id, name, email, branch, aum, role, hashed_password, created_at) VALUES
  ('adv-001', 'Sarah Mitchell',  'sarah.mitchell@wealthfirm.com',  'New York',     485000000, 'advisor',            '$2b$12$placeholder_hash_1', NOW()),
  ('adv-002', 'James Thornton',  'james.thornton@wealthfirm.com',  'Chicago',      312000000, 'advisor',            '$2b$12$placeholder_hash_2', NOW()),
  ('adv-003', 'Priya Kapoor',    'priya.kapoor@wealthfirm.com',    'San Francisco',620000000, 'advisor',            '$2b$12$placeholder_hash_3', NOW()),
  ('adv-004', 'Marcus Chen',     'marcus.chen@wealthfirm.com',     'Boston',       198000000, 'compliance_officer', '$2b$12$placeholder_hash_4', NOW()),
  ('adv-005', 'Diana Okafor',    'diana.okafor@wealthfirm.com',    'New York',     0,         'ops',                '$2b$12$placeholder_hash_5', NOW())
ON CONFLICT (email) DO NOTHING;

-- Clients (20 clients)
INSERT INTO clients (id, advisor_id, name, email, phone, segment, risk_profile, aum, life_stage, onboarded_at) VALUES
  ('cli-001-01', 'adv-001', 'Robert Harrington', 'robert.h@email.com',   '+1-212-555-0147', 'ultra_hni',   'very_aggressive', 12500000, 'peak_earner',      '2019-03-15'),
  ('cli-001-02', 'adv-001', 'Catherine Walsh',   'cathy.walsh@email.com','+1-212-555-0188', 'hni',         'aggressive',       3800000, 'pre_retirement',   '2020-06-01'),
  ('cli-001-03', 'adv-001', 'David Kim',         'david.kim@email.com',  '+1-646-555-0212', 'hni',         'moderate',         2100000, 'peak_earner',      '2021-01-15'),
  ('cli-001-04', 'adv-001', 'Eleanor Vance',     'eleanor.v@email.com',  '+1-212-555-0301', 'ultra_hni',   'moderate',         8900000, 'retirement',       '2018-09-22'),
  ('cli-001-05', 'adv-001', 'Thomas Briggs',     't.briggs@email.com',   '+1-917-555-0414', 'hni',         'conservative',     1750000, 'pre_retirement',   '2019-11-30'),
  ('cli-001-06', 'adv-001', 'Sophia Rodriguez',  'sophia.r@email.com',   '+1-347-555-0523', 'mass_affluent','aggressive',        680000, 'family_builder',   '2022-03-10'),
  ('cli-001-07', 'adv-001', 'William Park',      'will.park@email.com',  '+1-718-555-0634', 'mass_affluent','moderate',          520000, 'family_builder',   '2022-07-18'),
  ('cli-001-08', 'adv-001', 'Natalie Foster',    'n.foster@email.com',   '+1-646-555-0745', 'hni',         'aggressive',       2900000, 'peak_earner',      '2020-12-05'),
  ('cli-001-09', 'adv-001', 'George Caldwell',   'g.caldwell@email.com', '+1-212-555-0856', 'ultra_hni',   'conservative',    15200000, 'retirement',       '2017-04-20'),
  ('cli-001-10', 'adv-001', 'Amelia Chen',       'amelia.c@email.com',   '+1-917-555-0967', 'hni',         'moderate',         3300000, 'pre_retirement',   '2021-08-14'),
  ('cli-002-01', 'adv-002', 'Patrick Sullivan',  'p.sullivan@email.com', '+1-312-555-0101', 'mass_affluent','moderate',          450000, 'young_professional','2023-01-05'),
  ('cli-002-02', 'adv-002', 'Isabella Moore',    'i.moore@email.com',    '+1-312-555-0202', 'hni',         'aggressive',       1900000, 'peak_earner',      '2021-05-20'),
  ('cli-002-03', 'adv-002', 'Henry Thompson',    'h.thompson@email.com', '+1-312-555-0303', 'institutional','moderate',        25000000, 'peak_earner',      '2016-11-12'),
  ('cli-002-04', 'adv-002', 'Olivia Grant',      'o.grant@email.com',    '+1-312-555-0404', 'mass_affluent','conservative',      310000, 'family_builder',   '2023-06-30'),
  ('cli-002-05', 'adv-002', 'Charles Nguyen',    'c.nguyen@email.com',   '+1-773-555-0505', 'hni',         'very_aggressive',  4200000, 'peak_earner',      '2020-02-28'),
  ('cli-003-01', 'adv-003', 'Victoria Stone',    'v.stone@email.com',    '+1-415-555-0101', 'ultra_hni',   'moderate',         7600000, 'retirement',       '2018-07-15'),
  ('cli-003-02', 'adv-003', 'Samuel Reed',       's.reed@email.com',     '+1-415-555-0202', 'mass_affluent','aggressive',        595000, 'young_professional','2022-10-01'),
  ('cli-003-03', 'adv-003', 'Emma Lawson',       'e.lawson@email.com',   '+1-415-555-0303', 'hni',         'moderate',         2400000, 'pre_retirement',   '2020-09-18'),
  ('cli-003-04', 'adv-003', 'Michael Torres',    'm.torres@email.com',   '+1-415-555-0404', 'institutional','conservative',    18500000, 'retirement',       '2015-03-25'),
  ('cli-003-05', 'adv-003', 'Grace Hammond',     'g.hammond@email.com',  '+1-510-555-0505', 'mass_affluent','moderate',          480000, 'family_builder',   '2023-02-14')
ON CONFLICT (id) DO NOTHING;

-- Compliance Rules (20 rules)
INSERT INTO compliance_rules (rule_code, description, rule_type, severity, regulation_ref, threshold_value) VALUES
  ('CR-001', 'Equity concentration > 20% of portfolio',             'concentration',    'high',     'SEC Rule 17a-5',          0.20),
  ('CR-002', 'Single stock > 10% of total holdings',               'concentration',    'critical', 'FINRA 4512',              0.10),
  ('CR-003', 'Trade in restricted/watch list security',            'restricted_list',  'critical', 'SEC Insider Trading Regs', NULL),
  ('CR-004', 'Option trade in conservative profile account',       'suitability',      'high',     'FINRA 2111',              NULL),
  ('CR-005', 'Margin usage exceeds 50% of account value',          'margin',           'critical', 'Reg T',                   0.50),
  ('CR-006', 'Short selling in IRA account',                        'suitability',      'critical', 'IRC 408',                 NULL),
  ('CR-007', 'Penny stock purchase without suitability attestation','suitability',     'high',     'SEC Rule 15g-9',          NULL),
  ('CR-008', 'Wire transfer to unregistered third party',           'aml',              'critical', 'BSA/FinCEN',             NULL),
  ('CR-009', 'Trade size > 10% of average daily volume',           'best_execution',   'medium',   'SEC Rule 10b-5',          0.10),
  ('CR-010', 'KYC documents expired > 24 months',                  'kyc',              'medium',   'FINRA 4512',              NULL),
  ('CR-011', 'Position in illiquid security for conservative client','suitability',    'high',     'FINRA 2111',              NULL),
  ('CR-012', 'PDL pattern detected — 4th day-trade in 5 days',     'pdl',              'critical', 'FINRA 4210',             NULL),
  ('CR-013', 'Alternative investment > 15% of liquid net worth',   'suitability',      'high',     'FINRA 2111',              0.15),
  ('CR-014', 'Trade within 30 days of negative research downgrade','best_execution',   'medium',   'SEC Reg AC',              NULL),
  ('CR-015', 'Cash > 20% of portfolio for > 90 days',              'suitability',      'low',      'Fiduciary Standard',      0.20),
  ('CR-016', 'High-yield bond > 25% for conservative profile',     'suitability',      'high',     'FINRA 2111',              0.25),
  ('CR-017', 'Churning detected — turnover ratio > 200% annualized','best_execution',  'critical', 'SEC Rule 15c1-7',         2.00),
  ('CR-018', 'AML structuring pattern — multiple sub-$10K transfers','aml',            'critical', 'BSA 31 CFR 1020.320',    NULL),
  ('CR-019', 'Leveraged ETF in retirement account',                 'suitability',      'high',     'FINRA 2111',             NULL),
  ('CR-020', 'Late trade confirmation — T+2 breach',               'best_execution',   'medium',   'SEC Rule 15c6-1',        NULL)
ON CONFLICT (rule_code) DO NOTHING;

-- Life Events
INSERT INTO life_events (id, client_id, event_type, description, confidence_score, detected_at) VALUES
  ('le-001', 'cli-001-02', 'retirement',    'Approaching retirement within 18 months — shift to income-focused allocation',   0.91, NOW() - INTERVAL '5 days'),
  ('le-002', 'cli-001-06', 'birth',         'New child detected from correspondence — 529 college savings plan opportunity',  0.88, NOW() - INTERVAL '12 days'),
  ('le-003', 'cli-001-07', 'job_change',    'Salary direct deposit changed — likely job change, review 401k rollover',        0.85, NOW() - INTERVAL '3 days'),
  ('le-004', 'cli-001-04', 'inheritance',   'Significant inbound wire detected — possible inheritance event',                 0.82, NOW() - INTERVAL '20 days'),
  ('le-005', 'cli-001-09', 'college',       'Child starting college soon — review 529 withdrawals and cash flow',             0.90, NOW() - INTERVAL '8 days'),
  ('le-006', 'cli-001-01', 'marriage',      'Client recently married — review beneficiary designations',                     0.94, NOW() - INTERVAL '30 days')
ON CONFLICT (id) DO NOTHING;

-- NBA Recommendations
INSERT INTO nba_recommendations (id, client_id, advisor_id, action_type, rationale, product, priority, status) VALUES
  ('nba-001', 'cli-001-09', 'adv-001', 'Portfolio Review',      'Annual portfolio review overdue — last review was 14 months ago',                'Schedule Meeting',    4, 'pending'),
  ('nba-002', 'cli-001-01', 'adv-001', 'Tax-Loss Harvesting',   'Unrealized losses in TSLA and XOM present TLH opportunity worth ~$48K',         'Tax Optimization',    5, 'pending'),
  ('nba-003', 'cli-001-03', 'adv-001', 'Roth Conversion',       'Income below threshold this year — partial Roth conversion advisable',           'Roth IRA Conversion', 4, 'pending'),
  ('nba-004', 'cli-001-05', 'adv-001', 'Life Insurance Review', 'Term policy expiring in 6 months — review coverage needs',                      'Insurance Review',    3, 'pending'),
  ('nba-005', 'cli-001-06', 'adv-001', '529 Contribution',      'Child college fund on track — consider superfunding with 5-year gift election',  '529 Plan',            3, 'pending'),
  ('nba-006', 'cli-001-02', 'adv-001', 'Rebalancing',           'Portfolio drifted 8.2% from target — equity overweight in Technology',           'Rebalance Portfolio', 5, 'pending'),
  ('nba-007', 'cli-001-04', 'adv-001', 'Estate Planning',       'Trust documents not updated since 2018 — recommend estate attorney review',      'Estate Planning',     4, 'pending'),
  ('nba-008', 'cli-001-08', 'adv-001', 'CD Ladder',             '$500K idle cash earning 0.1% — 6-month CD ladder at 5.2% available',            'Cash Optimization',   4, 'pending'),
  ('nba-009', 'cli-001-01', 'adv-001', 'Alternative Investment','Eligible for private credit fund — 8.5% yield, 3-yr lock',                      'Alternative Investment',3,'pending'),
  ('nba-010', 'cli-001-07', 'adv-001', 'ESG Transition',        'Client expressed ESG interest — screen for ESG-aligned ETF alternatives',        'ESG Portfolio',       2, 'pending')
ON CONFLICT (id) DO NOTHING;
