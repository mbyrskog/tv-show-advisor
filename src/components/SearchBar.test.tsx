import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SearchBar } from "./SearchBar";

describe("SearchBar", () => {
  it("keeps the search button disabled until there is real text", async () => {
    const user = userEvent.setup();
    render(<SearchBar onSubmit={vi.fn()} />);
    const button = screen.getByRole("button", { name: "Search" });

    expect(button).toBeDisabled();
    await user.type(screen.getByRole("searchbox"), "   ");
    expect(button).toBeDisabled();
  });

  it("submits the trimmed query and clears the input", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<SearchBar onSubmit={onSubmit} />);
    const input = screen.getByRole("searchbox");

    await user.type(input, "  Dark  ");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(onSubmit).toHaveBeenCalledWith("Dark");
    expect(input).toHaveValue("");
  });
});
