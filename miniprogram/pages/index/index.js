const { examples, regions, searchGames } = require("../../services/catalog");
const { applyAppearance } = require("../../services/appearance");

Page({
  data: {
    theme: "island-blue",
    showCovers: false,
    query: "",
    examples,
    regions,
    regionIndex: 0,
    games: [],
    selectedId: "",
    status: "loading",
  },

  onLoad() {
    this.search();
  },

  onShow() {
    applyAppearance(this);
  },

  onUnload() {
    clearTimeout(this.searchTimer);
    this.searchVersion += 1;
  },

  updateQuery(event) {
    this.setData({ query: event.detail.value });
    this.search(300);
  },

  selectExample(event) {
    this.setData({ query: event.currentTarget.dataset.word });
    this.search();
  },

  clearQuery() {
    this.setData({ query: "" });
    this.search();
  },

  changeRegion(event) {
    this.setData({ regionIndex: Number(event.detail.value) });
    this.search();
  },

  changeCovers(event) {
    getApp().globalData.appearance.showCovers = event.detail.value.includes("cover");
    applyAppearance(this);
  },

  toggleTheme() {
    const appearance = getApp().globalData.appearance;
    appearance.theme = appearance.theme === "island-blue" ? "night-blue" : "island-blue";
    applyAppearance(this);
  },

  search(delay = 0) {
    clearTimeout(this.searchTimer);
    const version = (this.searchVersion || 0) + 1;
    this.searchVersion = version;
    const { query, regionIndex } = this.data;
    this.setData({ status: "loading" });

    if (delay) {
      this.searchTimer = setTimeout(() => this.loadResults(query, regionIndex, version), delay);
    } else {
      this.loadResults(query, regionIndex, version);
    }
  },

  async loadResults(query, regionIndex, version) {
    try {
      const games = await searchGames(query, regions[regionIndex].id);
      if (version !== this.searchVersion) return;
      this.setData({ games, status: games.length ? "ready" : "empty" });
    } catch (error) {
      if (version !== this.searchVersion) return;
      this.setData({ status: "error" });
    }
  },

  retrySearch() {
    this.search();
  },

  openGame(event) {
    const { id } = event.currentTarget.dataset;
    const region = regions[this.data.regionIndex].id;
    wx.navigateTo({
      url: "/pages/detail/index?id=" + encodeURIComponent(id) + "&region=" + region,
      success: () => this.setData({ selectedId: id }),
      fail: () => wx.showToast({ title: "暂时无法打开详情", icon: "none" }),
    });
  },
});
