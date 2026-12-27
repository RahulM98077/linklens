// Decorative illustrations for the practice sites. Labels are in the card, never embedded in the artwork.
const portraits = {
  parcel: ['#FFE8A7', `
    <path fill="#ECA455" d="M15 27 37 15 65 25 65 52 43 65 15 54Z"/>
    <path fill="#CC7740" d="M43 38 65 25V52L43 65Z"/>
    <path fill="#FFD188" d="M15 27 37 15 65 25 43 38Z"/>
    <path d="M26 21 54 31.5" stroke-width="1.7"/>
    <path fill="#FFF0C7" stroke-width="1.8" d="M24 30.5 46 18.2 54 21.1 32 33.7V44L28 40 24 41Z"/>
    <path d="M24 30.5 32 33.7" stroke-width="1.65"/>
    <g transform="matrix(1 -.58 0 1 48 40)">
      <rect width="12" height="13" rx="1.6" fill="#FFFCED" stroke-width="1.7"/>
      <path d="M3.5 4H9M3.5 8H7" stroke-width="1.7"/>
    </g>
    <path d="M20 49 29 52.5" stroke-width="2.1"/>
  `],
  bank: ['#CDE8FF', `
    <path fill="#488AB5" d="M20 29H60V56H20Z"/>
    <path fill="#FFFBEB" d="M20 32H28V56H20ZM36 32H44V56H36ZM52 32H60V56H52Z"/>
    <path fill="#B2D6EB" stroke="none" d="M21.4 33H26.7V38H21.4ZM37.4 33H42.7V38H37.4ZM53.4 33H58.7V38H53.4Z"/>
    <path fill="#FDFCEF" d="M15 28 40 14 65 28V33H15Z"/>
    <circle cx="40" cy="25" r="4" fill="#FFBE49" stroke-width="2"/>
    <path fill="#B2D6EB" d="M18 54H62V60H18Z"/>
    <path fill="#FFFBEB" d="M15 59H65V64H15Z"/>
  `],
  family: ['#FFDBCA', `
    <path fill="#E56258" stroke-width="2" d="M40 24C26 17 36 9 40 15 45 9 54 17 40 24Z"/>
    <path fill="#244349" d="M14 48C18 43 11 26 25 24 40 21 39 37 40 45L43 50Q25 58 14 48Z"/>
    <path fill="#F39E5B" d="M11 58Q12 47 27 46 39 46 42 60L24 65Q15 64 11 58Z"/>
    <path fill="#F4B380" d="M17 34Q24 34 29 28L37 35V39C37 53 17 53 17 39Z"/>
    <path fill="#46AF9B" d="M35 64Q36 46 52 46 65 47 68 59Q56 71 35 64Z"/>
    <path fill="#CE8758" d="M42 34H62V39C62 53 42 53 42 39Z"/>
    <path fill="#244349" d="M42 37Q36 27 45 26C50 20 65 25 62 36L55 31Q50 35 42 37Z"/>
    <path d="M23 38V39M31 38V39M48 38V39M56 38V39" stroke-width="2.5"/>
    <path d="M25 43Q27 45 29 43M50 43Q52 45 54 43" stroke-width="1.8"/>
  `],
  library: ['#E3D9FF', `
    <g transform="rotate(-6 40 40)">
      <path fill="#E16851" d="M20 46H58Q67 46 67 54T58 62H20Z"/>
      <path fill="#FFFAE9" stroke-width="1.8" d="M20 50H57Q63 54 57 58H20Q23 54 20 50Z"/>
      <path fill="#36B398" d="M60 30H23Q14 30 14 38T23 46H60Z"/>
      <path fill="#FFFAE9" stroke-width="1.8" d="M60 34H24Q18 38 24 42H60Q57 38 60 34Z"/>
      <path fill="#FFBF47" d="M22 14H54Q63 14 63 22T54 30H22Z"/>
      <path fill="#FFFAE9" stroke-width="1.8" d="M22 18H53Q59 22 53 26H22Q25 22 22 18Z"/>
      <path fill="#D85D52" stroke-width="1.8" d="M31 22H39V36L35 33 31 36Z"/>
    </g>
  `],
  clinic: ['#C6EDDC', `
    <path fill="#F4FFEF" d="M27 28V22Q27 16 33 16H47Q53 16 53 22V28H47V22H33V28Z"/>
    <rect x="15" y="26" width="50" height="35" rx="8" fill="#168477"/>
    <rect x="15" y="26" width="45" height="35" rx="8" fill="#4DC6A8"/>
    <path stroke="#ACF0D7" stroke-width="2" d="M20 35Q20 31 24 31H31"/>
    <path fill="#FFFEF3" stroke-width="2" d="M33 33H42V39H48V48H42V54H33V48H27V39H33Z"/>
  `],
  travel: ['#C9EAF5', `
    <path fill="#203C43" d="M21 52H30V62Q30 65 27 65H24Q21 65 21 62ZM50 52H59V62Q59 65 56 65H53Q50 65 50 62Z"/>
    <rect x="18" y="15" width="44" height="44" rx="8" fill="#FFBE45"/>
    <path d="M34 21H46M14 28V36H18M66 28V36H62"/>
    <rect x="23" y="27" width="34" height="16" rx="3" fill="#8FD4DD"/>
    <path fill="#D6FBF4" stroke="none" d="M25 39 35 28.3H40L27.7 41.7H26Q25 41 25 39ZM43 39 53 28.3H55L43 41.7Z"/>
    <path d="M40 27V43M35 52H45"/>
    <circle cx="26.5" cy="51" r="3.2" fill="#FFFBDF" stroke-width="2"/>
    <circle cx="53.5" cy="51" r="3.2" fill="#FFFBDF" stroke-width="2"/>
  `],
  shop: ['#FFE0D5', `
    <path fill="#FFF3D0" d="M18 28H62V61H18Z"/>
    <path fill="#8ED4D3" d="M24 39H38V52H24ZM44 39H56V61H44Z"/>
    <path d="M15 61H65M48 49V51"/>
    <path stroke="white" stroke-width="2.2" d="M28 46 31 43"/>
    <path fill="#ED7162" d="M21 18H59L65 29V31A5 5 0 0 1 55 31 5 5 0 0 1 45 31 5 5 0 0 1 35 31 5 5 0 0 1 25 31 5 5 0 0 1 15 31V29Z"/>
    <path fill="#FFFAE7" stroke-width="2" d="M29 18H36L35 29V31A5 5 0 0 1 25 31V29ZM44 18H51L55 29V31A5 5 0 0 1 45 31V29Z"/>
  `],
  pension: ['#FCE7BA', `
    <circle cx="44" cy="20" r="9" fill="#FFB43E"/>
    <path stroke="#FFF5A6" d="M40 20Q40 16 44 16"/>
    <path d="M61 41Q70 42 68 36 66 33 65 36"/>
    <path fill="#FA988C" d="M21 39Q22 35 27 32L26 24Q33 24 37 30C65 26 69 49 56 56V62H48L47 59H35L33 62H25V56Q21 55 19 50H15Q12 50 12 46V43Q12 39 15 39Z"/>
    <path d="M40 35Q44 34 49 35"/>
    <circle cx="28" cy="41" r="2.2" fill="#213B42" stroke="none"/>
    <path d="M17 44V46" stroke-width="2"/>
    <ellipse cx="34" cy="48" rx="4" ry="2.5" fill="#E46463" stroke="none"/>
  `],
  utility: ['#D9E1FC', `
    <path fill="#7AA2CA" d="M31 49H49V58Q49 66 40 66 31 66 31 58Z"/>
    <path fill="#FFCD55" d="M31 54Q31 49 26 44C15 33 23 15 40 15S65 33 54 44Q49 49 49 54Z"/>
    <path d="M32 59H48M15 32H10M70 32H65M21 14 17 10M59 14 63 10M17 48 13 51M63 48 67 51"/>
    <path fill="#FFF9D9" stroke-width="2.1" d="M44 22 31 37H39L36 48 49 32H41Z"/>
  `],
  community: ['#CEEFEA', `
    <circle cx="24" cy="22" r="8" fill="#FFC558"/>
    <path fill="#FFF5D5" d="M35 34H63V59H35Z"/>
    <path fill="#2EAB94" d="M27 36 49 17 69 36Z"/>
    <path fill="#A1DAEF" d="M47 42H56V51H47Z"/>
    <path fill="#FFECB1" d="M16 44H44V61H16Z"/>
    <path fill="#F48164" d="M10 45 30 27 50 45Z"/>
    <path fill="#5D99BF" d="M25 51H35V61H25Z"/>
    <path d="M13 61H47M47 59H66"/>
  `],
  phone: ['#DCD9FF', `
    <g transform="rotate(10 40 40)">
      <rect x="24" y="12" width="32" height="55" rx="7" fill="#627DC0"/>
      <rect x="27" y="15" width="26" height="48" rx="4" fill="#8DE1DF" stroke-width="1.8"/>
      <path fill="#D9FAF4" stroke="none" d="M28 36 46 16H49Q52 16 52 19V21L28 48ZM28 53 52 26V31L28 58Z"/>
      <path fill="#213B42" stroke-width="1.8" d="M34 15H46V17Q46 19 44 19H36Q34 19 34 17Z"/>
      <path d="M36 59H44M18 29Q13 36 18 43M12 25Q5 36 12 47M62 29Q67 36 62 43M68 25Q75 36 68 47"/>
    </g>
  `],
  train: ['#C9EAF5', `
    <path d="M32 53 19 65M48 53 61 65M25 60H55M29 64H51"/>
    <path fill="#506E82" d="M23 48H57L52 55H28Z"/>
    <path fill="#FFF9E8" d="M20 29Q20 13 40 13T60 29V44Q60 51 53 51H27Q20 51 20 44Z"/>
    <path fill="#E76B59" d="M20 34 40 39 60 34V44Q60 51 53 51H27Q20 51 20 44Z"/>
    <path fill="#78C9D9" d="M25 31Q25 23 30 23H50Q55 23 55 31L40 34Z"/>
    <path d="M40 23V34M37 18H43" stroke-width="2.2"/>
    <circle cx="29" cy="43" r="3.1" fill="#FFF2AF" stroke-width="2"/>
    <circle cx="51" cy="43" r="3.1" fill="#FFF2AF" stroke-width="2"/>
  `],
  wallet: ['#D2F1D8', `
    <path fill="#AC603D" d="M14 32Q14 28 19 27L54 20Q59 19 59 24V50H14Z"/>
    <g transform="rotate(-19 40 32)">
      <rect x="24" y="20" width="34" height="21" rx="2" fill="#5DC393"/>
      <path fill="#CEFAAF" stroke-width="1.8" d="M28 28Q32 28 32 24H50Q50 28 54 28V36H28Z"/>
      <circle cx="41" cy="31" r="4.5" fill="#5DC393" stroke-width="1.8"/>
    </g>
    <path fill="#EB9B50" d="M14 31Q14 35 20 35H59Q64 35 64 40V56Q64 61 59 61H20Q14 61 14 55Z"/>
    <path fill="#FFCB74" d="M66 42H53A6 6 0 0 0 53 54H66Z"/>
    <circle cx="54" cy="48" r="2" fill="#213B42" stroke="none"/>
    <path d="M20 41V54" stroke="#FFCE7D" stroke-dasharray="2 4" stroke-width="2"/>
  `],
  identity: ['#FFE1CA', `
    <rect x="12" y="21" width="56" height="40" rx="6" fill="#FFFCED"/>
    <path fill="#50B6BB" d="M12 32V27Q12 21 18 21H62Q68 21 68 27V32Z"/>
    <rect x="35" y="13" width="10" height="14" rx="3" fill="#FFD36E" stroke-width="2.2"/>
    <circle cx="40" cy="18" r="1.5" fill="#213B42" stroke="none"/>
    <path fill="#7DA9DD" d="M19 55Q19 47 28 47T37 55Z" stroke-width="2.1"/>
    <circle cx="28" cy="42" r="5.5" fill="#F3B078" stroke-width="2.1"/>
    <path d="M44 41H60M44 47H56M44 53H51" stroke-width="2.2"/>
  `],
};

export function avatar(type) {
  const [background, drawing] = Object.hasOwn(portraits, type) ? portraits[type] : portraits.community;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
    <circle cx="40" cy="40" r="40" fill="${background}"/>
    <ellipse cx="40" cy="63" rx="21" ry="3.5" fill="#203F44" opacity=".10"/>
    <g fill="none" stroke="#213B42" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${drawing}</g>
  </svg>`;
}
