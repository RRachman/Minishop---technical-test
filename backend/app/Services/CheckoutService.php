<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    /**
     * Process checkout inside a database transaction with row-level locking.
     *
     * @param  array<int, array{product_id: int, quantity: int}>  $items
     */
    public function checkout(array $items, ?string $customerName = null): Order
    {
        $aggregatedItems = $this->aggregateItems($items);

        return DB::transaction(function () use ($aggregatedItems, $customerName): Order {
            $productIds = array_keys($aggregatedItems);

            $products = Product::query()
                ->whereIn('id', $productIds)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $orderItemsData = [];
            $totalAmount = 0;

            foreach ($aggregatedItems as $productId => $quantity) {
                $product = $products->get($productId);

                if (! $product) {
                    throw ValidationException::withMessages([
                        'items' => ["Produk dengan ID {$productId} tidak ditemukan."],
                    ]);
                }

                if ($product->stock < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => [
                            "Stok {$product->name} tidak mencukupi (tersisa {$product->stock}).",
                        ],
                    ]);
                }

                $subtotal = $product->price * $quantity;
                $totalAmount += $subtotal;

                $orderItemsData[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'price' => $product->price,
                    'quantity' => $quantity,
                    'subtotal' => $subtotal,
                ];
            }

            $resolvedCustomerName = filled($customerName) ? trim($customerName) : 'Guest';

            $order = Order::create([
                'order_number' => $this->generateOrderNumber(),
                'customer_name' => $resolvedCustomerName,
                'total_amount' => $totalAmount,
                'status' => 'completed',
            ]);

            $order->items()->createMany($orderItemsData);

            foreach ($aggregatedItems as $productId => $quantity) {
                $products->get($productId)->decrement('stock', $quantity);
            }

            return $order->load('items');
        });
    }

    /**
     * Merge duplicate product entries so stock validation covers total requested quantity.
     *
     * @param  array<int, array{product_id: int, quantity: int}>  $items
     * @return array<int, int>
     */
    private function aggregateItems(array $items): array
    {
        $aggregated = [];

        foreach ($items as $item) {
            $productId = (int) $item['product_id'];
            $quantity = (int) $item['quantity'];

            $aggregated[$productId] = ($aggregated[$productId] ?? 0) + $quantity;
        }

        return $aggregated;
    }

    private function generateOrderNumber(): string
    {
        do {
            $orderNumber = sprintf(
                'ORD-%s-%s',
                now()->format('Ymd'),
                Str::upper(Str::random(4))
            );
        } while (Order::where('order_number', $orderNumber)->exists());

        return $orderNumber;
    }
}
