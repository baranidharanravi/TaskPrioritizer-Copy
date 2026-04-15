import { render, screen } from "@testing-library/react";
import DelegateDropPage from "../pages/developer/DelegateDropPage";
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
  },
}));

describe("DelegateDropPage (minimal)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders page and loads tasks", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 1,
          title: "Task A",
          status: "CREATED",
          dropped: false,
          quadrant: "Q1_DO_FIRST",
        },
      ],
    });

    render(<DelegateDropPage />);

    // Page heading
    expect(
      await screen.findByText(/delegate & drop requests/i)
    ).toBeInTheDocument();

    // Task appears in select dropdown
    expect(
      screen.getAllByText("Task A")[0]
    ).toBeInTheDocument();
  });
});