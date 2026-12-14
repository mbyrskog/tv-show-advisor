import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import * as tvShowService from "./services/tvShowService";
import { makeTVShow } from "./test/fixtures";
import { TVShow } from "./types/tvShow";

vi.mock("./services/tvShowService", () => ({
  fetchPopular: vi.fn(),
  fetchRecommendations: vi.fn(),
  fetchByTitle: vi.fn(),
}));

const service = vi.mocked(tvShowService);

const breakingBad = makeTVShow({ id: 1, name: "Breaking Bad" });
const betterCallSaul = makeTVShow({ id: 2, name: "Better Call Saul" });
const ozark = makeTVShow({ id: 3, name: "Ozark" });
const dark = makeTVShow({ id: 10, name: "Dark" });

const currentTitle = (name: string) =>
  screen.findByRole("heading", { level: 4, name });

const search = async (user: ReturnType<typeof userEvent.setup>, q: string) => {
  await user.type(
    screen.getByRole("searchbox", { name: "Search TV shows" }),
    q,
  );
  await user.click(screen.getByRole("button", { name: "Search" }));
};

describe("App", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    service.fetchPopular.mockResolvedValue([breakingBad, ozark]);
    service.fetchRecommendations.mockResolvedValue([betterCallSaul, ozark]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows the most popular show and its recommendations", async () => {
    render(<App />);

    expect(await currentTitle("Breaking Bad")).toBeInTheDocument();
    expect(await screen.findByText("Better Call Saul")).toBeInTheDocument();
    expect(service.fetchRecommendations).toHaveBeenCalledWith(1);
  });

  it("shows an error with a working retry button when loading fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    service.fetchPopular
      .mockRejectedValueOnce(new Error("Network down"))
      .mockResolvedValueOnce([breakingBad]);
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByText("Could not load TV shows."),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(
        "Something went wrong when fetching the popular TV shows",
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await currentTitle("Breaking Bad")).toBeInTheDocument();
  });

  it("shows the first search result and fetches its recommendations", async () => {
    service.fetchByTitle.mockResolvedValue([dark]);
    const user = userEvent.setup();
    render(<App />);
    await currentTitle("Breaking Bad");

    await search(user, "dark");

    expect(await currentTitle("Dark")).toBeInTheDocument();
    expect(service.fetchByTitle).toHaveBeenCalledWith("dark");
    await waitFor(() =>
      expect(service.fetchRecommendations).toHaveBeenLastCalledWith(10),
    );
  });

  it("warns and keeps the current show when the search finds nothing", async () => {
    service.fetchByTitle.mockResolvedValue([]);
    const user = userEvent.setup();
    render(<App />);
    await currentTitle("Breaking Bad");

    await search(user, "xyz");

    expect(
      await screen.findByText('No TV show found for "xyz"'),
    ).toBeInTheDocument();
    expect(await currentTitle("Breaking Bad")).toBeInTheDocument();
  });

  it("switches to a recommendation when it is clicked", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      await screen.findByRole("button", { name: /Better Call Saul/ }),
    );

    expect(await currentTitle("Better Call Saul")).toBeInTheDocument();
    await waitFor(() =>
      expect(service.fetchRecommendations).toHaveBeenLastCalledWith(2),
    );
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it("ignores an older search that finishes after a newer one", async () => {
    let resolveSlowSearch: (shows: TVShow[]) => void = () => {};
    service.fetchByTitle
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSlowSearch = resolve;
          }),
      )
      .mockResolvedValueOnce([dark]);
    const user = userEvent.setup();
    render(<App />);
    await currentTitle("Breaking Bad");

    await search(user, "slow");
    await search(user, "dark");
    expect(await currentTitle("Dark")).toBeInTheDocument();

    await act(async () => {
      resolveSlowSearch([makeTVShow({ id: 20, name: "Slow Show" })]);
    });

    expect(screen.getByRole("heading", { level: 4 })).toHaveTextContent("Dark");
  });
});
