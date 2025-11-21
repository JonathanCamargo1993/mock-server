const { randomUUID } = require('crypto');

let payments = [];

module.exports = [
  {
    id: 'create-payment',
    url: '/init-payment',
    method: 'POST',
    variants: [
      {
        id: 'default',
        type: 'middleware',
        options: {
          middleware: (req, res) => {
            const body = req.body;
            if (!body || typeof body !== 'object') {
              return res.status(400).json({ error: 'Invalid JSON body' });
            }

            const { money, payment_method, product_id, payment_id } = body;
            if (!money || typeof money !== 'object') {
              return res.status(400).json({ error: 'Missing or invalid `money` object' });
            }

            const { amount, currency } = money;
            if (typeof amount !== 'number' || !Number.isFinite(amount)) {
              return res.status(400).json({ error: '`money.amount` must be a number' });
            }
            if (!currency || typeof currency !== 'string') {
              return res.status(400).json({ error: '`money.currency` must be a string' });
            }

            if (!payment_method || typeof payment_method !== 'string') {
              return res.status(400).json({ error: '`payment_method` must be a string' });
            }
            if (!product_id || typeof product_id !== 'string') {
              return res.status(400).json({ error: '`product_id` must be a string' });
            }

            const tx_id = randomUUID();
            const payment = { tx_id, status: 'processed', money, payment_method, product_id, payment_id }; 
            payments.push(payment);
            return res.status(201).json(payment);
          }
        }
      }
    ]
  },
  {
    id: 'get-payment',
    url: '/list-payment/:tx_id',
    method: 'GET',
    variants: [
      {
        id: 'default',
        type: 'middleware',
        options: {
          middleware: (req, res) => {
            const { tx_id } = req.params;
            
            const payment = payments.find(p => p.tx_id === tx_id);
            
            if (!payment) {
              return res.status(404).json({ error: 'Payment not found' });
            }
            
            return res.status(200).json(payment);
          }
        }
      }
    ]
  }
];
