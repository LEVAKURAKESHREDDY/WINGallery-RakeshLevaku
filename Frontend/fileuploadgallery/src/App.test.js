import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import App from "./App";

describe("App", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test("shows Login/Register links when not logged in", () => {
        render(<App />);
        expect(screen.getByRole("link", { name: /login/i })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /register/i })).toBeInTheDocument();
    });
});
