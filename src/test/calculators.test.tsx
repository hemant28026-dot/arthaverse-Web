import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EmiCalculator } from "@/components/site/EmiCalculator";
import {
  BalanceTransferAnalyzer,
  LoanAffordabilityCalculator,
  PrepaymentCalculator,
} from "@/components/site/FinancialCalculators";

const scrollIntoView = vi.fn();
const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;

beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: scrollIntoView });
});

afterEach(() => {
  cleanup();
  scrollIntoView.mockClear();
  if (originalScrollIntoView) {
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: originalScrollIntoView });
  } else {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  }
});

describe("EMI calculator controls", () => {
  it("keeps the amount and rate sliders in range with their inputs, updates results, and resets", () => {
    const { container } = render(<EmiCalculator />);
    const amount = screen.getByLabelText("Loan amount (₹)") as HTMLInputElement;
    const rate = screen.getByLabelText("Annual interest rate (%)") as HTMLInputElement;
    const tenure = container.querySelector<HTMLInputElement>("#emi-tenure");
    const amountSlider = container.querySelector('[role="slider"]');
    const initialResult = screen.getByTestId("emi-value").textContent;

    fireEvent.change(amount, { target: { value: "25000000" } });
    expect(amountSlider).toHaveAttribute("aria-valuenow", "25000000");
    expect(screen.getByTestId("emi-value").textContent).not.toBe(initialResult);

    fireEvent.change(rate, { target: { value: "12" } });
    expect(screen.getByTestId("emi-value").textContent).not.toBe(initialResult);
    fireEvent.click(screen.getByRole("tab", { name: "Months" }));
    expect(tenure).toHaveValue(120);

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(amount).toHaveValue(1_000_000);
    expect(rate).toHaveValue(9);
    expect(tenure).toHaveValue(10);
    expect(screen.getByRole("tab", { name: "Years" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTestId("emi-value").textContent).toBe(initialResult);
  });
});

const calculatorCases = [
  {
    name: "loan affordability",
    Component: LoanAffordabilityCalculator,
    fields: [
      ["Monthly income", "120000", "200000"],
      ["Existing monthly EMIs", "15000", "20000"],
      ["Monthly expenses", "45000", "60000"],
      ["Interest rate", "9", "10"],
      ["Loan tenure", "15", "12"],
    ],
  },
  {
    name: "balance transfer",
    Component: BalanceTransferAnalyzer,
    fields: [
      ["Outstanding principal", "2500000", "3000000"],
      ["Existing interest rate", "11", "10"],
      ["Proposed new interest rate", "9.25", "8"],
      ["Remaining tenure", "8", "10"],
      ["Transfer charges", "25000", "30000"],
    ],
  },
  {
    name: "prepayment",
    Component: PrepaymentCalculator,
    fields: [
      ["Outstanding principal", "2000000", "3000000"],
      ["Interest rate", "9.5", "8.5"],
      ["Remaining tenure", "15", "20"],
      ["Lump-sum prepayment", "150000", "200000"],
      ["Monthly extra payment", "5000", "10000"],
    ],
  },
] as const;

describe.each(calculatorCases)("$name calculator controls", ({ Component, fields }) => {
  it("updates every result from input changes and restores all defaults on reset", () => {
    const { container } = render(<Component />);
    const initialResult = container.querySelector('[aria-live="polite"]')?.textContent;

    for (const [label, , changedValue] of fields) {
      fireEvent.change(screen.getByLabelText(label), { target: { value: changedValue } });
    }

    expect(container.querySelector('[aria-live="polite"]')?.textContent).not.toBe(initialResult);
    fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
    expect(scrollIntoView).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    for (const [label, defaultValue] of fields) {
      expect(screen.getByLabelText(label)).toHaveValue(Number(defaultValue));
    }
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe(initialResult);
  });
});

describe("calculator validation", () => {
  it("keeps balance-transfer tenure from reaching zero months", () => {
    render(<BalanceTransferAnalyzer />);
    fireEvent.change(screen.getByLabelText("Remaining tenure"), { target: { value: "0.01" } });
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(document.body.textContent).not.toContain("Infinity");
  });

  it("synchronizes the prepayment extra-payment slider with its supported maximum", () => {
    const { container } = render(<PrepaymentCalculator />);
    const input = screen.getByLabelText("Monthly extra payment");
    const slider = container.querySelector('input[type="range"][aria-label="Monthly extra payment slider"]');
    expect(input).toHaveAttribute("max", "1000000");
    expect(slider).toHaveAttribute("max", "1000000");
  });
});
