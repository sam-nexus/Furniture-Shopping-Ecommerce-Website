// DRAFT TEXT: complete the [brackets] and have this checked before launch.
const pages = {
  privacy: ['Privacy policy', [
    ['What we collect', 'Your name, phone number, delivery location, order details and, if you give it, your email.'],
    ['Why we use it', 'To process and deliver your order, answer your messages and manage your account.'],
    ['Who receives it', 'Our payment provider (Chapa), our hosting providers and delivery staff, only as needed.'],
    ['Your choices', 'To see, correct or delete your information, contact us at [email].'],
  ]],
  terms: ['Terms of sale', [
    ['Orders', 'An order is confirmed once payment is verified. Prices are in Ethiopian Birr.'],
    ['Availability', 'If an item is unavailable after payment, we will contact you to replace it or refund you.'],
    ['Products', 'Colours may look slightly different on your screen.'],
    ['Business details', '[Registered business name, TIN and address]'],
  ]],
  returns: ['Shipping and returns', [
    ['Delivery', 'Fees are shown at checkout for each area. Expected delivery time: [number of days].'],
    ['Pickup', 'You can collect your order from a branch at no charge.'],
    ['Returns', '[Number of days to return, item condition, and who pays for transport]'],
    ['Refunds', '[How and when refunds are paid]'],
  ]],
};

export default function Policy({ type }) {
  const [title, sections] = pages[type];
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-4xl font-bold">{title}</h1>
      {sections.map(([heading, text]) => (
        <section key={heading} className="mt-6">
          <h2 className="text-xl font-bold">{heading}</h2>
          <p className="mt-2 leading-7 text-muted">{text}</p>
        </section>
      ))}
    </main>
  );
}