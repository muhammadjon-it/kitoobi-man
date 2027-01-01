// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataProvider } from "@/data/provider";
import { useApiForm } from "./use-api-form";

function Form() {
  const form = useApiForm({ url: "/api/x", initial: { login: "", password: "" }, secret: ["password"] });
  return (
    <form {...form.form}>
      <input aria-label="login" {...form.field("login")} />
      <input aria-label="password" type="password" {...form.field("password")} />
      <button>send</button>
      {form.failed && (
        <div role="alert">
          failed <button type="button" onClick={form.retry}>retry</button>
        </div>
      )}
    </form>
  );
}

describe("form after a failed request", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("[001-AC15] keeps the typed values except the password and offers retry after a failed request", async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new TypeError("network")).mockResolvedValueOnce(Response.json({ ok: true, data: {} }));
    vi.stubGlobal("fetch", fetchMock);
    render(<Form />, { wrapper: DataProvider });
    fireEvent.change(screen.getByLabelText("login"), { target: { value: "ali@example.com" } });
    fireEvent.change(screen.getByLabelText("password"), { target: { value: "secret-pass-1" } });
    fireEvent.click(screen.getByText("send"));

    await screen.findByRole("alert");
    expect((screen.getByLabelText("login") as HTMLInputElement).value).toBe("ali@example.com");
    expect((screen.getByLabelText("password") as HTMLInputElement).value).toBe("");

    // An empty password is not sent: it would count as a mistake. The person is asked to type it again.
    fireEvent.click(screen.getByText("retry"));
    expect(document.activeElement).toBe(screen.getByLabelText("password"));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fireEvent.change(screen.getByLabelText("password"), { target: { value: "secret-pass-1" } });
    fireEvent.click(screen.getByText("retry"));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(JSON.parse(fetchMock.mock.calls[1]![1].body)).toEqual({ login: "ali@example.com", password: "secret-pass-1" });
  });
});
