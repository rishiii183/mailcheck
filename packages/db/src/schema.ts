import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  primaryKey,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';

// 1. Settings
export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

// 2. Mailboxes
export const mailboxes = pgTable('mailboxes', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  smtpHost: text('smtp_host').notNull(),
  smtpPort: integer('smtp_port').notNull().default(587),
  smtpSecure: boolean('smtp_secure').notNull().default(false),
  smtpUser: text('smtp_user').notNull(),
  smtpPassEncrypted: text('smtp_pass_encrypted').notNull(),
  imapHost: text('imap_host').notNull(),
  imapPort: integer('imap_port').notNull().default(993),
  imapSecure: boolean('imap_secure').notNull().default(true),
  imapUser: text('imap_user').notNull(),
  imapPassEncrypted: text('imap_pass_encrypted').notNull(),
  status: text('status').notNull().default('ready'), // 'warming' | 'ready' | 'paused' | 'error'
  errorReason: text('error_reason'),
  allowSelfSigned: boolean('allow_self_signed').notNull().default(false),
  dailyWarmupTarget: integer('daily_warmup_target').notNull().default(40),
  warmupStartDate: timestamp('warmup_start_date', { withTimezone: true }),
  campaignDailyCap: integer('campaign_daily_cap').notNull().default(50),
  nextSendAt: timestamp('next_send_at', { withTimezone: true }),
  dkimSelector: text('dkim_selector'),
  allowFailedDns: boolean('allow_failed_dns').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

// 3. Mailbox DNS Checks
export const mailboxDnsChecks = pgTable('mailbox_dns_checks', {
  id: serial('id').primaryKey(),
  mailboxId: integer('mailbox_id')
    .notNull()
    .references(() => mailboxes.id, { onDelete: 'cascade' }),
  domain: text('domain').notNull(),
  spfStatus: text('spf_status'),
  spfRecord: text('spf_record'),
  spfDetail: text('spf_detail'),
  dkimStatus: text('dkim_status'),
  dkimSelector: text('dkim_selector'),
  dkimRecord: text('dkim_record'),
  dkimDetail: text('dkim_detail'),
  dmarcStatus: text('dmarc_status'),
  dmarcRecord: text('dmarc_record'),
  dmarcDetail: text('dmarc_detail'),
  mxStatus: text('mx_status'),
  mxRecordsJson: jsonb('mx_records_json'),
  mxDetail: text('mx_detail'),
  checkedAt: timestamp('checked_at', { withTimezone: true }).defaultNow(),
});

// 4. Warmup Plans
export const warmupPlans = pgTable('warmup_plans', {
  id: serial('id').primaryKey(),
  mailboxId: integer('mailbox_id')
    .notNull()
    .references(() => mailboxes.id, { onDelete: 'cascade' }),
  dayNumber: integer('day_number').notNull(),
  plannedSends: integer('planned_sends').notNull(),
  targetDate: text('target_date').notNull(),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// 5. Warmup Events
export const warmupEvents = pgTable(
  'warmup_events',
  {
    id: serial('id').primaryKey(),
    mailboxId: integer('mailbox_id')
      .notNull()
      .references(() => mailboxes.id, { onDelete: 'cascade' }),
    partnerMailboxId: integer('partner_mailbox_id').references(() => mailboxes.id, {
      onDelete: 'set null',
    }),
    direction: text('direction').notNull(), // 'sent' | 'received' | 'replied'
    messageId: text('message_id').notNull(),
    threadId: text('thread_id'),
    warmupId: text('warmup_id').notNull(),
    subject: text('subject'),
    status: text('status'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (t) => [
    index('idx_warmup_events_warmup_id').on(t.warmupId),
    index('idx_warmup_events_mailbox').on(t.mailboxId, t.createdAt),
  ]
);

// 6. Warmup Schedule
export const warmupSchedule = pgTable(
  'warmup_schedule',
  {
    id: serial('id').primaryKey(),
    mailboxId: integer('mailbox_id')
      .notNull()
      .references(() => mailboxes.id, { onDelete: 'cascade' }),
    date: text('date').notNull(),
    sendAt: timestamp('send_at', { withTimezone: true }).notNull(),
    status: text('status').notNull().default('pending'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (t) => [
    index('idx_warmup_sched_status_send').on(t.status, t.sendAt),
    index('idx_warmup_sched_box_date').on(t.mailboxId, t.date),
  ]
);

// 7. Warmup Delivery Jobs
export const warmupDeliveryJobs = pgTable(
  'warmup_delivery_jobs',
  {
    id: serial('id').primaryKey(),
    warmupId: text('warmup_id').notNull(),
    senderId: integer('sender_id')
      .notNull()
      .references(() => mailboxes.id, { onDelete: 'cascade' }),
    partnerId: integer('partner_id')
      .notNull()
      .references(() => mailboxes.id, { onDelete: 'cascade' }),
    originalSubject: text('original_subject'),
    originalMessageId: text('original_message_id'),
    attempts: integer('attempts').notNull().default(0),
    nextRunAt: timestamp('next_run_at', { withTimezone: true }).notNull(),
    status: text('status').notNull().default('pending'),
    lastError: text('last_error'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  },
  (t) => [index('idx_warmup_delivery_status_next').on(t.status, t.nextRunAt)]
);

// 8. Warmup Reply Jobs
export const warmupReplyJobs = pgTable(
  'warmup_reply_jobs',
  {
    id: serial('id').primaryKey(),
    warmupId: text('warmup_id').notNull(),
    fromMailboxId: integer('from_mailbox_id')
      .notNull()
      .references(() => mailboxes.id, { onDelete: 'cascade' }),
    toMailboxId: integer('to_mailbox_id')
      .notNull()
      .references(() => mailboxes.id, { onDelete: 'cascade' }),
    inReplyTo: text('in_reply_to').notNull(),
    referencesHeader: text('references_header').notNull(),
    subject: text('subject').notNull(),
    threadDepth: integer('thread_depth').notNull().default(1),
    scheduledAt: timestamp('scheduled_at', { withTimezone: true }).notNull(),
    status: text('status').notNull().default('pending'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (t) => [index('idx_warmup_reply_status_sched').on(t.status, t.scheduledAt)]
);

// 9. Lists
export const lists = pgTable('lists', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// 10. Leads
export const leads = pgTable(
  'leads',
  {
    id: serial('id').primaryKey(),
    listId: integer('list_id').references(() => lists.id, { onDelete: 'set null' }),
    email: text('email').notNull(),
    firstName: text('first_name'),
    lastName: text('last_name'),
    company: text('company'),
    customFieldsJson: jsonb('custom_fields_json').default({}),
    status: text('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (t) => [
    uniqueIndex('idx_leads_list_email').on(t.listId, t.email),
    index('idx_leads_email').on(t.email),
  ]
);

// 11. Verification Results
export const verificationResults = pgTable('verification_results', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  verdict: text('verdict').notNull(),
  score: integer('score').notNull(),
  reason: text('reason'),
  checksJson: jsonb('checks_json').notNull(),
  suggestion: text('suggestion'),
  transcriptJson: jsonb('transcript_json').notNull(),
  checkedAt: timestamp('checked_at', { withTimezone: true }).defaultNow(),
});

// 12. Domain Cache
export const domainCache = pgTable('domain_cache', {
  domain: text('domain').primaryKey(),
  isCatchall: boolean('is_catchall'),
  mxRecordsJson: jsonb('mx_records_json'),
  provider: text('provider'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

// 13. Campaigns
export const campaigns = pgTable('campaigns', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  status: text('status').notNull().default('draft'),
  listId: integer('list_id').references(() => lists.id, { onDelete: 'set null' }),
  sendPolicy: text('send_policy').notNull().default('deliverable_only'),
  timezone: text('timezone').notNull().default('UTC'),
  sendDaysJson: jsonb('send_days_json').default([1, 2, 3, 4, 5]),
  windowStart: text('window_start').notNull().default('09:00'),
  windowEnd: text('window_end').notNull().default('17:00'),
  minGapSeconds: integer('min_gap_seconds').notNull().default(90),
  maxGapSeconds: integer('max_gap_seconds').notNull().default(240),
  dailyCapPerMailbox: integer('daily_cap_per_mailbox').notNull().default(50),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

// 14. Campaign Mailboxes
export const campaignMailboxes = pgTable(
  'campaign_mailboxes',
  {
    campaignId: integer('campaign_id')
      .notNull()
      .references(() => campaigns.id, { onDelete: 'cascade' }),
    mailboxId: integer('mailbox_id')
      .notNull()
      .references(() => mailboxes.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.campaignId, t.mailboxId] })]
);

// 15. Sequence Steps
export const sequenceSteps = pgTable('sequence_steps', {
  id: serial('id').primaryKey(),
  campaignId: integer('campaign_id')
    .notNull()
    .references(() => campaigns.id, { onDelete: 'cascade' }),
  stepNumber: integer('step_number').notNull(),
  delayDays: integer('delay_days').notNull().default(0),
  condition: text('condition').notNull().default('if_no_reply'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// 16. Step Variants
export const stepVariants = pgTable('step_variants', {
  id: serial('id').primaryKey(),
  sequenceStepId: integer('sequence_step_id')
    .notNull()
    .references(() => sequenceSteps.id, { onDelete: 'cascade' }),
  variantLetter: text('variant_letter').notNull().default('A'),
  subject: text('subject').notNull(),
  bodyHtml: text('body_html').notNull(),
  bodyText: text('body_text'),
  weight: integer('weight').notNull().default(1),
});

// 17. Lead Steps
export const leadSteps = pgTable(
  'lead_steps',
  {
    id: serial('id').primaryKey(),
    campaignId: integer('campaign_id')
      .notNull()
      .references(() => campaigns.id, { onDelete: 'cascade' }),
    leadId: integer('lead_id')
      .notNull()
      .references(() => leads.id, { onDelete: 'cascade' }),
    sequenceStepId: integer('sequence_step_id')
      .notNull()
      .references(() => sequenceSteps.id, { onDelete: 'cascade' }),
    variantId: integer('variant_id').references(() => stepVariants.id),
    mailboxId: integer('mailbox_id').references(() => mailboxes.id, { onDelete: 'set null' }),
    status: text('status').notNull().default('pending'),
    scheduledAt: timestamp('scheduled_at', { withTimezone: true }).notNull(),
    sentAt: timestamp('sent_at', { withTimezone: true }),
    messageId: text('message_id'),
    threadMessageId: text('thread_message_id'),
    openToken: text('open_token').unique(),
    retryCount: integer('retry_count').notNull().default(0),
    nextRetryAt: timestamp('next_retry_at', { withTimezone: true }),
    lastError: text('last_error'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (t) => [
    uniqueIndex('idx_lead_steps_lead_seq').on(t.leadId, t.sequenceStepId),
    index('idx_lead_steps_status_sched').on(t.status, t.scheduledAt),
  ]
);

// 18. Email Events
export const emailEvents = pgTable(
  'email_events',
  {
    id: serial('id').primaryKey(),
    leadStepId: integer('lead_step_id')
      .notNull()
      .references(() => leadSteps.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    token: text('token'),
    timestamp: timestamp('timestamp', { withTimezone: true }).defaultNow(),
    metaJson: jsonb('meta_json').default({}),
  },
  (t) => [index('idx_email_events_lead_step_type').on(t.leadStepId, t.type)]
);

// 19. Tracking Links
export const trackingLinks = pgTable('tracking_links', {
  id: serial('id').primaryKey(),
  leadStepId: integer('lead_step_id')
    .notNull()
    .references(() => leadSteps.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  originalUrl: text('original_url').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// 20. Replies
export const replies = pgTable('replies', {
  id: serial('id').primaryKey(),
  leadStepId: integer('lead_step_id').references(() => leadSteps.id, { onDelete: 'set null' }),
  mailboxId: integer('mailbox_id').references(() => mailboxes.id, { onDelete: 'set null' }),
  leadId: integer('lead_id').references(() => leads.id, { onDelete: 'set null' }),
  fromEmail: text('from_email').notNull(),
  subject: text('subject'),
  snippet: text('snippet'),
  bodyText: text('body_text'),
  isAutoReply: boolean('is_auto_reply').notNull().default(false),
  label: text('label').notNull().default('neutral'),
  handled: boolean('handled').notNull().default(false),
  receivedAt: timestamp('received_at', { withTimezone: true }).defaultNow(),
});

// 21. Suppression
export const suppression = pgTable('suppression', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  reason: text('reason').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// 22. Mailbox Sync
export const mailboxSync = pgTable(
  'mailbox_sync',
  {
    mailboxId: integer('mailbox_id')
      .notNull()
      .references(() => mailboxes.id, { onDelete: 'cascade' }),
    folder: text('folder').notNull().default('INBOX'),
    lastUid: integer('last_uid').notNull().default(0),
    uidvalidity: text('uidvalidity'),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.mailboxId, t.folder] })]
);

// 23. Verification Retries
export const verificationRetries = pgTable(
  'verification_retries',
  {
    id: serial('id').primaryKey(),
    email: text('email').notNull().unique(),
    attempt: integer('attempt').notNull().default(1),
    nextRetryAt: timestamp('next_retry_at', { withTimezone: true }).notNull(),
    status: text('status').notNull().default('pending'),
    lastError: text('last_error'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  },
  (t) => [index('idx_verification_retries_status').on(t.status, t.nextRetryAt)]
);
