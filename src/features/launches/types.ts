// The parts of a Launch Library 2 "list mode" launch that the app uses.
export type Launch = {
  id: string;
  name: string;
  /** Planned launch time (ISO 8601), "NET" = no earlier than. */
  net: string;
  status: {name: string; abbrev: string};
  lsp_name: string | null;
  mission_type: string | null;
  location: string | null;
  pad: string | null;
  image: string | null;
};

export type LaunchListResponse = {results?: Launch[]};
