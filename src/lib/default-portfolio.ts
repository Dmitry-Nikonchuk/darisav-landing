export const defaultPortfolio = Array.from({ length: 14 }, (_, index) => ({
  image: `/images/works-${String(index + 1).padStart(2, "0")}.jpg`,
  alt: `Фото работы мастера ${index + 1}`,
  caption: "",
}));
