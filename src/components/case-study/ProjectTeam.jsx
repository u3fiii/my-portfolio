import { AvatarGroup, AvatarGroupTooltip, AvatarGroupTooltipArrow } from "@animate-ui/react/primitives/avatar-group";
import portraits from "../../assets/illustrations/team-persian.png";
import bitpinPortraits from "../../assets/illustrations/bitpin-team-adjusted.png";
import kouroshPortrait from "../../assets/illustrations/kourosh.png";
import mohammadrezaPortrait from "../../assets/illustrations/mohammadreza.png";
import soroushPortrait from "../../assets/illustrations/soroush.png";
import dalaramPortrait from "../../assets/illustrations/dalaram.png";
import mojtabaPortrait from "../../assets/illustrations/mojtaba.png";
import "./ProjectTeam.css";

const teams = {
  "pindo-secure-purchase": [
    { name: "Ali", role: "Product designer", portrait: 0, bitpinPortrait: true },
    { name: "Mohammadreza", role: "Product designer", portrait: 1, image: mohammadrezaPortrait },
    { name: "Mojtaba", role: "Backend developer", portrait: 3, image: mojtabaPortrait },
  ],
  "price-signal": [
    { name: "Ali", role: "Designer", portrait: 0, bitpinPortrait: true },
    { name: "Kourosh", role: "Product manager", portrait: 1, image: kouroshPortrait },
    { name: "Soroush", role: "Designer", portrait: 2, image: soroushPortrait, imageSize: "200% 100%", imagePosition: "left center" },
    { name: "Dalaram", role: "Head of product", portrait: 4, image: dalaramPortrait },
  ],
  "bitpin-deposit": [
    { name: "Ali", role: "Designer", portrait: 0 },
    { name: "Niousha", role: "Designer", portrait: 1 },
    { name: "Siavash", role: "Designer", portrait: 2 },
    { name: "Samyar", role: "Designer", portrait: 3 },
  ],
};

export function hasProjectTeam(id) { return Boolean(teams[id]); }

export default function ProjectTeam({ id }) {
  const people = teams[id];
  if (!people) return null;
  return (
    <div className="cs-project-team">
      <div className="cs-project-team__copy">
        <p className="cs-project-team__label">Project team</p>
        <p className="cs-project-team__roles">{[...new Set(people.map((person) => person.role))].join(" · ")}</p>
        <p className="cs-project-team__note">Illustrative portraits</p>
      </div>
      <AvatarGroup className="cs-project-team__avatars" invertOverlap translate="-12%" sideOffset={28}>
        {people.map((person) => (
          <div className="cs-project-team__avatar" key={person.name} tabIndex={0} role="img" aria-label={`${person.name}, ${person.role} (illustrative portrait)`} style={{ "--avatar-color": ["#e8c99a", "#9ab0d9", "#d9b4d7", "#9dc9b9", "#e7ae9c", "#b8ca95"][person.portrait] }}>
            <span className="cs-project-team__crop"><span className="cs-project-team__portrait" style={person.image ? { backgroundImage: `url(${person.image})`, backgroundSize: person.imageSize ?? "100% 100%", backgroundPosition: person.imagePosition ?? "center" } : id === "bitpin-deposit" || person.bitpinPortrait ? { backgroundImage: `url(${bitpinPortraits})`, backgroundSize: "200% 200%", backgroundPosition: `${(person.portrait % 2) * 100}% ${Math.floor(person.portrait / 2) * 100}%` } : { backgroundImage: `url(${portraits})`, backgroundPosition: `${(person.portrait % 3) * 50}% ${Math.floor(person.portrait / 3) * 100}%` }} /></span>
            <AvatarGroupTooltip className="cs-project-team__tooltip">
              <AvatarGroupTooltipArrow className="cs-project-team__arrow" />
              <strong>{person.name}</strong><span>{person.role}</span>
            </AvatarGroupTooltip>
          </div>
        ))}
      </AvatarGroup>
    </div>
  );
}
