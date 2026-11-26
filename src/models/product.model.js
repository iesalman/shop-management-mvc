import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    photo: {
      type: [String],
      default: ["/images/default-product.svg"],
    },
    category: {
      categoryID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: [true, "Category ID is required"],
      },
      categoryName: {
        type: String,
        required: [true, "Category name is required"],
        trim: true,
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual("primaryPhoto").get(function () {
  if (Array.isArray(this.photo) && this.photo.length > 0) {
    return this.photo[0];
  }
  if (typeof this.photo === "string" && this.photo) {
    return this.photo;
  }
  return "/images/default-product.svg";
});

const Product = mongoose.model("Product", productSchema);
export default Product;

