import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { describe, expect, it, vi } from "vitest";
import App from "../../../App";
import { createStore } from "../../../app/store";

function mount() {
  const store = createStore();
  const user = userEvent.setup();
  const click = (name: string) =>
    user.click(screen.getByRole("button", { name }));
  const display = () => screen.getByLabelText("Calculator display");
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
  return { user, click, display };
}

function response(body: object | null, status = 200) {
  return Response.json(body, { status });
}

function mockFetch(...replies: Array<Response | Promise<Response>>) {
  const fetch = vi.fn<(request: Request) => Promise<Response>>();
  replies.forEach((reply) => fetch.mockImplementationOnce(async () => reply));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

async function readRequest(request: Request) {
  expect(new URL(request.url).pathname).toBe("/api/v1/calculate");
  expect(request.method).toBe("POST");
  return request.clone().json();
}

function heldResponse() {
  let fulfill: (response: Response) => void = () => {
    throw new Error("The response promise has not been created.");
  };
  const promise = new Promise<Response>((resolve) => {
    fulfill = resolve;
  });
  return { promise, fulfill };
}

describe("calculator interaction", () => {
  it("executes a keyboard calculation immediately when the next operator is selected", async () => {
    const fetch = mockFetch(response({ result: 5 }), response({ result: 20 }));
    const { user, display } = mount();

    await user.keyboard("2+3*");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Multiply" })).toHaveAttribute(
        "aria-pressed",
        "true",
      ),
    );
    expect(display()).toHaveTextContent("5");
    await user.keyboard("4{Enter}");
    await waitFor(() => expect(display()).toHaveTextContent("20"));
    expect(await readRequest(fetch.mock.calls[0][0])).toEqual({
      operation: "add",
      a: 2,
      b: 3,
    });
    expect(await readRequest(fetch.mock.calls[1][0])).toEqual({
      operation: "multiply",
      a: 5,
      b: 4,
    });

    await user.keyboard("=7");
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(display()).toHaveTextContent(/^7$/);
  });

  it("applies a unary operation to the entered right operand", async () => {
    const fetch = mockFetch(
      response({ result: 3 }),
      response({ result: 5 }),
      response({ result: 0.05 }),
    );
    const { click, display } = mount();
    for (const key of ["2", "Add", "9", "Square root"]) await click(key);
    await waitFor(() => expect(display()).toHaveTextContent(/^3$/));
    await click("Equals");
    await waitFor(() => expect(display()).toHaveTextContent(/^5$/));
    await click("Percentage");
    await waitFor(() => expect(display()).toHaveTextContent(/^0.05$/));
    expect(await readRequest(fetch.mock.calls[0][0])).toEqual({
      operation: "sqrt",
      a: 9,
    });
    expect(await readRequest(fetch.mock.calls[1][0])).toEqual({
      operation: "add",
      a: 2,
      b: 3,
    });
    expect(await readRequest(fetch.mock.calls[2][0])).toEqual({
      operation: "percentage",
      a: 5,
    });
  });

  it("announces the service validation error and recovers on a digit", async () => {
    mockFetch(
      response(
        {
          error: {
            code: "DIVISION_BY_ZERO",
            message: "Cannot divide by zero.",
          },
        },
        422,
      ),
    );
    const { user, display } = mount();
    await user.keyboard("2/0=");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Cannot divide by zero.",
    );
    await user.keyboard("4");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(display()).toHaveTextContent(/^4$/);
  });

  it("shows a recoverable network failure", async () => {
    mockFetch().mockRejectedValueOnce(new TypeError("Failed to fetch"));
    const { user, display } = mount();
    await user.keyboard("2+3=");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not reach the calculator service.",
    );
    await user.keyboard("{Escape}");
    expect(display()).toHaveTextContent(/^0$/);
  });

  it.each([
    [
      "server error",
      500,
      { error: { code: "INTERNAL_ERROR", message: "Private detail" } },
    ],
    ["malformed success", 200, null],
  ] as const)("handles a %s", async (_label, status, payload) => {
    mockFetch(response(payload, status));
    const { click } = mount();
    await click("Square root");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The calculation could not be completed.",
    );
  });

  it("suppresses duplicates, aborts on clear and ignores a late response", async () => {
    const first = heldResponse();
    const second = heldResponse();
    const fetch = mockFetch(first.promise, second.promise);
    const { user, display } = mount();

    await user.keyboard("2+3==");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Equals" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.getByText("Calculating")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(fetch.mock.calls[0][0].signal.aborted).toBe(true);
    expect(display()).toHaveTextContent(/^0$/);

    await user.keyboard("4+7=");
    expect(fetch).toHaveBeenCalledTimes(2);
    await act(async () => {
      first.fulfill(response({ result: 5 }));
    });
    expect(display()).toHaveTextContent(/^7$/);
    await act(async () => {
      second.fulfill(response({ result: 11 }));
    });
    expect(display()).toHaveTextContent(/^11$/);
  });

  it("preserves native focused-button activation and ignores modified shortcuts", async () => {
    const fetch = mockFetch();
    const { user, click, display } = mount();
    await user.tab();
    const toggle = screen.getByRole("button", { name: "Light theme" });
    expect(toggle).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("main")).toHaveAttribute("data-theme", "light");
    await click("1");
    await user.keyboard("{Enter}{Control>}2{/Control}");
    expect(display()).toHaveTextContent(/^11$/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("accepts key activation from a touch pointer", async () => {
    const fetch = mockFetch(response({ result: 3 }));
    const { user, display } = mount();
    await user.pointer([
      { keys: "[TouchA]", target: screen.getByRole("button", { name: "9" }) },
      {
        keys: "[TouchA]",
        target: screen.getByRole("button", { name: "Square root" }),
      },
    ]);
    await waitFor(() => expect(display()).toHaveTextContent(/^3$/));
    expect(await readRequest(fetch.mock.calls[0][0])).toEqual({
      operation: "sqrt",
      a: 9,
    });
  });
});
