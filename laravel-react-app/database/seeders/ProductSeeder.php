<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Inventory;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Sample products with one inventory row each. A few are at or below
     * their reorder level, one is out of stock and one is inactive, so the
     * low-stock and status screens have something to show.
     */
    public function run(): void
    {
        $products = [
            'Electronics' => [
                ['Wireless Mouse', '2.4 GHz optical mouse with USB receiver', 499.00, 45, 10, Product::STATUS_ACTIVE],
                ['Mechanical Keyboard', 'Full-size keyboard with blue switches', 1899.00, 8, 10, Product::STATUS_ACTIVE],
                ['USB-C Charging Cable 1m', 'Braided fast-charging cable', 199.00, 120, 20, Product::STATUS_ACTIVE],
                ['Bluetooth Earbuds', 'True wireless earbuds with charging case', 1299.00, 0, 5, Product::STATUS_ACTIVE],
                ['Over-ear Headphones', 'Wired headphones with padded ear cups', 899.00, 35, 10, Product::STATUS_ACTIVE],
                ['USB Flash Drive 64GB', 'Retractable USB 3.0 flash drive', 349.00, 80, 20, Product::STATUS_ACTIVE],
                ['HD Webcam 1080p', 'USB webcam with built-in microphone and monitor clip', 1199.00, 22, 5, Product::STATUS_ACTIVE],
                ['Portable Bluetooth Speaker', 'Compact wireless speaker with 10-hour battery', 1499.00, 18, 5, Product::STATUS_ACTIVE],
            ],
            'Home & Kitchen' => [
                ['Stainless Steel Tumbler 500ml', 'Double-wall insulated tumbler', 349.00, 60, 15, Product::STATUS_ACTIVE],
                ['Ceramic Coffee Mug', '350ml glazed ceramic mug', 149.00, 12, 15, Product::STATUS_ACTIVE],
                ['Non-stick Frying Pan 24cm', 'Aluminium pan with heat-resistant handle', 799.00, 25, 5, Product::STATUS_ACTIVE],
                ['Electric Kettle 1.7L', 'Stainless steel cordless kettle with auto shut-off', 1099.00, 20, 5, Product::STATUS_ACTIVE],
                ['Wooden Cutting Board', 'Solid wood board with handle', 399.00, 30, 8, Product::STATUS_ACTIVE],
                ['Chef\'s Knife 8in', 'Stainless steel blade with riveted handle', 699.00, 15, 5, Product::STATUS_ACTIVE],
                ['Stainless Steel Water Bottle 750ml', 'Leak-proof bottle with loop cap', 449.00, 50, 10, Product::STATUS_ACTIVE],
            ],
            'School & Office' => [
                ['Spiral Notebook A5', '80 ruled leaves', 59.00, 200, 30, Product::STATUS_ACTIVE],
                ['Gel Pen Set (10 pcs)', '0.5mm assorted colors', 129.00, 5, 20, Product::STATUS_ACTIVE],
                ['Desk Organizer', 'Five-compartment mesh organizer', 279.00, 30, 10, Product::STATUS_ACTIVE],
                ['Scientific Calculator', '240-function calculator for school and exams', 599.00, 40, 10, Product::STATUS_ACTIVE],
                ['Highlighter Set (4 colors)', 'Chisel-tip fluorescent highlighters', 99.00, 90, 20, Product::STATUS_ACTIVE],
            ],
            'Apparel' => [
                ['Cotton T-Shirt (Plain White)', 'Unisex round-neck shirt, 100% cotton', 249.00, 75, 15, Product::STATUS_ACTIVE],
                ['Canvas Tote Bag', 'Heavy-duty canvas bag with inner pocket', 199.00, 40, 10, Product::STATUS_ACTIVE],
                ['Baseball Cap', 'Adjustable cap, discontinued design', 229.00, 20, 10, Product::STATUS_INACTIVE],
                ['Everyday Backpack 20L', 'Water-resistant backpack with padded straps', 1299.00, 25, 5, Product::STATUS_ACTIVE],
                ['Low-top Sneakers', 'White leather sneakers with gum rubber sole', 2499.00, 12, 5, Product::STATUS_ACTIVE],
                ['Folding Umbrella', 'Compact umbrella with carry sleeve', 299.00, 45, 10, Product::STATUS_ACTIVE],
                ['Analog Wristwatch', 'Stainless steel case with leather strap', 1799.00, 10, 3, Product::STATUS_ACTIVE],
            ],
        ];

        foreach ($products as $categoryName => $rows) {
            $category = Category::where('category_name', $categoryName)->firstOrFail();

            foreach ($rows as [$name, $description, $price, $quantity, $reorderLevel, $status]) {
                $product = Product::firstOrCreate(
                    ['product_name' => $name],
                    [
                        'category_id' => $category->category_id,
                        'description' => $description,
                        'price' => $price,
                        'available_quantity' => $quantity,
                        'reorder_level' => $reorderLevel,
                        'status' => $status,
                    ],
                );

                Inventory::firstOrCreate(
                    ['product_id' => $product->product_id],
                    ['quantity_in_stock' => $product->available_quantity, 'last_stock_update' => now()],
                );
            }
        }
    }
}
