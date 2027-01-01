import { randomUUID } from 'node:crypto';

export const normalizePhone = (value) => {
  const phone = String(value ?? '').replace(/[\s-]/g, '').replace(/^\+?251/, '0');
  return /^0[79]\d{8}$/.test(phone) ? phone : null;
};

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

const fail = (message) => Object.assign(new Error(message), { status: 400, expose: true });

export function parseOrder(body = {}) {
  const order = {
    name: text(body.name, 100),
    phone: normalizePhone(body.phone),
    email: text(body.email, 120) || null,
    method: body.method,
    address: text(body.address, 250) || null,
    note: text(body.note, 500) || null,
    items: Array.isArray(body.items) ? body.items : [],
    areaId: Number(body.areaId) || null,
    branchId: Number(body.branchId) || null,
  };

  if (!order.name) throw fail('Enter your name');
  if (!order.phone) throw fail('Enter a phone number like 09XXXXXXXX');
  if (order.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(order.email)) throw fail('Check your email');
  if (!['delivery', 'pickup'].includes(order.method)) throw fail('Choose delivery or pickup');
  if (order.method === 'delivery' && !order.areaId) throw fail('Choose a delivery area');
  if (order.method === 'delivery' && !order.address) throw fail('Enter your delivery address');
  if (order.method === 'pickup' && !order.branchId) throw fail('Choose a pickup branch');

  const valid = (i) =>
    Number.isInteger(i?.variantId) && Number.isInteger(i.quantity) && i.quantity > 0 && i.quantity < 100;
  if (!order.items.length || order.items.length > 50 || !order.items.every(valid)) {
    throw fail('Your cart is not valid');
  }
  order.items = order.items.map(({ variantId, quantity }) => ({ variantId, quantity }));
  return order;
}

export function createCheckout({ db, chapa, clientUrl }) {
  const findOrder = async (txRef) => {
    const { data, error } = await db
      .from('orders')
      .select('status, total')
      .eq('tx_ref', txRef)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  };

  return {
    async start(body, userId) {
      const order = parseOrder(body);
      const txRef = `mrf-${randomUUID()}`;

      const { data: total, error } = await db.rpc('create_order', {
        p: { ...order, txRef, userId },
      });
      if (error) {
        if (error.code === 'P0001') throw fail(error.message);
        throw new Error(error.message);
      }

      const [first, ...rest] = order.name.split(/\s+/);
      try {
        const checkoutUrl = await chapa.initialize({
          amount: Number(total).toFixed(2),
          currency: 'ETB',
          tx_ref: txRef,
          first_name: first,
          last_name: rest.join(' ') || first,
          phone_number: order.phone,
          ...(order.email && { email: order.email }),
          return_url: `${clientUrl}/payment/${txRef}`,
        });
        return { checkoutUrl, txRef };
      } catch (err) {
        await db.from('orders').update({ status: 'cancelled' }).eq('tx_ref', txRef);
        throw err;
      }
    },

    async confirm(txRef) {
      const order = await findOrder(txRef);
      if (!order || order.status !== 'pending') return order;

      const payment = await chapa.verify(txRef);
      if (payment?.status !== 'success' || payment.tx_ref !== txRef) return order;

      const { data: status, error } = await db.rpc('mark_paid', {
        p_tx_ref: txRef,
        p_amount: Number(payment.amount),
        p_currency: payment.currency,
      });
      if (error) throw new Error(error.message);
      return { ...order, status };
    },
  };
}