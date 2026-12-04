function applyAppearance(page) {
  const { theme, showCovers } = getApp().globalData.appearance;
  const night = theme === "night-blue";
  const backgroundColor = night ? "#101a37" : "#eff8ff";

  page.setData({ theme, showCovers });
  wx.setNavigationBarColor({
    frontColor: night ? "#ffffff" : "#000000",
    backgroundColor,
  });
  wx.setBackgroundColor({ backgroundColor });
}

module.exports = { applyAppearance };
