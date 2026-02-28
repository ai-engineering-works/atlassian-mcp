/**
 * Jira API Types
 */

/**
 * Issue
 */
export interface JiraIssue {
  id: string;
  key: string;
  self: string;
  fields: JiraIssueFields;
  renderedFields?: Record<string, unknown>;
  transitions?: JiraTransition[];
  operations?: unknown[];
  schema?: Record<string, unknown>;
  names?: Record<string, unknown>;
  expand?: string;
}

/**
 * Issue Fields
 */
export interface JiraIssueFields {
  summary: string;
  issuetype: JiraIssueType;
  project: JiraProject;
  status?: JiraStatus;
  priority?: JiraPriority;
  description?: JiraDocStructure;
  creator?: JiraUser;
  reporter?: JiraUser;
  assignee?: JiraUser | null;
  created?: string;
  updated?: string;
  resolutiondate?: string;
  duedate?: string;
  resolution?: JiraResolution;
  labels?: string[];
  components?: Array<{ name: string; description?: string }>;
  environment?: string;
  timetracking?: JiraTimeTracking;
  attachment?: Array<{ filename: string; content: string }>;
  comment?: { comments: JiraComment[]; start: number; max: number; total: number };
  worklog?: JiraWorklog;
  votes?: { votes: number; hasVoted: boolean; self: string };
  watches?: { watchCount: number; isWatching: boolean; self: string };
  parent?: JiraIssueRef;
  subtasks?: JiraIssueRef[];
  issuelinks?: Array<{
    id: string;
    type: { name: string; inward: string; outward: string };
    outwardIssue?: JiraIssueRef;
    inwardIssue?: JiraIssueRef;
  }>;
  [key: string]: unknown;
}

/**
 * Issue Type
 */
export interface JiraIssueType {
  self: string;
  id: string;
  description: string;
  iconUrl: string;
  name: string;
  subtask: boolean;
  avatarId?: number;
}

/**
 * Project
 */
export interface JiraProject {
  self: string;
  id: string;
  key: string;
  name: string;
  description?: string;
  projectTypeKey: string;
  lead?: JiraUser;
  avatarUrls?: Record<string, string>;
}

/**
 * Status
 */
export interface JiraStatus {
  self: string;
  description: string;
  iconUrl: string;
  name: string;
  id: string;
  statusCategory: {
    self: string;
    id: number;
    key: string;
    colorName: string;
    name: string;
  };
}

/**
 * Priority
 */
export interface JiraPriority {
  self: string;
  iconUrl: string;
  name: string;
  id: string;
}

/**
 * Resolution
 */
export interface JiraResolution {
  self: string;
  id: string;
  description: string;
  name: string;
}

/**
 * User
 */
export interface JiraUser {
  self: string;
  key: string;
  name: string;
  emailAddress: string;
  displayName: string;
  active: boolean;
  timeZone?: string;
  avatarUrls?: Record<string, string>;
}

/**
 * Issue Reference (simplified)
 */
export interface JiraIssueRef {
  id: string;
  key: string;
  self: string;
  fields: {
    summary: string;
    issuetype: JiraIssueType;
    status?: JiraStatus;
    priority?: JiraPriority;
  };
}

/**
 * Comment
 */
export interface JiraComment {
  id: string;
  self: string;
  body: JiraDocStructure | string;
  created: string;
  updated: string;
  author: JiraUser;
  updateAuthor?: JiraUser;
  jsdPublic?: boolean;
  visibility?: {
    type: string;
    value?: string;
  };
}

/**
 * Worklog
 */
export interface JiraWorklog {
  startAt: number;
  maxResults: number;
  total: number;
  worklogs: Array<{
    id: string;
    self: string;
    author: JiraUser;
    updateAuthor: JiraUser;
    comment?: string;
    created: string;
    updated: string;
    started: string;
    timeSpent: string;
    timeSpentSeconds: number;
  }>;
}

/**
 * Time Tracking
 */
export interface JiraTimeTracking {
  originalEstimate: string;
  remainingEstimate: string;
  timeSpent: string;
  originalEstimateSeconds: number;
  remainingEstimateSeconds: number;
  timeSpentSeconds: number;
}

/**
 * Transition
 */
export interface JiraTransition {
  id: string;
  name: string;
  to: {
    self: string;
    description: string;
    iconUrl: string;
    name: string;
    id: string;
    statusCategory: {
      self: string;
      id: number;
      key: string;
      colorName: string;
      name: string;
    };
  };
  fields?: Record<string, unknown>;
  isInitial?: boolean;
  isAvailable?: boolean;
  isGlobal?: boolean;
  isConditional?: boolean;
}

/**
 * Document Structure (for description/comments)
 */
export interface JiraDocStructure {
  version: number;
  type: string;
  content: Array<{
    type: string;
    text?: string;
    content?: Array<{
      type: string;
      text?: string;
      marks?: Array<{ type: string }>;
    }>;
  }>;
}

/**
 * Search Response
 */
export interface JiraSearchResponse {
  startAt: number;
  maxResults: number;
  total: number;
  issues: JiraIssue[];
  expand?: string;
}

/**
 * Create Issue Options
 */
export interface CreateIssueOptions {
  project_key: string;
  issue_type: string;
  summary: string;
  description?: string;
  priority?: string;
  labels?: string[];
  components?: string[];
  assignee?: string;
  reporter?: string;
}

/**
 * Update Issue Options
 */
export interface UpdateIssueOptions {
  issue_id: string;
  summary?: string;
  description?: string;
  priority?: string;
  labels?: string[];
  components?: string[];
  assignee?: string;
}

/**
 * Add Comment Options
 */
export interface AddCommentOptions {
  issue_id: string;
  body: string;
  visibility?: {
    type: "role" | "group";
    value: string;
  };
}

/**
 * Transition Issue Options
 */
export interface TransitionIssueOptions {
  issue_id: string;
  transition: string;
  comment?: string;
  fields?: Record<string, unknown>;
}

/**
 * Search Issues Options
 */
export interface SearchIssuesOptions {
  jql: string;
  fields?: string[];
  max_results?: number;
  start_at?: number;
  expand?: string[];
}
