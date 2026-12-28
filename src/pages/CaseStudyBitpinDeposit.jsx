import BitpinFunnel from "../components/case-study/BitpinFunnel";
import CaseStudyLayout, {
  Chapter,
  P,
} from "../components/case-study/CaseStudyLayout.jsx";
import { HeadlineStat, JourneyLine } from "../components/case-study/viz.jsx";
import BitpinParticipants from "../components/case-study/BitpinParticipants.jsx";
import BitpinDepositCover from "../components/case-study/BitpinDepositCover.jsx";
import BitpinDepositScenarios from "../components/case-study/BitpinDepositScenarios.jsx";
import {
  BitpinAddCardFigure,
  BitpinCardTransferFigure,
  BitpinDepositGuideFigure,
  BitpinBankHandoffFigure,
  BitpinGatewayFigure,
  BitpinWorkaroundFigure,
} from "../components/case-study/BitpinFigures.jsx";


export default function CaseStudyBitpinDeposit() {
  return (
    <CaseStudyLayout
      id="bitpin-deposit"
      eyebrow="Case Study · Bitpin · 2024"
      title="Rebuilding Trust in a Broken Deposit Flow"
      deck="Why first-time buyers hesitated when a familiar payment page disappeared."
      role="Usability Research & Design Collaboration"
      cover={{ node: <BitpinDepositCover /> }}
      meta={[
        ["Role", "Research lead, design input"],
        ["Focus", "Trust in first-time use"],
        ["Platform", "iOS, Android, Web"],
      ]}
    >
      <Chapter title="The day payments stopped" nav="The crisis">
        <P>
          Buying crypto on Bitpin used to feel like shopping online. Buyers
          entered an amount and paid by card on a familiar payment page.
        </P>
        <BitpinGatewayFigure />
        <P>
          In January 2024, a court order shut down payment gateways for Iranian
          crypto exchanges. Buyers could still choose what to buy and how much
          to spend. The page they expected to see next was gone.
        </P>
      </Chapter>

      <Chapter title="A quick fix for deposits" nav="The workaround">
        <P>
          Within days, Bitpin added card-to-card transfers. Buyers sent money
          to a Bitpin account through their bank and waited for it to appear
          in their wallet.
        </P>
        <BitpinWorkaroundFigure />
        <P>
          Total deposit volume recovered, but the picture looked different
          for first-time buyers. Of every 100 people who signed up, only
          eight put money in their wallet within a month.
        </P>
        <BitpinFunnel />
        <P>
          The first big drop came before anyone had to send money. Many people
          verified their identity and stopped before linking a bank account.
          We started by simplifying what they had to enter.
        </P>
        <BitpinAddCardFigure />
      </Chapter>

      <Chapter title="Bitpin's first usability study" nav="The study">
        <P>
          I led a study to understand where people hesitated. We watched ten
          participants use their own cards and money to try Bitpin, from
          sign-up through withdrawal.
        </P>
        <BitpinParticipants />
        <P>
          At checkout, people expected Shaparak, the payment gateway they
          knew from online shopping. Seeing an unfamiliar account number
          made them question who would receive their money.
        </P>
        <JourneyLine
          kicker="The study · first-time users"
          title="People paused at the deposit step."
          steps={["Sign up", "KYC", "Deposit", "Easy buy", "Withdraw"]}
          stopAt="Deposit"
          stopLabel="Hesitation"
        />
      </Chapter>

      <Chapter title="Making the transfer clear" nav="Solutions">
        <P>
          I suggested explaining why the gateway was gone before asking
          people to transfer money. Our product designer added a notice for
          first-time depositors. We then explored three ways to guide the transfer.
        </P>
        <BitpinCardTransferFigure />
        <P>
          Choosing a method left a practical question. If someone copied an
          IBAN, which transfer option should they choose in their banking app?
          We put a short guide beside the details they would need.
        </P>
        <BitpinDepositGuideFigure />
        <P>
          Even with the instructions in front of them, people had to remember
          which account they had chosen, leave Bitpin and find the matching
          app. The “Copy IBAN” button was the last place we could help.
        </P>
        <BitpinBankHandoffFigure />
      </Chapter>

      <Chapter title="What changed" nav="Results">
        <P>
          In follow-up sessions, people understood the switch to a manual
          transfer more easily. The first-deposit rate also rose, though
          market activity and exchange rates may have contributed.
        </P>
        <HeadlineStat
          kicker="First deposit within one month"
          before="8%"
          after="10%"
          afterColor="#00c985"
          label="Share of new users who made a deposit within a month of signing up."
        />
        <P>
          That two-point increase meant two more first deposits for every
          100 sign-ups. To see whether the gain would last, I’d track the
          same first-month rate for each new group of sign-ups.
        </P>
        <BitpinDepositScenarios />
        <P>
          What stayed with me was the moment people looked for a payment page
          they recognized. I’d started by asking which transfer method to show
          first. Watching people use their own money taught me to ask a more
          basic question. Do they know who will receive it, and why?
        </P>
      </Chapter>
    </CaseStudyLayout>
  );
}
