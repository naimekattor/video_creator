import { ShortsComposition } from "./ShortsComposition";
import { CreditCardHackComposition } from "./ShortsComposition2";
import { BuyBorrowDieComposition } from "./ShortsComposition3";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Video 1 — $100,000 Salary Breakdown */}
      <ShortsComposition />

      {/* Video 2 — The 15/3 Credit Card Hack */}
      <CreditCardHackComposition />

      {/* Video 3 — Buy Borrow Die (Why Billionaires Borrow Instead of Selling Stock) */}
      <BuyBorrowDieComposition />
    </>
  );
};
