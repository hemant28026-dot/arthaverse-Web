import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import { FaqList } from "@/components/site/blocks";

describe("FAQ flip cards", () => {
  it("flips to the answer and back with one tap or click", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(<FaqList items={[{ q: "How can I contact Arthaverse?", a: "Use the enquiry form on the Contact page." }]} />);
    });

    const question = container.querySelector("button[aria-controls]");
    const answerId = question?.getAttribute("aria-controls");
    const answer = answerId ? Array.from(container.querySelectorAll<HTMLElement>("[id]")).find((element) => element.id === answerId) : null;
    expect(question?.getAttribute("aria-expanded")).toBe("false");
    expect(answer?.getAttribute("aria-hidden")).toBe("true");
    expect(question?.querySelector(":scope > span")?.className).toContain("duration-[700ms]");
    await act(async () => {
      question?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(question?.getAttribute("aria-expanded")).toBe("true");
    expect(answer?.getAttribute("aria-hidden")).toBe("false");
    expect(answer?.textContent?.trim()).toBe("Use the enquiry form on the Contact page.");
    await act(async () => question?.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(question?.getAttribute("aria-expanded")).toBe("false");
    await act(async () => root.unmount());
    container.remove();
  });

  it("keeps directional transitions in sync across alternating swipes and wraparound", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    await act(async () => root.render(<FaqList items={Array.from({ length: 6 }, (_, i) => ({ q: `Question ${i + 1}`, a: `Answer ${i + 1}` }))} />));

    const cards = () => Array.from(container.querySelectorAll<HTMLElement>("[aria-roledescription='slide']"));
    const counter = () => container.querySelector("[aria-live='polite']")?.textContent;
    const button = (name: string) => Array.from(container.querySelectorAll("button")).find((element) => element.textContent?.trim() === name);
    const transitionEnd = (index: number) => {
      const event = new Event("transitionend", { bubbles: true });
      Object.defineProperty(event, "propertyName", { value: "transform" });
      cards()[index]?.dispatchEvent(event);
    };
    const pointer = (type: string, x: number, time: number) => {
      const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: 0 });
      Object.defineProperties(event, { pointerId: { value: 7 }, pointerType: { value: "touch" }, timeStamp: { value: time } });
      return event;
    };
    const finish = async (outgoingIndex: number, incomingIndex: number, expectedCount: string) => {
      await act(async () => transitionEnd(outgoingIndex));
      expect(cards()[incomingIndex]?.getAttribute("aria-hidden")).toBe("false");
      expect(counter()).toBe(expectedCount);
      await act(async () => transitionEnd(incomingIndex));
      expect(cards()[incomingIndex]?.style.transform).not.toContain("vw");
    };
    const clickAndCheck = async (name: string, from: number, to: number, fromSide: string, outSide: string, expectedCount: string) => {
      await act(async () => button(name)?.dispatchEvent(new MouseEvent("click", { bubbles: true })));
      expect(cards()[from]?.style.transform).toContain(outSide);
      expect(cards()[to]?.style.transform).toContain(fromSide);
      expect(cards()[to]?.querySelector("h3")?.classList.contains("invisible")).toBe(true);
      expect(cards().filter((_, index) => index !== from && index !== to).every((card) => card.style.opacity === "0")).toBe(true);
      expect(counter()).not.toBe(expectedCount);
      await finish(from, to, expectedCount);
      expect(cards()[to]?.querySelector("h3")?.classList.contains("invisible")).toBe(false);
    };

    await clickAndCheck("Next", 0, 1, "115vw", "-115vw", "2 of 6");
    await clickAndCheck("Previous", 1, 0, "-115vw", "115vw", "1 of 6");
    await clickAndCheck("Previous", 0, 5, "-115vw", "115vw", "6 of 6");
    await clickAndCheck("Next", 5, 0, "115vw", "-115vw", "1 of 6");

    const originalWidth = window.innerWidth;
    for (const width of [360, 440]) {
      window.innerWidth = width;
      await act(async () => {
        cards()[0]?.dispatchEvent(pointer("pointerdown", 250, 0));
        cards()[0]?.dispatchEvent(pointer("pointermove", 150, 40));
        cards()[0]?.dispatchEvent(pointer("pointerup", 150, 60));
      });
      expect(cards()[0]?.style.transform).toContain("-115vw");
      await finish(0, 1, "2 of 6");
      await act(async () => {
        cards()[1]?.dispatchEvent(pointer("pointerdown", 120, 100));
        cards()[1]?.dispatchEvent(pointer("pointermove", 220, 140));
        cards()[1]?.dispatchEvent(pointer("pointerup", 220, 160));
      });
      expect(cards()[1]?.style.transform).toContain("115vw");
      await finish(1, 0, "1 of 6");
    }
    window.innerWidth = originalWidth;

    await act(async () => root.unmount());
    container.remove();
  });
});
