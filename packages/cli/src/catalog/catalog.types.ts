export type Design = { id: string; name?: string | undefined };

export type Hit = Design & { description: string };

export type Found = { close: boolean; nearest: string | undefined; hits: Hit[] };

export type PlacedFile = { path: string; content: string };

export type Placed = {
  name: string | undefined;
  files: PlacedFile[];
  packages: string[];
  exports: string[];
  uses: string[];
};

export type Copy = {
  design: Design;
  into: string;
  paths: string[];
  exports: string[];
  uses: string[];
  missing: string[];
};
