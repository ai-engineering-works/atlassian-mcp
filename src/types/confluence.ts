/**
 * Confluence API Types
 */

/**
 * Page
 */
export interface ConfluencePage {
  id: string;
  title: string;
  type: string;
  status: string;
  spaceId: string;
  parentId: string | null;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  version: {
    number: number;
    message: string;
    minorEdit: boolean;
    authorId: string;
    createdAt: string;
  };
  body: {
    representation: string;
    value: string;
  };
  childTypes: {
    attachment: { value: number; limit: number };
    comment: { value: number; limit: number };
    page: { value: number; limit: number };
  };
  operations: Array<{
    operation: string;
    targetType: string;
  }>;
  _links: {
    webui: string;
    self: string;
    tinyui: string;
    edit: string;
  };
  _expandable: {
    children: string;
    descendants: string;
    metadata: string;
    history: string;
    ancestors: string;
    body: string;
    version: string;
    operations: string;
    space: string;
    permissions: string;
  };
}

/**
 * Space
 */
export interface ConfluenceSpace {
  id: string;
  key: string;
  name: string;
  type: string;
  status: string;
  description?: {
    plain: {
      value: string;
      representation: string;
    };
  };
  homepageId?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  _links: {
    webui: string;
    self: string;
  };
}

/**
 * Search Results
 */
export interface ConfluenceSearchResults {
  results: ConfluenceSearchResult[];
  start: number;
  limit: number;
  total: number;
  _links: {
    self: string;
    next?: string;
    base: string;
    context: string;
  };
}

/**
 * Search Result
 */
export interface ConfluenceSearchResult {
  entity: {
    type: string;
    id: string;
    title: string;
    status: string;
    spaceId: string;
    _links: {
      webui: string;
      self: string;
    };
  };
  excerpt: string;
  title: string;
  url: string;
  resultType: string;
}

/**
 * Page List
 */
export interface ConfluencePageList {
  results: ConfluencePage[];
  start: number;
  limit: number;
  total: number;
  _links: {
    self: string;
    next?: string;
    base: string;
    context: string;
  };
}

/**
 * Space List
 */
export interface ConfluenceSpaceList {
  results: ConfluenceSpace[];
  start: number;
  limit: number;
  total: number;
  _links: {
    self: string;
    next?: string;
    base: string;
    context: string;
  };
}

/**
 * Create Page Options
 */
export interface CreatePageOptions {
  space_id: string;
  title: string;
  content: string;
  parent_id?: string;
}

/**
 * Update Page Options
 */
export interface UpdatePageOptions {
  page_id: string;
  title?: string;
  content?: string;
  version: number;
  minor_edit?: boolean;
  message?: string;
}

/**
 * Search Options
 */
export interface SearchOptions {
  query: string;
  limit?: number;
  start?: number;
  expand?: string[];
}

/**
 * Get Page Options
 */
export interface GetPageOptions {
  page_id: string;
  include_content?: boolean;
  expand?: string[];
}

/**
 * List Pages Options
 */
export interface ListPagesOptions {
  space_id: string;
  limit?: number;
  start?: number;
  sort?: "id" | "-id" | "title" | "-title" | "created" | "-created" | "updated" | "-updated";
}

/**
 * List Spaces Options
 */
export interface ListSpacesOptions {
  limit?: number;
  start?: number;
  type?: "global" | "personal";
  status?: "current" | "archived";
}
