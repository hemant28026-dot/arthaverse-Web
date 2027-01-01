import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EmiCalculator } from "@/components/site/EmiCalculator";
import { LoanEligibilityPage } from "@/routes/loan-eligibility";
import {
  BalanceTransferAnalyzer,
  LoanAffordabilityCalculator,
  PrepaymentCalculator,
} from "@/components/site/FinancialCalculators";

vi.mock("@/components/site/SiteLayout", () => ({ SiteLayout: ({ children }: { children: ReactNode }) => <>{children}</> }));
vi.mock("@/components/site/blocks", () => ({
  CtaBand: () => null,
  DisclaimerNote: ({ children }: { children: ReactNode }) => <>{children}</>,
  PageHero: () => null,
  Section: ({ children }: { children: ReactNode }) => <>{children}</>,
  SectionHeading: ({ title }: { title: string }) => <h2>{title}</h2>,
}));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/react-router")>(),
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

const scrollIntoView = vi.fn();
const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;

beforeEach(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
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
  it("formats the amount and resets to zero", () => {
    const { container } = render(<EmiCalculator />);
    const amount = screen.getByLabelText("Loan amount (₹)") as HTMLInputElement;
    const rate = container.querySelector<HTMLInputElement>("#emi-rate")!;
    const tenure = container.querySelector<HTMLInputElement>("#emi-tenure");
    const amountSlider = container.querySelector('[role="slider"]');
    const initialResult = screen.getByTestId("emi-value").textContent;

    fireEvent.change(amount, { target: { value: "5000000" } });
    expect(amount).toHaveValue("50,00,000");
    expect(amountSlider).toHaveAttribute("aria-valuenow", "5000000");
    expect(screen.getByTestId("emi-value").textContent).not.toBe(initialResult);

    fireEvent.change(rate, { target: { value: "12" } });
    expect(screen.getByTestId("emi-value").textContent).not.toBe(initialResult);
    fireEvent.click(screen.getByRole("tab", { name: "Months" }));
    expect(tenure).toHaveValue(120);

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(amount).toHaveValue("0");
    expect(rate).toHaveValue(0);
    expect(tenure).toHaveValue(0);
    expect(screen.getByRole("tab", { name: "Months" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTestId("emi-value").textContent).toContain("0");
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
  it("formats money, updates inputs, calculates, and resets every field and slider to zero", () => {
    const { container } = render(<Component />);
    const initialResult = container.querySelector('[aria-live="polite"]')?.textContent;

    for (const [label, , changedValue] of fields) {
      fireEvent.change(screen.getByLabelText(label), { target: { value: changedValue } });
    }
    const moneySlider = container.querySelector<HTMLInputElement>('input[type="range"]');
    expect(moneySlider).not.toBeNull();
    fireEvent.change(moneySlider!, { target: { value: "400000" } });
    expect(screen.getByLabelText(fields[0][0])).toHaveValue("4,00,000");

    expect(container.querySelector('[aria-live="polite"]')?.textContent).not.toBe(initialResult);
    fireEvent.click(screen.getByRole("button", { name: "Calculate" }));
    expect(scrollIntoView).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    for (const [label] of fields) {
      const input = screen.getByLabelText(label) as HTMLInputElement;
      expect(input).toHaveValue(input.type === "text" ? "0" : 0);
    }
    expect(container.querySelector('[aria-live="polite"]')?.textContent).not.toContain("NaN");
    expect(container.querySelector('[aria-live="polite"]')?.textContent).not.toContain("Infinity");
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toContain("₹0");
    if (fields[0][0] === "Outstanding principal") expect(container.querySelector('[aria-live="polite"]')?.textContent).toContain("0 months");
    expect(container.querySelectorAll('input[type="range"]').length).toBe(fields.length);
    for (const slider of container.querySelectorAll<HTMLInputElement>('input[type="range"]')) expect(slider).toHaveValue("0");
  });
});

describe("loan eligibility controls", () => {
  it("formats money input, preserves dropdowns, calculates, and resets numeric inputs", () => {
    const { container } = render(<LoanEligibilityPage />);
    const income = container.querySelector<HTMLInputElement>("#el-income")!;
    const emis = container.querySelector<HTMLInputElement>("#el-emis")!;
    const loanType = container.querySelector("#el-type");
    const employment = container.querySelector("#el-emp");
    fireEvent.change(income, { target: { value: "2500000" } });
    fireEvent.change(emis, { target: { value: "250000" } });
    expect(income).toHaveValue("25,00,000");
    expect(emis).toHaveValue("2,50,000");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(income).toHaveValue("0");
    expect(emis).toHaveValue("0");
    expect(container.querySelector("#el-rate")).toHaveValue(0);
    expect(container.querySelector("#el-years")).toHaveValue(0);
    expect(loanType).toHaveTextContent("Home Loan");
    expect(employment).toHaveTextContent("Salaried");
    expect(document.body.textContent).not.toContain("NaN");
    expect(document.body.textContent).not.toContain("Infinity");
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
