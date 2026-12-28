const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

export const stages = [
  {
    label: "Sign-up", value: 100, shortLabel: "Signed up", detail: "All new users",
    question: "Did people know what they needed before their first purchase?",
    chips: ["Preview the steps", "List required documents"],
  },
  {
    label: "KYC", value: 60, shortLabel: "completed KYC", detail: "Verified their identity",
    question: "Could users tell why they needed to verify their identity and how long it would take?",
    chips: ["Explain ID checks", "Show review time", "Confirm approval"],
  },
  {
    label: "Card added", value: 20, shortLabel: "added a card", detail: "Linked a bank card",
    question: "Did linking a card make people expect a familiar checkout screen?",
    chips: ["Explain card ownership", "Preview the transfer", "Show eligible banks"],
  },
  {
    label: "First deposit", value: 8, shortLabel: "made a deposit", detail: "Made a deposit within one month",
    question: "Without the usual payment gateway, how could users tell who would receive their money?",
    chips: ["Explain the missing gateway", "Identify the recipient", "Open the banking app"],
  },
];

// Normalized position across the four equal stage intervals.
export function depositShareAt(position: number) {
  const ramp = 0.15;
  let share = stages[0].value;
  for (let i = 1; i < stages.length; i++) {
    const center = i / stages.length;
    share += (stages[i].value - stages[i - 1].value) * smooth((position - center) / ramp + .5);
  }
  return share;
}
