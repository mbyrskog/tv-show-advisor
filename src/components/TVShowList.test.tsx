import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeTVShow } from "../test/fixtures";
import { TVShowList } from "./TVShowList";

describe("TVShowList", () => {
  it("renders nothing when there are no recommendations", () => {
    const { container } = render(
      <TVShowList tvShowList={[]} onClickItem={vi.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("shows one card per show and reports which one was clicked", async () => {
    const dark = makeTVShow({ id: 1, name: "Dark" });
    const ozark = makeTVShow({ id: 2, name: "Ozark" });
    const onClickItem = vi.fn();
    const user = userEvent.setup();
    render(<TVShowList tvShowList={[dark, ozark]} onClickItem={onClickItem} />);

    expect(screen.getAllByRole("button")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: /Ozark/ }));

    expect(onClickItem).toHaveBeenCalledWith(ozark);
  });
});
