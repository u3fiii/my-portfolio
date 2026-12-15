import { useState } from "react";
import { Plus } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "framer-motion";
import Lottie from "lottie-react";
import homeIcon from "../../assets/lottie/IconlyHome.json";
import gridIcon from "../../assets/lottie/IconlyGrid.json";
import chatIcon from "../../assets/lottie/Send message.json";
import userIcon from "../../assets/lottie/iconly/user.json";

const tabs = [
  ["home", "خانه", homeIcon],
  ["categories", "دسته‌بندی‌ها", gridIcon],
  ["sell", "بفروش", null],
  ["chat", "چت", chatIcon],
  ["profile", "پروفایل", userIcon],
];

export default function PindoBottomNav({ defaultTab = "home", onTabChange }) {
  const reduce = useReducedMotion();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [replay, setReplay] = useState(0);

  return (
    <motion.nav className="pindo-home-demo__nav" aria-label="ناوبری پیندو"
      whileTap={reduce ? undefined : { scale: .985 }}
      transition={{ type: "spring", stiffness: 440, damping: 27 }}>
      {tabs.map(([id, label, animation]) => (
        <motion.button key={id} type="button" aria-label={label} aria-pressed={id === activeTab}
          className={`${id === activeTab ? "active " : ""}${id === "sell" ? "pindo-home-demo__nav-add" : ""}`}
          whileTap={reduce ? undefined : { scale: .82 }}
          onClick={() => {
            setActiveTab(id);
            setReplay((key) => key + 1);
            onTabChange?.(id);
          }}>
          {animation ? (
            <Lottie key={id === activeTab ? replay : "idle"} animationData={animation}
              autoplay={id === activeTab && !reduce} loop={false} aria-hidden="true" />
          ) : <Plus size={22} weight="bold" aria-hidden="true" />}
        </motion.button>
      ))}
    </motion.nav>
  );
}
