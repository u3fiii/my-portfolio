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
  0, 450, 1380,
  ...Array.from(digits, (_, index) => 1760 + index * 90),
  2720, 3150, 3380, 3520, 3670, 3820, 4140, 4550, 5100, 6900,
];

export const bitpinPurchaseLoop = bitpinPurchaseTimeline[bitpinPurchase.stages.credited] + 2_800;
