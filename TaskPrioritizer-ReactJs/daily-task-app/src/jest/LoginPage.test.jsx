import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";


jest.mock("../api/axios.js", () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

import api from "../api/axios.js";
import LoginPage from "../pages/LoginPage.jsx";

const mockLogin = jest.fn();
jest.mock("../context/AuthContext.jsx", () => ({
  __esModule: true,
  useAuth: () => ({ login: mockLogin }),
}));

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  __esModule: true,
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("LoginPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
   
  test("does not submit when username/email is empty", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(api.post).not.toHaveBeenCalled();
    expect(mockLogin).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test("does not submit when password is empty", async () => {
    const user = userEvent.setup();
    const { container } = render(<LoginPage />);

    const inputs = container.querySelectorAll("form input");

    await user.type(inputs[0], "barani");
    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(api.post).not.toHaveBeenCalled();
    expect(mockLogin).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

 test("successful login calls login() and navigates based on role", async () => {
    api.post.mockResolvedValueOnce({
      data: {
        firstLogin: false,
        role: "ROLE_MANAGER",
        token: "fake-token",
        user: { name: "Barani" },
      },
    });

    const user = userEvent.setup();
    const { container } = render(<LoginPage />);

    const inputs = container.querySelectorAll("form input");
    await user.type(inputs[0], "barani");
    await user.type(inputs[1], "password123");

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/auth/login", {
        usernameOrEmail: "barani",
        password: "password123",
      });
    });

    expect(mockLogin).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith("/manager/dashboard");
  });

   test("firstLogin=true shows reset password modal", async () => {
    api.post.mockResolvedValueOnce({
      data: {
        firstLogin: true,
        role: "ROLE_DEVELOPER",
      },
    });

    const user = userEvent.setup();
    const { container } = render(<LoginPage />);

    const inputs = container.querySelectorAll("form input");
    await user.type(inputs[0], "barani");
    await user.type(inputs[1], "tempPass");

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      await screen.findByText(/set new password/i)
    ).toBeInTheDocument();

    expect(mockLogin).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});