<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $products = [
            [
                'name' => 'Mechanical Keyboard TKL',
                'price' => 850000,
                'description' => 'Tenkeyless mechanical keyboard with hot-swappable tactile switches and white LED backlight.',
                'image_url' => 'https://images.unsplash.com/photo-1520092352425-9699926a9b0b?auto=format&fit=crop&w=800&q=80',
                'category' => 'Electronics',
                'stock' => 15,
            ],
            [
                'name' => 'Wireless Ergonomic Mouse',
                'price' => 425000,
                'description' => 'Dual-mode 2.4GHz and Bluetooth ergonomic mouse with silent clicks and adjustable DPI.',
                'image_url' => '/images/mouse.jpg',
                'category' => 'Electronics',
                'stock' => 2,
            ],
            [
                'name' => 'USB-C Multiport Hub 7-in-1',
                'price' => 315000,
                'description' => 'Aluminum USB-C hub featuring 4K HDMI, 100W Power Delivery, SD card reader, and USB 3.0 ports.',
                'image_url' => 'https://images.unsplash.com/photo-1760376789478-c1023d2dc007?auto=format&fit=crop&w=800&q=80',
                'category' => 'Electronics',
                'stock' => 24,
            ],
            [
                'name' => 'Oversized Heavyweight T-Shirt',
                'price' => 149000,
                'description' => '240gsm combed cotton oversized t-shirt with a structured collar and relaxed everyday fit.',
                'image_url' => '/images/tshirt.jpg',
                'category' => 'Apparel',
                'stock' => 40,
            ],
            [
                'name' => 'Minimalist Zip Hoodie',
                'price' => 329000,
                'description' => 'Soft fleece-lined zip hoodie with matte metal zipper and deep front pockets.',
                'image_url' => 'https://images.unsplash.com/photo-1619183036291-4dbe7854a859?auto=format&fit=crop&w=800&q=80',
                'category' => 'Apparel',
                'stock' => 12,
            ],
            [
                'name' => 'Water-Repellent Windbreaker',
                'price' => 475000,
                'description' => 'Lightweight ripstop windbreaker with DWR coating, adjustable hood, and packable pocket.',
                'image_url' => 'https://images.unsplash.com/photo-1504697632343-d49b567d6a75?auto=format&fit=crop&w=800&q=80',
                'category' => 'Apparel',
                'stock' => 3,
            ],
            [
                'name' => 'Canvas Laptop Backpack 15 Inch',
                'price' => 385000,
                'description' => 'Durable waxed canvas backpack with padded 15-inch laptop compartment and bottle sleeves.',
                'image_url' => 'https://images.unsplash.com/photo-1568247067952-eab2ce84a349?auto=format&fit=crop&w=800&q=80',
                'category' => 'Accessories',
                'stock' => 18,
            ],
            [
                'name' => 'Insulated Stainless Tumbler 500ml',
                'price' => 175000,
                'description' => 'Double-wall vacuum insulated tumbler that keeps drinks cold for 12 hours or hot for 6 hours.',
                'image_url' => '/images/tumbler.jpg',
                'category' => 'Accessories',
                'stock' => 30,
            ],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
