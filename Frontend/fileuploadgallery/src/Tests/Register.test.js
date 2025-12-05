import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Register from "../Components/Register";

jest.mock("react-router-dom", () => ({
  useNavigate: () => jest.fn(),
}));

describe("Register Page", () => {

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test("shows error when passwords are not the same", () => {
    const showMsg = jest.fn(); 
    render(<Register setMessage={showMsg} />);
    fireEvent.change(screen.getByPlaceholderText("Username"), {
      target: { value: "john" },
    });
    fireEvent.change(screen.getByPlaceholderText(/email address/i), {
      target: { value: "john@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/^Password$/i), {
      target: { value: "pass1" },
    });
    fireEvent.change(screen.getByPlaceholderText(/confirm password/i), {
      target: { value: "pass2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Register" }));

    expect(showMsg).toHaveBeenCalledWith("Passwords do not match");
  });

});
