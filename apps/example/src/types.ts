export type Impossible<TProps> = {
  [K in keyof TProps]?: never;
};
