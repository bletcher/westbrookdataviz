import config from "./config.js";

const { externalLinks } = config;

// The projects on the home page, in display order. `image` is a path under src/.
const cases = [
  {
    title: "Musical events listing",
    category: "music",
    image: "data/events.webp",
    imageStyle: "contain",
    color: "#dba74d",
    description: "Continuously updated listing of musical events in the Pioneer Valley (MA, VT), NYC and Boston.",
    url: externalLinks.events
  },
  {
    title: "Song library and set list creator",
    category: "music",
    image: "data/drums_image.webp",
    imageStyle: "contain",
    color: "#c9caf6",
    description: "A tool to create song libraries and set lists, especially for drum set players.",
    url: externalLinks.setListDrums
  },
  {
    title: "Halloween in Montague, MA",
    category: "dataStory",
    image: "data/montague-halloween.webp",
    imageStyle: "contain",
    color: "#a1abd3",
    description: "Explore trends in Halloween activity in Montague, MA.",
    url: externalLinks.montaguaHalloween,
    updated: "2026-11-01"
  },
  {
    title: "Water physics",
    category: "dataExplorer",
    image: "data/water-physics3.webp",
    imageStyle: "cover",
    color: "#7ea9c4",
    description: "Interactive tool to explore the physics of water surfaces — ripples, obstacles and shoaling waves.",
    url: externalLinks.waterPhysics,
    updated: "2026-08-04"
  },
  {
    title: "Measuring stream flow",
    category: "dataStory",
    image: "data/streamFlow_image.webp",
    imageStyle: "cover",
    color: "#94acdb",
    description: "An interactive observable notebook to explore how stream flow is measured.",
    url: externalLinks.streamFlow
  },
  {
    title: "Trout Growth Explorer",
    category: "dataExplorer",
    image: "data/troutGrowth2_image.webp",
    imageStyle: "cover",
    color: "#e2b555",
    description: "An interactive observable notebook to explore how trout growth varies with temperature and stream flow.",
    url: externalLinks.troutGrowth
  },
  {
    title: "Fish tagging data stories",
    category: "dataStory",
    image: "data/pitStories2_image.webp",
    imageStyle: "cover",
    color: "#90a3b2",
    description: "Data stories and explorers for fish tagging data from two study areas.",
    url: externalLinks.pitStories
  },
  {
    title: "Time series explorer",
    category: "dataExplorer",
    image: "data/tse_image.webp",
    imageStyle: "contain",
    color: "#85b9af",
    description: "An interactive application to explore time series data with flexible start and end times for data chunks.",
    url: externalLinks.tse
  },
  {
    title: "Day length",
    category: "dataExplorer",
    image: "data/dayLength_image.webp",
    imageStyle: "contain",
    color: "#d99068",
    description: "An interactive observable notebook to explore how day length varies with latitude and day of year.",
    url: externalLinks.dayLength
  },
  {
    title: "Polyrhythms",
    category: "music",
    image: "data/polyrhythm_image.webp",
    imageStyle: "cover",
    color: "#e5b255",
    description: "An interactive observable notebook to explore how polyrhythms sound and look.",
    url: externalLinks.polyrhythm
  },
  {
    title: "PIT Data Explorer - DEV VERSION",
    category: "dataExplorer",
    image: "data/PIT_card_image.webp",
    imageStyle: "contain",
    color: "#ccbb95",
    description: "An interactive application to explore tag data from a long-term study in western MA.",
    url: externalLinks.pitData
  }
];

// Hero selection: the case with the latest `updated` date (YYYY-MM-DD) is
// promoted automatically. Set `featured: true` on a case to pin it instead.
// `kicker` defaults to "Newest"; set it on a case to override the label.
function pickFeatured(cases) {
  const pinned = cases.find((d) => d.featured);
  if (pinned) return pinned;
  const dated = cases.filter((d) => d.updated);
  if (!dated.length) return cases[0];
  return dated.reduce((a, b) => (b.updated > a.updated ? b : a));
}

// One case is promoted into the hero; the rest fill the filterable grid below.
const featured = pickFeatured(cases);

export default {
  featured,
  grid: cases.filter((d) => d !== featured)
};
