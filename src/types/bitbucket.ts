/**
 * Bitbucket API Types
 */

/**
 * Repository
 */
export interface BitbucketRepository {
  uuid: string;
  type: string;
  full_name: string;
  name: string;
  slug: string;
  description: string;
  scm: string;
  website: string | null;
  owner: BitbucketUser;
  created_on: string;
  updated_on: string;
  size: number;
  links: BitbucketLinks;
}

/**
 * User
 */
export interface BitbucketUser {
  username: string;
  display_name: string;
  uuid: string;
  type: string;
  nickname: string;
  links: BitbucketLinks;
}

/**
 * Pull Request
 */
export interface BitbucketPullRequest {
  id: number;
  title: string;
  description: string;
  state: string;
  created_on: string;
  updated_on: string;
  author: BitbucketUser;
  reviewers: BitbucketUser[];
  source: BitbucketBranchRef;
  destination: BitbucketBranchRef;
  merge_commit: Record<string, unknown> | null;
  participants: Array<{
    user: BitbucketUser;
    role: string;
    approved: boolean;
  }>;
  links: BitbucketLinks;
}

/**
 * Branch Reference
 */
export interface BitbucketBranchRef {
  branch: {
    name: string;
  };
  commit: {
    hash: string;
  };
  repository: BitbucketRepository;
}

/**
 * Comment
 */
export interface BitbucketComment {
  id: number;
  content: {
    raw: string;
  };
  created_on: string;
  updated_on: string;
  user: BitbucketUser;
  links: BitbucketLinks;
}

/**
 * Pipeline
 */
export interface BitbucketPipeline {
  uuid: string;
  type: string;
  state: BitbucketPipelineState;
  created_on: string;
  completed_on: string | null;
  duration_in_seconds: number | null;
  build_seconds_used: number;
  target: BitbucketPipelineTarget;
  trigger: BitbucketPipelineTrigger;
}

/**
 * Pipeline State
 */
export interface BitbucketPipelineState {
  name: string;
  type: string;
  result: Record<string, unknown> | null;
  stage: Record<string, unknown> | null;
}

/**
 * Pipeline Target
 */
export interface BitbucketPipelineTarget {
  type: string;
  commit: {
    hash: string;
  };
  ref_name: string;
  repository: BitbucketRepository;
}

/**
 * Pipeline Trigger
 */
export interface BitbucketPipelineTrigger {
  type: string;
  actor: BitbucketUser;
}

/**
 * Paginated Response
 */
export interface BitbucketPaginatedResponse<T> {
  page: number;
  pagelen: number;
  size: number;
  values: T[];
  next: string | null;
  previous: string | null;
}

/**
 * Links
 */
export interface BitbucketLinks {
  self: { href: string };
  html: { href: string };
  avatar?: { href: string };
  pullrequests?: { href: string };
  commits?: { href: string };
  forks?: { href: string };
  watchers?: { href: string };
  diff?: { href: string };
  approve?: { href: string };
  merge?: { href: string };
  comments?: { href: string };
  activity?: { href: string };
}

/**
 * Create Pull Request Options
 */
export interface CreatePullRequestOptions {
  workspace: string;
  repo: string;
  title: string;
  source_branch: string;
  destination_branch: string;
  description?: string;
  reviewers?: string[];
  close_source_branch?: boolean;
}

/**
 * Merge Pull Request Options
 */
export interface MergePullRequestOptions {
  workspace: string;
  repo: string;
  pull_request_id: number;
  merge_strategy?: "merge_commit" | "squash" | "fast_forward";
  close_source_branch?: boolean;
  message?: string;
}

/**
 * Add Comment Options
 */
export interface AddCommentOptions {
  workspace: string;
  repo: string;
  pull_request_id: number;
  content: string;
}
