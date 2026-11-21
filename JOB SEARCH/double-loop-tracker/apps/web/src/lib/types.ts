export type PartyRole = 'client' | 'broker' | 'underwriter';

export type DealStatus =
  | 'draft'
  | 'requested'
  | 'received'
  | 'with_underwriter'
  | 'approved'
  | 'referred'
  | 'declined'
  | 'closed';

export type DocumentCategory =
  | 'submission'
  | 'supporting'
  | 'correspondence'
  | 'endorsement'
  | 'other';

export type NudgeTarget = 'client' | 'underwriter';

export interface Firm {
  id: string;
  name: string;
  slug: string;
  email_domain: string | null;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  firm_id: string | null;
  full_name: string | null;
  email: string | null;
  role: PartyRole;
  phone: string | null;
  avatar_url: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface Deal {
  id: string;
  firm_id: string;
  reference: string;
  title: string;
  status: DealStatus;
  client_id: string | null;
  broker_id: string;
  underwriter_id: string | null;
  inception_date: string | null;
  renewal_date: string | null;
  expiry_date: string | null;
  sum_insured: number | null;
  premium: number | null;
  currency: string;
  risk_class: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  // Relations (populated via joins)
  client?: Profile | null;
  broker?: Profile;
  underwriter?: Profile | null;
  parties?: DealParty[];
  documents?: Document[];
}

export interface DealParty {
  id: string;
  deal_id: string;
  profile_id: string;
  role: PartyRole;
  is_primary: boolean;
  email_override: string | null;
  created_at: string;
  profile?: Profile;
}

export interface Document {
  id: string;
  deal_id: string;
  uploaded_by: string;
  category: DocumentCategory;
  filename: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  extracted: Record<string, unknown>;
  version: number;
  supersedes_id: string | null;
  created_at: string;
  uploader?: Profile;
}

export interface Nudge {
  id: string;
  deal_id: string;
  sent_by: string;
  target: NudgeTarget;
  channel: string;
  subject: string | null;
  body: string | null;
  sent_at: string;
  delivered_at: string | null;
  opened_at: string | null;
  clicked_at: string | null;
}

export interface StatusHistory {
  id: string;
  deal_id: string;
  changed_by: string;
  from_status: DealStatus | null;
  to_status: DealStatus;
  reason: string | null;
  created_at: string;
  changer?: Profile;
}

export interface PortalLink {
  id: string;
  deal_id: string;
  party_role: PartyRole;
  token: string;
  email: string;
  expires_at: string;
  used_at: string | null;
  created_at: string;
}

// Kanban column config
export const KANBAN_COLUMNS: { id: DealStatus; label: string; order: number }[] = [
  { id: 'draft', label: 'Draft', order: 0 },
  { id: 'requested', label: 'Requested', order: 1 },
  { id: 'received', label: 'Received', order: 2 },
  { id: 'with_underwriter', label: 'With Underwriter', order: 3 },
  { id: 'approved', label: 'Approved', order: 4 },
  { id: 'referred', label: 'Referred', order: 5 },
  { id: 'declined', label: 'Declined', order: 6 },
  { id: 'closed', label: 'Closed', order: 7 },
];

export const STATUS_COLORS: Record<DealStatus, string> = {
  draft: 'bg-gray-100 text-gray-700',
  requested: 'bg-blue-100 text-blue-700',
  received: 'bg-indigo-100 text-indigo-700',
  with_underwriter: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  referred: 'bg-purple-100 text-purple-700',
  declined: 'bg-red-100 text-red-700',
  closed: 'bg-slate-100 text-slate-700',
};

export const ROLE_LABELS: Record<PartyRole, string> = {
  client: 'Client',
  broker: 'Broker',
  underwriter: 'Underwriter',
};

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  submission: 'Submission Pack',
  supporting: 'Supporting Docs',
  correspondence: 'Correspondence',
  endorsement: 'Endorsement',
  other: 'Other',
};