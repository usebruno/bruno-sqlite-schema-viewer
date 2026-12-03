const RELEASE_TAG = /^v(\d+)\.(\d+)\.(\d+)$/;

export const isVersionId = (id) => id === 'main' || RELEASE_TAG.test(id);

const rank = (id) => (id === 'main' ? [Infinity, 0, 0] : id.match(RELEASE_TAG).slice(1).map(Number));

export const compareVersionsDesc = (a, b) => {
  const [x, y] = [rank(a), rank(b)];
  return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
};
