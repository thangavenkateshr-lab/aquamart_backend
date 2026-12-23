const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Auth',
      required: true
    },

    address: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Address',
      required: true
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Fish',
          required: true
        },
        quantity: {
          type: Number,
          required: true,
          default: 1,
          min: 1
        },
        price: {
          type: Number,
          required: true
        }
      }
    ],
    subtotal: {
      type: Number,
      required: true
    },
    shippingFee: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true
    },
    paymentMethod: {
      type: String,
      enum: {
        values: ['Cash on delivery', 'Online Payment'],
        message: 'Enter valid payment type'
      },
      required: true
    },
    paymentStatus: {
      type: String,
      enum: {
        values: ['Pending', 'Paid', 'Failed'],
        message: 'Enter valid payment status'
      },
      default: 'Pending'
    },
    orderStatus: {
      type: String,
      enum: {
        values: [
          'Order confirmed',
          'Out for delivery',
          'Delivered',
          'Cancelled'
        ],
        message: 'Enter valid order status'
      },
      default: 'Order confirmed'
    }
  },
  {
    timestamps: true
  }
);

const orderModel = mongoose.model('Order', orderSchema);

module.exports = orderModel;