import peugeot from "../../assets/illustrations/asan-peugeot-206.png";

function NumberPlate() {
  return <svg className="asan-plate" viewBox="0 0 280 60" aria-label="۶۷ ب ۳۴۵ ایران ۱۲" role="img" direction="ltr">
    <rect x="2" y="2" width="276" height="56" rx="7" fill="#ffffff" stroke="#6b7583" strokeWidth="2"/>
    <path d="M10 4H36V56H10Q4 56 4 50V10Q4 4 10 4" fill="#17489e"/>
    <path fill="#fff" d="M9 10H31V23H9Z"/><path fill="#199152" d="M9 10H31V14H9Z"/>
    <path fill="#da302f" d="M9 19H31V23H9Z"/><circle cx="20" cy="16.5" r="1.65" fill="#da302f"/>
    <text x="20" y="37" fill="white" textAnchor="middle" fontFamily="Arial" fontSize="10">I.R.</text>
    <text x="20" y="49" fill="white" textAnchor="middle" fontFamily="Arial" fontSize="10">IRAN</text>
    <path d="M219 3V57" stroke="#6b7583" strokeWidth="2"/>
    <g fill="#222b37" fontWeight="400" textAnchor="middle" fontSize="40" fontFamily="AsanPlate, sans-serif">
      <text x="66" y="44">۶۷</text><text x="113" y="42" fontSize="35">ب</text><text x="176" y="44">۳۴۵</text>
      <text x="248" y="20" fontSize="16">ایران</text><text x="248" y="50" fontSize="33">۱۲</text>
    </g>
  </svg>;
}

export default function AsanVehicle() {
  return <div className="asan-pass asan-registration">
    <img className="asan-206 case-study-tilt-layer" src={peugeot} alt="" draggable="false"/>
    <div className="asan-vehicle-info">
      <span>Hatchback</span>
      <b>Peugeot 206</b>
      <NumberPlate/>
    </div>
  </div>;
}
