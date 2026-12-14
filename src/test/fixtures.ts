import { TVShow } from "../types/tvShow";

export const makeTVShow = (
  overrides: Partial<TVShow> & Pick<TVShow, "id" | "name">,
): TVShow => ({
  backdrop_path: null,
  overview: "Some overview",
  vote_average: 8,
  ...overrides,
});
