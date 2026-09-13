import { useState } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Modal } from "./Modal";

afterEach(() => {
  cleanup();
});

describe("Modal keyboard behavior", () => {
  it("focuses Close initially and restores the opener after Escape", async () => {
    const user = userEvent.setup();

    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Open details</button>
          {open ? (
            <Modal title="Details" onClose={() => setOpen(false)}>
              <input aria-label="Detail field" />
            </Modal>
          ) : null}
        </>
      );
    }

    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Open details" });
    await user.click(opener);

    const dialog = screen.getByRole("dialog", { name: "Details" });
    expect(within(dialog).getByRole("button", { name: "Close" })).toHaveFocus();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog", { name: "Details" })).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("confines forward and reverse Tab movement to the dialog", async () => {
    const user = userEvent.setup();

    render(
      <Modal title="Edit customer" onClose={() => undefined}>
        <input aria-label="Customer name" />
        <button type="button">Save</button>
      </Modal>
    );

    const dialog = screen.getByRole("dialog", { name: "Edit customer" });
    const close = within(dialog).getByRole("button", { name: "Close" });
    const save = within(dialog).getByRole("button", { name: "Save" });
    expect(close).toHaveFocus();

    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(save).toHaveFocus();

    await user.tab();
    expect(close).toHaveFocus();
  });

  it("keeps input focus on rerender and calls the latest onClose", async () => {
    const user = userEvent.setup();
    const firstOnClose = vi.fn();
    const latestOnClose = vi.fn();
    const { rerender } = render(
      <Modal title="Original title" onClose={firstOnClose}>
        <input aria-label="Customer email" />
      </Modal>
    );

    const input = screen.getByRole("textbox", { name: "Customer email" });
    await user.click(input);
    expect(input).toHaveFocus();

    rerender(
      <Modal title="Updated title" onClose={latestOnClose}>
        <input aria-label="Customer email" />
      </Modal>
    );

    expect(screen.getByRole("textbox", { name: "Customer email" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(firstOnClose).not.toHaveBeenCalled();
    expect(latestOnClose).toHaveBeenCalledOnce();
  });

  it("removes the keyboard listener on unmount", () => {
    const onClose = vi.fn();
    const { unmount } = render(
      <Modal title="Temporary" onClose={onClose}>
        <span>Temporary content</span>
      </Modal>
    );

    unmount();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

    expect(onClose).not.toHaveBeenCalled();
  });
});

