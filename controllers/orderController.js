const Order = require('../models/orderModel');
const Fish = require('../models/fishModel');
const Address = require('../models/addressModel');
const catchAsyncError = require('../middwares/catchAsyncError');
const ErrorHandler = require('../utils/ErrorHandler');


// Create New Order
exports.createOrder = catchAsyncError( async (req, res, next) => {
    const {address, items, paymentMethod} = req.body;
    if (!address) {
        return next(new ErrorHandler('Please enter an address', 400))
    }
    if (!items || items.length === 0) {
        return next(new ErrorHandler('Your order must contain at least one item', 400))
    }
    const addressExists = await Address.findOne({
      _id: address,
      user: req.user.id
    });
    if (!addressExists) {
        return next(new ErrorHandler('Address not found', 404));
    }
    let subtotal = 0;
    const orderItems = [];
    for (const item of items) {
      const fish = await Fish.findById(item.product);
      if (!fish) {
        return next(new ErrorHandler(`Fish not found: ${item.product}`, 404));
      }

      if (!fish.isAvailable || fish.isAvailable !== 'available') {
        return next(new ErrorHandler(`${fish.name} is currently unavailable`, 400));
      }
      const quantity = Number(item.quantity);
      if (!quantity || quantity < 1) {
        return next(new ErrorHandler(`Invalid quantity for ${fish.name}`, 400))
      }
      const itemTotal = fish.price * quantity;
      subtotal += itemTotal;
      orderItems.push({
        product: fish._id,
        quantity: quantity,
        price: fish.price
      });
    }
    const shippingFee = subtotal >= 500 ? 0 : 40;
    const totalAmount = subtotal + shippingFee;
    const order = await Order.create({
      user: req.user.id,
      address: address,
      items: orderItems,
      subtotal: subtotal,
      shippingFee: shippingFee,
      totalAmount: totalAmount,
      paymentMethod: paymentMethod
    });
    const createdOrder = await Order.findById(order._id)
      .populate('user', 'name email phoneNo')
      .populate('address')
      .populate('items.product', 'name price images category isVeg');

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order: createdOrder
    });
});


// Get Logged-in User Orders
exports.getMyOrders =catchAsyncError(async (req, res, next) => {
    const orders = await Order.find({
      user: req.user.id
    })
      .populate('address')
      .populate(
        'items.product',
        'name price images category'
      )
      .sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
});

//Get All Orders Admin - /admin/orders
exports.getAllOrders = catchAsyncError(async(req, res, next) => {
    const orders = await Order.find();
    if(orders.length == 0){
        return next(new ErrorHandler('Orders not found', 404));
    }
    res.status(200).json({
        success  :true,
        orders
    });
});

// Update Order Status - /admin/order/update
exports.updateOrderStatus = catchAsyncError(async (req, res, next) => {
    const { orderStatus } = req.body;

    if (!orderStatus) {
        return next(new ErrorHandler('Please provide order status', 400));
    }

    const allowedStatuses = [
        'Order confirmed',
        'Out for delivery',
        'Delivered',
        'Cancelled'
    ];

    if (!allowedStatuses.includes(orderStatus)) {
        return next(new ErrorHandler('Invalid order status', 400));
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
        return next(new ErrorHandler('Order not found', 404));
    }

    order.orderStatus = orderStatus;

    await order.save();

    const updatedOrder = await Order.findById(order._id)
        .populate('user', 'name email phoneNo')
        .populate('address')
        .populate(
            'items.product',
            'name price images category isVeg'
        );

    res.status(200).json({
        success: true,
        message: 'Order status updated successfully',
        order: updatedOrder
    });
});