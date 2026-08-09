import type { Game } from '../types/game'

// ponytail: Steam's store API is region-blocked here, so this is a curated static catalog of popular
// paid games. Images come from Steam's public CDN (verified reachable). Swap for a live API
// (RAWG key, Steam appdetails where allowed) when one is reachable from your region.
const BASE = 1_000_000_000

interface Entry { appid: number; title: string; genre: string; year: number; description: string }

const ENTRIES: Entry[] = [
  { appid: 1245620, title: 'Elden Ring', genre: 'RPG', year: 2022, description: 'A vast dark-fantasy world of death, rebirth, and power.' },
  { appid: 1086940, title: "Baldur's Gate 3", genre: 'RPG', year: 2023, description: 'The acclaimed D&D RPG of heists, companions, and consequences.' },
  { appid: 1091500, title: 'Cyberpunk 2077', genre: 'RPG', year: 2020, description: 'A neon-noir open world in Night City.' },
  { appid: 1174180, title: 'Red Dead Redemption 2', genre: 'Action', year: 2019, description: "An outlaw saga across the dying American frontier." },
  { appid: 292030, title: 'The Witcher 3: Wild Hunt', genre: 'RPG', year: 2015, description: "Monster hunter Geralt's award-winning open-world epic." },
  { appid: 271590, title: 'Grand Theft Auto V', genre: 'Action', year: 2015, description: 'The Los Santos crime sandbox with a sprawling story.' },
  { appid: 814380, title: 'Sekiro: Shadows Die Twice', genre: 'Action', year: 2019, description: "A shinobi's relentless sword duel against a brutal world." },
  { appid: 1593500, title: 'God of War', genre: 'Action', year: 2022, description: 'Kratos and Atreus journey through the Norse wilds.' },
  { appid: 1151640, title: 'Horizon Zero Dawn', genre: 'Action', year: 2020, description: 'Hunt machine beasts in a lush post-apocalypse.' },
  { appid: 1145360, title: 'Hades', genre: 'Action', year: 2020, description: 'A rogue-like sprint through the underworld.' },
  { appid: 367520, title: 'Hollow Knight', genre: 'Adventure', year: 2017, description: 'A hand-drawn bug kingdom of swords and secrets.' },
  { appid: 504230, title: 'Celeste', genre: 'Adventure', year: 2018, description: 'A mountain climb about precision platforming and anxiety.' },
  { appid: 413150, title: 'Stardew Valley', genre: 'Simulation', year: 2016, description: 'Build a farm, befriend a valley, live the quiet life.' },
  { appid: 105600, title: 'Terraria', genre: 'Adventure', year: 2011, description: 'Dig, build, fight — an endless 2D sandbox.' },
  { appid: 1551360, title: 'Forza Horizon 5', genre: 'Racing', year: 2021, description: 'Open-road racing through a living Mexico.' },
  { appid: 2195250, title: 'EA Sports FC 24', genre: 'Sports', year: 2023, description: "The world's game, rebuilt with authentic football." },
  { appid: 2338770, title: 'NBA 2K24', genre: 'Sports', year: 2023, description: 'Hoops, MyCareer, and city courts.' },
  { appid: 2208920, title: "Assassin's Creed Valhalla", genre: 'Action', year: 2020, description: 'A Viking raid across dark-age England.' },
  { appid: 812140, title: "Assassin's Creed Odyssey", genre: 'RPG', year: 2018, description: 'Ancient Greece from the deck of your own ship.' },
  { appid: 2369390, title: 'Far Cry 6', genre: 'Shooter', year: 2021, description: 'Guerrilla warfare on a tropical island dictatorship.' },
  { appid: 359550, title: 'Tom Clancy\u2019s Rainbow Six Siege', genre: 'Shooter', year: 2015, description: 'Tactical 5v5 breach-and-clear.' },
  { appid: 1938090, title: 'Call of Duty: Modern Warfare III', genre: 'Shooter', year: 2023, description: 'Blockbuster FPS campaign and multiplayer.' },
  { appid: 252490, title: 'Rust', genre: 'Survival', year: 2018, description: 'A hostile sandbox where everyone has a hatchet.' },
  { appid: 346110, title: 'ARK: Survival Evolved', genre: 'Survival', year: 2017, description: 'Tame dinosaurs on a brutal island.' },
  { appid: 108600, title: 'Project Zomboid', genre: 'Survival', year: 2013, description: 'The zombie survival simulator that never stops.' },
  { appid: 294100, title: 'RimWorld', genre: 'Simulation', year: 2018, description: 'A colony sim where your settlers write the story.' },
  { appid: 427520, title: 'Factorio', genre: 'Simulation', year: 2020, description: 'Automate a factory until the biters are a footnote.' },
  { appid: 526870, title: 'Satisfactory', genre: 'Simulation', year: 2024, description: 'First-person factory building in a lush alien world.' },
  { appid: 1426210, title: 'It Takes Two', genre: 'Adventure', year: 2021, description: 'A co-op-only journey through a broken marriage.' },
  { appid: 1222700, title: 'A Way Out', genre: 'Adventure', year: 2018, description: 'Split-screen prison break, co-op required.' },
  { appid: 268910, title: 'Cuphead', genre: 'Adventure', year: 2017, description: 'A 1930s cartoon run-and-gun boss marathon.' },
  { appid: 1332010, title: 'Stray', genre: 'Adventure', year: 2022, description: 'A stray cat navigates a walled cyber-city.' },
  { appid: 1190460, title: 'Death Stranding', genre: 'Action', year: 2020, description: 'Carry the last hope across a fractured America.' },
  { appid: 524220, title: 'NieR: Automata', genre: 'RPG', year: 2017, description: 'Androids vs machines in a gorgeous apocalypse.' },
  { appid: 1687950, title: 'Persona 5 Royal', genre: 'RPG', year: 2022, description: 'A Tokyo school year of heists and hearts.' },
  { appid: 1446780, title: 'Monster Hunter Rise', genre: 'Action', year: 2022, description: "Hunt colossal beasts with a wirebug's grace." },
  { appid: 2050650, title: 'Resident Evil 4', genre: 'Action', year: 2023, description: 'The survival-horror classic, faithfully rebuilt.' },
  { appid: 2344520, title: 'Diablo IV', genre: 'RPG', year: 2023, description: "A gothic open-world loot hunt through Sanctuary." },
  { appid: 1716740, title: 'Starfield', genre: 'RPG', year: 2023, description: "Bethesda's thousand-planet space RPG." },
  { appid: 489830, title: 'The Elder Scrolls V: Skyrim', genre: 'RPG', year: 2016, description: "The Dragonborn's northern epic." },
  { appid: 377160, title: 'Fallout 4', genre: 'RPG', year: 2015, description: 'Rebuild the Commonwealth from the vault to the wasteland.' },
  { appid: 1888930, title: 'The Last of Us Part I', genre: 'Action', year: 2023, description: 'A harrowing journey across a fungal apocalypse.' },
  { appid: 1817070, title: "Marvel's Spider-Man Remastered", genre: 'Action', year: 2022, description: 'Web-swing through New York as Spider-Man.' },
  { appid: 990080, title: 'Hogwarts Legacy', genre: 'RPG', year: 2023, description: 'An open-world year at Hogwarts.' },
  { appid: 218620, title: 'PAYDAY 2', genre: 'Shooter', year: 2013, description: 'Heists, masks, and endless crime waves.' },
  { appid: 289070, title: 'Sid Meier\u2019s Civilization VI', genre: 'Strategy', year: 2016, description: 'Build an empire to stand the test of time.' },
  { appid: 1466860, title: 'Age of Empires IV', genre: 'Strategy', year: 2021, description: 'Real-time history across the Middle Ages.' },
  { appid: 2488620, title: 'F1 24', genre: 'Racing', year: 2024, description: 'Formula One careers, circuits, and spectacle.' },
  { appid: 107410, title: 'Arma 3', genre: 'Shooter', year: 2013, description: 'The ultimate military sandbox.' },
  { appid: 310950, title: 'Street Fighter V', genre: 'Fighting', year: 2016, description: 'Turn the street into a stage.' },
]

export const PAID_GAMES: Game[] = ENTRIES.map(({ appid, title, genre, year, description }) => ({
  id: BASE + appid,
  title,
  genre,
  platform: 'PC',
  releaseDate: String(year),
  thumbnail: `https://cdn.akamai.steamstatic.com/steam/apps/${appid}/library_600x900.jpg`,
  shortDescription: description,
  description,
  gameUrl: `https://store.steampowered.com/app/${appid}`,
  profileUrl: `https://store.steampowered.com/app/${appid}`,
}))
