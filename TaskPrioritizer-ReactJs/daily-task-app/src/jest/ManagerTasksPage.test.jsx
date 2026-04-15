import { render, screen, fireEvent } from "@testing-library/react";
import ManagerDashboard from "../pages/manager/ManagerDashboard";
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

describe("ManagerDashboard (minimal tests)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers(); // for setInterval
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  test("renders dashboard after loading", async () => {
    api.get
      // dashboard
      .mockResolvedValueOnce({
        data: {
          totalTasks: 10,
          completedTasks: 5,
          inProgressTasks: 3,
          blockedTasks: 1,
          overdueTasks: 1,
        },
      })
      // pending requests
      .mockResolvedValueOnce({
        data: { delegations: [], drops: [] },
      })
      // team productivity
      .mockResolvedValueOnce({
        data: { developerScores: [] },
      });

    render(<ManagerDashboard />);

    // ✅ Wait for dashboard heading (fixes act warning)
    expect(
      await screen.findByText(/dashboard/i)
    ).toBeInTheDocument();

    // ✅ One stat is enough (minimal)
    expect(
      screen.getByText(/total tasks/i)
    ).toBeInTheDocument();
  });

  test("shows team productivity row and opens trend modal", async () => {
    api.get
      // dashboard
      .mockResolvedValueOnce({
        data: {
          totalTasks: 1,
          completedTasks: 1,
          inProgressTasks: 0,
          blockedTasks: 0,
          overdueTasks: 0,
        },
      })
      // pending requests
      .mockResolvedValueOnce({
        data: { delegations: [], drops: [] },
      })
      // team productivity
      .mockResolvedValueOnce({
        data: {
          developerScores: [
            {
              developerId: 1,
              rank: 1,
              username: "dev1",
              score: 75,
              grade: "B",
              tasksCompletedThisWeek: 5,
              tasksCompletedOnTime: 4,
              blockedOccurrences: 0,
            },
          ],
        },
      })
      // trend API
      .mockResolvedValueOnce({
        data: {
          username: "dev1",
          weeklyScores: [
            { weekStart: "W1", score: 70 },
            { weekStart: "W2", score: 75 },
          ],
        },
      });

    render(<ManagerDashboard />);

    // ✅ Wait for table row
    expect(
      await screen.findByText("dev1")
    ).toBeInTheDocument();

    // ✅ Open trend modal
    fireEvent.click(
      screen.getByRole("button", { name: /trend/i })
    );

    expect(
      await screen.findByText(/4 week trend/i)
    ).toBeInTheDocument();
  });
});
