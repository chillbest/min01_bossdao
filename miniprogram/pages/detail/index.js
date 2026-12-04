const { regions, getGame } = require("../../services/catalog");
const { applyAppearance } = require("../../services/appearance");

Page({
  data: {
    theme: "island-blue",
    showCovers: false,
    regions,
    regionIndex: 0,
    game: null,
    status: "loading",
  },

  onLoad(options) {
    this.gameId = options.id;
    const regionIndex = Math.max(regions.findIndex((region) => region.id === options.region), 0);
    this.setData({ regionIndex });
    this.loadGame();
  },

  onShow() {
    applyAppearance(this);
  },

  onUnload() {
    this.loadVersion += 1;
  },

  changeRegion(event) {
    this.setData({ regionIndex: Number(event.detail.value) });
    this.loadGame();
  },

  async loadGame() {
    const version = (this.loadVersion || 0) + 1;
    this.loadVersion = version;
    this.setData({ status: "loading" });
    try {
      const game = await getGame(this.gameId, regions[this.data.regionIndex].id);
      if (version !== this.loadVersion) return;
      this.setData({ game, status: game ? "ready" : "missing" });
    } catch (error) {
      if (version !== this.loadVersion) return;
      this.setData({ status: "error" });
    }
  },
});
