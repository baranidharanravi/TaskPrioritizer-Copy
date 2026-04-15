import { render, screen, fireEvent } from "@testing-library/react";
import MyTasksPage from "../pages/developer/MyTasksPage";
import api from "../api/axios";

/* ✅ Mock Layout */
jest.mock("../components/Layout", () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

/* ✅ Mock axios */
jest.mock("../api/axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    patch: jest.fn(),
  },
}));

describe("MyTasksPage (minimal tests)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /* ───────────── Load Tasks ───────────── */

  test("renders page and loads tasks", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 1,
          title: "Test Task",
          description: "Test description",
          quadrant: "Q1_DO_FIRST",
          status: "CREATED",
          deadline: null,
        },
      ],
    });

    render(<MyTasksPage />);

    expect(
      await screen.findByText(/my tasks \(1\)/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText("Test Task")
    ).toBeInTheDocument();
  });

  /* ───────────── Open Modal ───────────── */

  test("opens update status modal", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 1,
          title: "Task A",
          description: "",
          quadrant: "Q2_SCHEDULE",
          status: "IN_PROGRESS",
          deadline: null,
        },
      ],
    });

    render(<MyTasksPage />);

    fireEvent.click(
      await screen.findByRole("button", { name: /update status/i })
    );

    // ✅ Unique element only inside modal
    expect(
      screen.getByRole("button", { name: /^update$/i })
    ).toBeInTheDocument();
  });

  /* ───────────── BLOCKED Status ───────────── */

  test("shows reason textarea when BLOCKED status is selected", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 1,
          title: "Blocked Task",
          quadrant: "Q3_DELEGATE",
          status: "IN_PROGRESS",
          deadline: null,
        },
      ],
    });

    render(<MyTasksPage />);

    // Open status modal
    fireEvent.click(
      await screen.findByRole("button", { name: /update status/i })
    );

    // ✅ Pick the modal's select (last combobox)
    const modalSelect = screen.getAllByRole("combobox").at(-1);

    fireEvent.change(modalSelect, {
      target: { value: "BLOCKED" },
    });

    // ✅ Correct observable behavior
    expect(
      screen.getByPlaceholderText(/reason for blocking/i)
    ).toBeInTheDocument();

    // ✅ Browser prevents submit → no API call
    expect(api.patch).not.toHaveBeenCalled();
  });
});