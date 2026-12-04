const { games, examples } = require("./demo-data");

const regions = [
  { id: "all", name: "全区" },
  { id: "hk", name: "港版", flag: "/asset/front/hong_kong_flag.svg" },
  { id: "jp", name: "日版", flag: "/asset/front/japan_flag-trimmed.png" },
];

const priceRanges = [
  { id: "history", label: "历史史低" },
  { id: "week", label: "近7天最低" },
  { id: "month", label: "近30天最低" },
];

function lowestQuote(quotes = [], region) {
  return quotes.reduce((lowest, quote) => {
    if (region !== "all" && quote.region !== region) return lowest;
    return !lowest || Number(quote.amount) < Number(lowest.amount) ? quote : lowest;
  }, null);
}

function gameSummary(game) {
  const { id, title, englishTitle, platform, quadrant } = game;
  return {
    id, title, englishTitle, platform,
    cover: "/asset/front/cover-" + quadrant + ".jpg",
  };
}

async function searchGames(query, region) {
  const keyword = query.trim().toLowerCase();
  return games.filter((game) => {
    const names = [game.title, game.englishTitle, ...game.aliases];
    return (region === "all" || lowestQuote(game.prices.history, region))
      && names.some((name) => name.toLowerCase().includes(keyword));
  }).map(gameSummary);
}

async function getGame(id, region) {
  const game = games.find((item) => item.id === id);
  if (!game) return null;

  const regionName = regions.find((item) => item.id === region).name;
  return {
    ...gameSummary(game),
    description: game.description || "暂无游戏资料",
    prices: priceRanges.map(({ id, label }) => {
      const quote = lowestQuote(game.prices[id], region);
      const area = quote && regions.find((item) => item.id === quote.region);
      return {
        id, label,
        quote: quote && { ...quote, regionName: area.name, flag: area.flag },
        emptyText: (region === "all" ? "" : regionName) + "暂无价格记录",
      };
    }),
  };
}

module.exports = { examples, regions, searchGames, getGame };
