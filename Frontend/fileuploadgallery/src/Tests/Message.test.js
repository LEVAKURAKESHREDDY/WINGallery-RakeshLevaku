import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Message from "../Components/Message";

jest.useFakeTimers();

describe("Message Component", () => {

  test("shows the message and closes after 3 seconds", () => {
    const closeMsg = jest.fn();
    render(<Message text="Hello!" onClose={closeMsg} />);

    expect(screen.getByText("Hello!")).toBeInTheDocument();

    jest.advanceTimersByTime(3000);
    expect(closeMsg).toHaveBeenCalled();
  });

  test("shows nothing when text is empty", () => {
    const { container } = render(<Message text="" onClose={() => {}} />);
    expect(container.firstChild).toBeNull();
  });

});
