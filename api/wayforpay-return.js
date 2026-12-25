// api/wayforpay-return.js
// WayForPay sends the buyer back to returnUrl with a POST request, which a static
// page cannot answer (blank screen). This function accepts POST (or GET) and
// redirects the buyer to the normal catalogue page, which shows the thank-you banner.
module.exports = (req, res) => {
  const lang = (req.query && req.query.lang) === 'en' ? 'en' : 'ua';
  const target = lang === 'en' ? '/the-brand/en?order=success' : '/the-brand?order=success';
  res.statusCode = 303;
  res.setHeader('Location', target);
  res.end();
};
