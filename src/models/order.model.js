import mongoose from "mongoose";

const orderProductSchema = new mongoose.Schema(
  {
    productID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    quanttity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
      default: 1,
    },
    peicePrice: {
      type: Number,
      required: [true, "Piece price is required"],
      min: [0, "Piece price cannot be negative"],
    },
  },
  { _id: false }
);

// Virtual for quantity alias
orderProductSchema.virtual("quantity")
  .get(function () {
    return this.quanttity;
  })
  .set(function (v) {
    this.quanttity = v;
  });

// Virtual for piecePrice alias
orderProductSchema.virtual("piecePrice")
  .get(function () {
    return this.peicePrice;
  })
  .set(function (v) {
    this.peicePrice = v;
  });

const orderStatusHistorySchema = new mongoose.Schema(
  {
    statusName: {
      type: String,
      required: true,
      enum: ["Pending", "In Progress", "Completed", "Cancelled"],
      default: "Pending",
    },
    statusDateTime: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customer: {
      customerName: {
        type: String,
        required: [true, "Customer name is required"],
        trim: true,
      },
      customerPhone: {
        type: String,
        required: [true, "Customer phone is required"],
        trim: true,
      },
      customerAddress: {
        type: String,
        required: [true, "Customer address is required"],
        trim: true,
      },
    },
    products: {
      type: [orderProductSchema],
      required: [true, "Order must have at least one product"],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: "Order must contain at least one product",
      },
    },
    status: {
      type: [orderStatusHistorySchema],
      default: () => [{ statusName: "Pending", statusDateTime: new Date() }],
    },
    orderDateTime: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for current status
orderSchema.virtual("currentStatus").get(function () {
  if (Array.isArray(this.status) && this.status.length > 0) {
    return this.status[this.status.length - 1].statusName;
  }
  return "Pending";
});

// Virtual for total amount
orderSchema.virtual("totalAmount").get(function () {
  if (!Array.isArray(this.products)) return 0;
  return this.products.reduce((sum, item) => sum + (item.quanttity * item.peicePrice), 0);
});

const Order = mongoose.model("Order", orderSchema);
export default Order;

