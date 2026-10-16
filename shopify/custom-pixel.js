// Levelz checkout steps -> our own analytics (levelzenergy.co.uk/admin/).
//
// Paste this whole file into Shopify admin › Settings › Customer events ›
// Add custom pixel (name it "Levelz analytics"). Under "Customer privacy"
// choose "Not required" and "Data collected does not qualify as data sale",
// then Save and Connect.
//
// It sends only the checkout step, the checkout's ID, its total and our
// anonymous visit ID (added to the basket by the site), never contact or
// payment details.

const ENDPOINT = 'https://levelzenergy.co.uk/api/t/checkout';
const STEPS = [
  'checkout_started',
  'checkout_contact_info_submitted',
  'checkout_address_info_submitted',
  'checkout_shipping_info_submitted',
  'payment_info_submitted',
  'checkout_completed',
];

STEPS.forEach((name) => {
  analytics.subscribe(name, (event) => {
    const co = (event.data && event.data.checkout) || {};
    const attrs = co.attributes || [];
    const get = (k) => (attrs.find((a) => a.key === k) || {}).value || '';
    const amount = co.totalPrice && co.totalPrice.amount;
    fetch(ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        e: name,
        token: co.token || '',
        sid: get('_lz_sid'),
        vid: get('_lz_vid'),
        v: amount ? Math.round(parseFloat(amount) * 100) : 0,
      }),
    });
  });
});
