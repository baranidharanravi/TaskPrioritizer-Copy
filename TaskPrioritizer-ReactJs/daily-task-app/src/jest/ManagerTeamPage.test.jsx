import { render, screen, fireEvent } from "@testing-library/react";
import TeamPage from "../pages/manager/TeamPage";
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

describe("TeamPage (minimal tests)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders page and loads developers", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 1,
          username: "dev1",
          email: "dev1@gmail.com",
        },
      ],
    });

    render(<TeamPage />);

    // ✅ Await async state update (fixes act warning)
    expect(
      await screen.findByText(/team developers/i)
    ).toBeInTheDocument();

    expect(screen.getByText("dev1")).toBeInTheDocument();
    expect(screen.getByText("dev1@gmail.com")).toBeInTheDocument();
  });

  test("opens productivity panel when clicking view", async () => {
    api.get
      .mockResolvedValueOnce({
        data: [
          {
            id: 2,
            username: "dev2",
            email: "dev2@gmail.com",
          },
        ],
      })
      .mockResolvedValueOnce({
        data: { weeklyScores: [] },
      });

    render(<TeamPage />);

    fireEvent.click(
      await screen.findByRole("button", { name: /view/i })
    );

    expect(
      await screen.findByText(/dev2 – weekly productivity/i)
    ).toBeInTheDocument();
  });

  test("opens add developer modal", async () => {
    api.get.mockResolvedValueOnce({ data: [] });

    render(<TeamPage />);

    fireEvent.click(
      screen.getByRole("button", { name: /add developer/i })
    );

    // ✅ Assert modal-specific input (label not associated)
    expect(
      screen.getByRole("spinbutton")
    ).toBeInTheDocument();
  });
});