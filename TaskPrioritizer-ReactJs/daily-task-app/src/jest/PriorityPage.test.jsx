import { render, screen, fireEvent } from "@testing-library/react";
import PriorityPage from "../pages/developer/PriorityPage";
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
    patch: jest.fn(),
  },
}));

describe("PriorityPage (minimal tests)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders page and loads tasks", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 1,
          title: "Test Priority Task",
          quadrant: "Q1_DO_FIRST",
          status: "IN_PROGRESS",
          quadrantOverridden: false,
        },
      ],
    });

    render(<PriorityPage />);

    // Page heading
    expect(
      await screen.findByText(/priority override/i)
    ).toBeInTheDocument();

    // Task card
    expect(
      screen.getByText("Test Priority Task")
    ).toBeInTheDocument();
  });

  test("opens override priority modal", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 1,
          title: "Override Task",
          quadrant: "Q2_SCHEDULE",
          status: "IN_PROGRESS",
          quadrantOverridden: false,
        },
      ],
    });

    render(<PriorityPage />);

    // Click Override Priority button
    fireEvent.click(
      await screen.findByRole("button", {
        name: /override priority/i,
      })
    );

    // Modal-specific content
    expect(
      screen.getByText(/apply override/i)
    ).toBeInTheDocument();
  });
});
