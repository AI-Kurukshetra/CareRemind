export type CheckoutInput = {
  planCode: "FREE" | "PREMIUM" | "INSTITUTION";
  paymentMethod: {
    type: "CARD" | "UPI" | "BANK_TRANSFER";
    holderName: string;
    cardNumber?: string;
    expiryMonth?: string;
    expiryYear?: string;
    upiId?: string;
    bankName?: string;
    accountLast4?: string;
  };
};
