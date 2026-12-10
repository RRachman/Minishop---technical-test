<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_filter_and_search_products(): void
    {
        Product::create([
            'name' => 'Mechanical Keyboard TKL',
            'price' => 850000,
            'category' => 'Electronics',
            'stock' => 10,
        ]);

        Product::create([
            'name' => 'Minimalist Zip Hoodie',
            'price' => 329000,
            'category' => 'Apparel',
            'stock' => 5,
        ]);

        $this->getJson('/api/products')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->getJson('/api/products?search=keyboard')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Mechanical Keyboard TKL');

        $this->getJson('/api/products?category=Apparel')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Minimalist Zip Hoodie');
    }

    public function test_can_create_show_update_and_delete_product(): void
    {
        $createResponse = $this->postJson('/api/products', [
            'name' => 'Stainless Tumbler',
            'price' => 175000,
            'description' => 'Insulated tumbler 500ml',
            'image_url' => 'https://placehold.co/600x400?text=Tumbler',
            'category' => 'Accessories',
            'stock' => 20,
        ]);

        $createResponse->assertCreated()
            ->assertJsonPath('data.name', 'Stainless Tumbler')
            ->assertJsonPath('data.price', 175000);

        $productId = $createResponse->json('data.id');

        $this->getJson("/api/products/{$productId}")
            ->assertOk()
            ->assertJsonPath('data.id', $productId);

        $this->putJson("/api/products/{$productId}", [
            'name' => 'Stainless Tumbler Pro',
            'price' => 195000,
            'description' => 'Updated description',
            'image_url' => 'https://placehold.co/600x400?text=Tumbler+Pro',
            'category' => 'Accessories',
            'stock' => 15,
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Stainless Tumbler Pro')
            ->assertJsonPath('data.stock', 15);

        $this->deleteJson("/api/products/{$productId}")
            ->assertOk();

        $this->assertDatabaseMissing('products', ['id' => $productId]);
    }

    public function test_cannot_delete_product_with_order_history(): void
    {
        $product = Product::create([
            'name' => 'Wireless Mouse',
            'price' => 425000,
            'category' => 'Electronics',
            'stock' => 2,
        ]);

        $order = Order::create([
            'order_number' => 'ORD-20261209-0001',
            'customer_name' => 'Guest',
            'total_amount' => 425000,
            'status' => 'completed',
        ]);

        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'price' => $product->price,
            'quantity' => 1,
            'subtotal' => 425000,
        ]);

        $this->deleteJson("/api/products/{$product->id}")
            ->assertStatus(422)
            ->assertJsonStructure(['message']);

        $this->assertDatabaseHas('products', ['id' => $product->id]);
    }
}
