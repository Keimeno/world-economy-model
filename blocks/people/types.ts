// Population by sex and single age, passed between blocks. Owned by the lead.

export type People = {
  /** Place code, for example DE. */
  readonly place: string;
  /** First year. Figures are persons on 1 January. */
  readonly from: number;
  /** [year - from][age], ages 0 to 100; 100 means 100 and older. */
  readonly men: readonly Float64Array[];
  readonly women: readonly Float64Array[];
};
