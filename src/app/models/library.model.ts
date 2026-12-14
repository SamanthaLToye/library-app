export interface SearchDoc {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  edition_count?: number;
}
export interface SearchResult {
  numFound: number;
  start: number;
  docs: SearchDoc[];
}

export interface WorkDescriptionObject {
  type?: string;
  value: string;
}

export interface WorkAuthorRef {
  author: {
    key: string;
  };
  type?: {
    key: string;
  };
}
export interface Work {
  key: string;
  title: string;
  description?: string | WorkDescriptionObject;
  subjects?: string[];
  covers?: number[];
  authors?: WorkAuthorRef[];
}

export interface Author {
  key: string;
  name: string;
}
