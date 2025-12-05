import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import Login from "../Components/Login";

jest.mock("react-router-dom", () => ({
  useNavigate: () => jest.fn(),
}));

describe("Login Page", () => {

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    localStorage.clear();
  });

  test("logging in works and saves user info", async () => {

    const loginDone = jest.fn();
    const showMsg = jest.fn();


    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        token: "abc123",
        role: "User",
        userName: "john",
      }),
    });


    render(<Login onLoginSuccess={loginDone} setMessage={showMsg} />);

  
    fireEvent.change(screen.getByPlaceholderText("Username"), {
      target: { value: "john" },
    });
    fireEvent.change(screen.getByPlaceholderText("Password"), {
      target: { value: "secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() => {
      expect(loginDone).toHaveBeenCalledWith({
        token: "abc123",
        role: "User",
        userName: "john",
      });
    });
    expect(localStorage.getItem("token")).toBe("abc123");
    expect(localStorage.getItem("role")).toBe("User");
    expect(localStorage.getItem("userName")).toBe("john");
  });
});
