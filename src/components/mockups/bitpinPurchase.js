const exampleToman = 500_000;
const exampleBitcoin = 0.00071;
const purchaseToman = 12_500_000;
const digits = String(purchaseToman);
const firstDigit = 3;
const submit = firstDigit + digits.length;
const gateway = submit + 1;

export const bitpinPurchase = {
  exampleToman,
  purchaseToman,
  digits,
  bitcoinFor: (toman) => toman / exampleToman * exampleBitcoin,
  stages: {
    menu: 1,
    picked: 2,
    firstDigit,
    submit,
    gateway,
    card: gateway + 1,
    cvv: gateway + 2,
    expiry: gateway + 3,
    password: gateway + 4,
    pay: gateway + 5,
    wallet: gateway + 6,
    confirmation: gateway + 7,
    credited: gateway + 8,
  },
};

export const bitpinPurchaseTimeline = [
  0, 450, 1600,
  ...Array.from(digits, (_, index) => 2160 + index * 90),
  3120, 3550, 3780, 3920, 4070, 4220, 4540, 4950, 5500, 7300,
];

export const bitpinPurchaseLoop = bitpinPurchaseTimeline[bitpinPurchase.stages.credited] + 2_800;
