import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeTVShow } from "../test/fixtures";
import { TVShowDetail } from "./TVShowDetail";

describe("TVShowDetail", () => {
  it("shows the rating converted to a five-star scale", () => {
    render(
      <TVShowDetail
        tvShow={makeTVShow({ id: 1, name: "Dark", vote_average: 8.4 })}
      />,
    );

    expect(screen.getByText("4.2/5")).toBeInTheDocument();
  });

  it("says when there is no rating", () => {
    render(
      <TVShowDetail
        tvShow={makeTVShow({ id: 1, name: "Dark", vote_average: 0 })}
      />,
    );

    expect(screen.getByText("No rating yet")).toBeInTheDocument();
  });

  it("falls back to a placeholder when the overview is empty", () => {
    render(
      <TVShowDetail
        tvShow={makeTVShow({ id: 1, name: "Dark", overview: "" })}
      />,
    );

    expect(screen.getByText("No overview available.")).toBeInTheDocument();
  });
});
