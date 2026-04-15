import { render, screen, fireEvent } from "@testing-library/react";
import RequestsPage from "../pages/manager/RequestsPage";
import api from "../api/axios";

/* ✅ Mock Layout */
jest.mock("../components/Layout.jsx", () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

/* ✅ Mock axios */
jest.mock("../api/axios.js", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

describe("RequestsPage (minimal tests)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders page and loads delegation requests", async () => {
    api.get.mockResolvedValueOnce({
      data: {
        delegations: [
          {
            id: 1,
            status: "PENDING",
            reason: "Need help",
            createdAt: "2025-04-01T10:00:00Z",
            task: { title: "Fix bug" },
            requestedBy: { username: "dev1" },
          },
        ],
        drops: [],
      },
    });

    render(<RequestsPage />);

    expect(
      await screen.findByText(/pending requests/i)
    ).toBeInTheDocument();

    expect(screen.getByText("Fix bug")).toBeInTheDocument();
    expect(screen.getByText("dev1")).toBeInTheDocument();
    expect(screen.getByText("PENDING")).toBeInTheDocument();
  });

  test("opens approval confirmation modal", async () => {
    api.get.mockResolvedValueOnce({
      data: {
        delegations: [
          {
            id: 2,
            status: "PENDING",
            reason: "Too much workload",
            createdAt: "2025-04-01T10:00:00Z",
            task: { title: "Write tests" },
            requestedBy: { username: "dev2" },
          },
        ],
        drops: [],
      },
    });

    render(<RequestsPage />);

    // Click Approve button
    fireEvent.click(
      await screen.findByRole("button", { name: /approve/i })
    );

    // ✅ Modal confirmation content
    expect(
      screen.getByText(/approve request/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /confirm/i })
    ).toBeInTheDocument();
  });
});