import { ArrowDown } from "@phosphor-icons/react";
import { VizFrame } from "./viz.jsx";

const orderEvents = [
  ["Payment received", "See that payment went through and what to expect next.", "Open the order and choose how to send it."],
  ["Order sent", "See when the package should arrive and track it.", "See that the order is marked as sent."],
  ["Check the delivery", "Say the item is OK, report a problem, or tell support it hasn’t arrived.", "Get an update if support needs help."],
];

export function ShippingDecisionDiagram() {
  return (
    <VizFrame kicker="Shipping follow-up" title="Support follows up if the seller hasn’t marked the order as sent within 24 hours.">
      <div className="grid w-full max-w-[36rem] justify-items-center gap-3">
        <p className="rounded-lg border border-zinc-200 px-4 py-2 text-center text-sm font-semibold text-zinc-900">Buyer pays · seller gets a message</p>
        <ArrowDown size={16} aria-hidden="true" className="text-zinc-500" />
        <dl className="grid w-full max-w-[36rem] gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 p-4">
            <dt className="text-sm font-semibold text-zinc-900">Order sent</dt>
            <dd className="mt-1 text-[13px] leading-relaxed text-zinc-600">Tell the buyer the package is on its way and when it should arrive.</dd>
          </div>
          <div className="rounded-xl border border-zinc-200 p-4">
            <dt className="text-sm font-semibold text-zinc-900">No shipping update after 24 hours</dt>
            <dd className="mt-1 text-[13px] leading-relaxed text-zinc-600">Support calls the seller to find out why.</dd>
          </div>
        </dl>
      </div>
    </VizFrame>
  );
}

export function OrderCommunicationDiagram() {
  return (
    <VizFrame kicker="Order updates" title="What the buyer and seller see at each step">
      <ol className="divide-y divide-zinc-200 border-y border-zinc-200">
        {orderEvents.map(([event, buyer, seller]) => (
          <li key={event} className="grid gap-3 py-4 md:grid-cols-[1fr_1.25fr_1.25fr] md:gap-5">
            <p className="text-sm font-semibold text-zinc-900">{event}</p>
            <dl className="grid grid-cols-2 gap-4 md:contents">
              <div><dt className="text-xs font-semibold text-zinc-900">Buyer</dt><dd className="mt-1 text-[13px] leading-relaxed text-zinc-600">{buyer}</dd></div>
              <div><dt className="text-xs font-semibold text-zinc-900">Seller</dt><dd className="mt-1 text-[13px] leading-relaxed text-zinc-600">{seller}</dd></div>
            </dl>
          </li>
        ))}
      </ol>
    </VizFrame>
  );
}
