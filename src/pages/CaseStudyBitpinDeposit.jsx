import CaseStudyLayout, {
  Chapter,
  P,
  PullQuote,
} from "../components/case-study/CaseStudyLayout.jsx";
import { HeadlineStat, JourneyLine } from "../components/case-study/viz.jsx";
import BitpinParticipants from "../components/case-study/BitpinParticipants.jsx";
import BitpinDepositScenarios from "../components/case-study/BitpinDepositScenarios.jsx";
import {
  BitpinBridgeFigure,
  BitpinCardTransferFigure,
  BitpinExpectationFigure,
  BitpinGatewayFigure,
  BitpinIterationsFigure,
  BitpinWorkaroundFigure,
} from "../components/case-study/BitpinFigures.jsx";


export default function CaseStudyBitpinDeposit() {
  return (
    <CaseStudyLayout
      id="bitpin-deposit"
      eyebrow="Case Study · Bitpin · 2024"
      title="Rebuilding Trust in a Broken Deposit Flow"
      deck="What Bitpin’s first usability study taught us about trust, readability, and the first deposit."
      role="Usability Research & Design Collaboration"
      cover={{
        src: "/images/work/scenes/deposit-flow-1536.webp",
        srcSet: "/images/work/scenes/deposit-flow-384.webp 384w, /images/work/scenes/deposit-flow.webp 768w, /images/work/scenes/deposit-flow-1536.webp 1536w",
        alt: "A paused payment terminal with a green transfer path to a digital wallet",
        width: 1536,
        height: 864,
      }}
      meta={[
        ["Role", "Research lead, design input"],
        ["Focus", "Trust in first-time use"],
        ["Platform", "iOS, Android, Web"],
      ]}
    >
      <Chapter title="The day payments stopped" nav="The crisis">
        <P>
          Bitpin is one of Iran&apos;s largest crypto exchanges. For most users,
          it was the easiest way to turn Rial into Bitcoin, Tether or digital
          gold. Buying was simple: tap &ldquo;Buy&rdquo;, enter an amount, and
          pay by bank card on a payment gateway, just like any online shop.
        </P>
        <BitpinGatewayFigure />
        <P>
          In January 2024, a court order shut down payment gateways on every
          Iranian crypto exchange. There was no warning and no date for when it
          would end. The usual way to pay disappeared overnight.
        </P>
        <P>
          I led Bitpin&apos;s first usability study on this problem and shared
          the findings with the team as the deposit flow changed. The product
          designer for this area owned the screens and the final design. My part
          was the research, the product context, and steady input into design
          decisions.
        </P>
      </Chapter>

      <Chapter title="A quick fix, and the wrong focus" nav="The workaround">
        <P>
          Within days, Bitpin added card-to-card transfers. Users sent money by
          hand to a Bitpin bank account, added their national ID as a reference,
          and waited for the system to match the payment. More methods came in
          the following weeks. But none of them felt as familiar, fast and safe
          as the old gateway. Each one asked users to understand something new
          first.
        </P>
        <BitpinWorkaroundFigure />
        <P>
          Deposits started again, so on paper the fix worked. That made it easy
          to forget about people opening the app for the first time, without the
          background the team had picked up during the crisis.
        </P>
        <P>
          Our data showed that deposit was a weak point for new users, but not
          why. We treated it as a layout problem: we reordered the methods,
          recommended one based on the amount, and put same-bank options first
          when a user&apos;s card matched one of Bitpin&apos;s accounts.
        </P>
        <BitpinIterationsFigure />
        <P>
          These were good improvements. But they skipped a bigger question: did
          users understand why a crypto exchange was asking them to transfer
          money by hand at all?
        </P>
      </Chapter>

      <Chapter title="Making the transfer visible" nav="Transfer design">
        <P>
          We explored asking for the deposit amount first. For up to 10 million
          tomans, the flow would suggest direct deposit when available, then
          card-to-card. For larger amounts, it would offer SHEBA and account
          transfer. The amount would determine which methods were available.
        </P>
        <P>
          We reorganized the transfer screen around a simple question: where is
          the money coming from, and where is it going? The source appears first,
          followed by Bitpin’s destination and the details needed to transfer.
        </P>
        <P>
          For card-to-card transfers, bank cards make that relationship visible.
          For bank transfers, the same structure highlights the destination
          details. Users can change either bank and copy those details.
        </P>
        <BitpinCardTransferFigure />
      </Chapter>

      <Chapter title="Bitpin's first usability study" nav="The study">
        <P>
          I proposed Bitpin&apos;s first usability study to understand why
          first-time users stopped at deposit. We watched people go from sign-up
          through withdrawal, using Easy Buy so they could make a purchase
          without knowing how to trade.
        </P>
        <BitpinParticipants />
        <P>
          Participants brought different levels of experience with crypto.
          They brought their own card and ID and deposited real money. After
          a short conversation about what they wanted to buy, we let them work
          through the task at their own pace. They approached it with
          expectations from everyday banking and online shopping, and had to
          decide whether to trust unfamiliar instructions with their own money.
        </P>
        <JourneyLine
          kicker="The study · full new-user path"
          title="People got through sign-up and identity checks, then stopped at deposit."
          steps={["Sign up", "KYC", "Deposit", "Easy buy", "Withdraw"]}
          stopAt="Deposit"
          stopLabel="Hesitation"
        />
        <P>
          The sessions also exposed a readability problem. Two older
          participants found the crowded order book intimidating. Its layout
          felt familiar to our team, but they struggled to tell where to look
          first. Small text made Bitpin harder to read beyond that screen, and
          we recognized the same pattern in other crypto apps.
        </P>
      </Chapter>

      <Chapter title="The problem started outside the app" nav="The insight">
        <P>
          People hesitated on the deposit screen, but the reason came from
          somewhere else. New users expected to be sent to Shaparak, the payment
          gateway they used for everyday online shopping in Iran. When Bitpin
          showed bank details and transfer steps instead, they didn&apos;t see a
          list of options. They saw a familiar safety sign go missing.
        </P>
        <PullQuote>
          Why do I have to card-to-card? This looks like an Instagram seller.
        </PullQuote>
        <P>
          They weren&apos;t comparing Bitpin&apos;s deposit methods with each
          other. They were comparing Bitpin with a way of paying that Bitpin no
          longer controlled. From their side, the app was asking them to send
          money to a stranger&apos;s account number.
        </P>
        <BitpinExpectationFigure />
        <P>
          We had spent months improving the flow without explaining the one thing
          users needed first: why the gateway was gone. Clearer options
          couldn&apos;t fix that.
        </P>
        <PullQuote>The missing piece wasn&apos;t a better layout. It was context.</PullQuote>
      </Chapter>

      <Chapter title="Explaining why, before asking" nav="The fix">
        <P>
          The fix was small on purpose. I brought the trust finding to the design
          team and suggested we explain the situation before users entered the
          deposit flow. The product designer turned this into a bottom sheet and
          owned its design. I helped with the research, the order of the content,
          and the copy.
        </P>
        <P>
          The sheet only appeared for people who had never made a deposit. It
          explained briefly that a court order had paused payment gateways on all
          Iranian exchanges. Experienced users already knew this, so showing it to
          everyone would only slow them down.
        </P>
        <BitpinBridgeFigure />
        <P>
          We also added a shortcut at the end of the SHEBA transfer flow.
          After reviewing the details, users could choose an installed banking
          app and continue there. Previously, the flow ended at copying the
          account details.
        </P>
      </Chapter>

      <Chapter title="What changed" nav="Results">
        <P>
          In follow-up sessions, people were less confused when they went from
          wanting to buy to making a manual deposit. The notice explained the
          change up front, and the banking app shortcut gave them a clearer
          next step.
        </P>
        <HeadlineStat
          kicker="First deposit within one month"
          before="8%"
          after="10%"
          afterColor="#00c985"
          label="Share of new sign-ups who made at least one deposit within a month of signing up. The rate rose after the update, though exchange rates and market activity may also have contributed."
        />
        <P>
          The longer-lasting result was in how the team worked. Bitpin ran its
          first usability study, built a repeatable way to recruit and observe
          people outside its user base, and connected research more closely with
          the designers who turned it into shipped work.
        </P>
        <BitpinDepositScenarios />
      </Chapter>

      <Chapter title="Looking back" nav="Looking back">
        <P>
          I would bring first-time users into the process earlier. The sessions
          showed two things we could act on: people needed an explanation
          before transferring money, and some needed simpler layouts and more
          readable type to feel comfortable exploring the app.
        </P>
        <P>
          Next time I would plan the follow-up sessions and the measurement
          window together. The sessions can show whether people understand the
          flow. A cleaner comparison would help establish whether more people
          actually finish it.
        </P>
        <PullQuote>
          Dashboards showed where people stopped. Watching them showed why.
        </PullQuote>
      </Chapter>
    </CaseStudyLayout>
  );
}
