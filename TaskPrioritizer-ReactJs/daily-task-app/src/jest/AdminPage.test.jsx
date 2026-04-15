import { render, screen, fireEvent, within } from "@testing-library/react";
import UsersPage from "../pages/admin/UsersPage";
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
    patch: jest.fn(),
  },
}));

describe("UsersPage (minimal tests)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders page and loads users", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 1,
          username: "john",
          email: "john@gmail.com",
          enabled: true,
          roles: [{ name: "ROLE_MANAGER" }],
        },
      ],
    });

    render(<UsersPage />);

    expect(
      await screen.findByText(/user management/i)
    ).toBeInTheDocument();

    // ✅ Scope assertions to the users table
    const row = screen.getByText("john").closest("tr");

    expect(within(row).getByText("john")).toBeInTheDocument();
    expect(within(row).getByText("john@gmail.com")).toBeInTheDocument();
    expect(within(row).getByText("Manager")).toBeInTheDocument();
    expect(within(row).getByText(/active/i)).toBeInTheDocument();
  });

  test("opens enable/disable confirmation popup", async () => {
    api.get.mockResolvedValueOnce({
      data: [
        {
          id: 2,
          username: "dev1",
          email: "dev1@gmail.com",
          enabled: true,
          roles: [{ name: "ROLE_DEVELOPER" }],
        },
      ],
    });

    render(<UsersPage />);

    fireEvent.click(
      await screen.findByRole("button", { name: /disable/i })
    );

    expect(
      screen.getByText(/disable dev1/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /confirm/i })
    ).toBeInTheDocument();
  });
});