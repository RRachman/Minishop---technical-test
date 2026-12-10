<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\CheckoutService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

class OrderController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $orders = Order::query()
            ->select([
                'id',
                'order_number',
                'customer_name',
                'total_amount',
                'status',
                'created_at',
                'updated_at',
            ])
            ->with([
                'items:id,order_id,product_id,product_name,price,quantity,subtotal',
            ])
            ->withCount('items')
            ->latest('id')
            ->get();

        return OrderResource::collection($orders);
    }

    public function store(StoreOrderRequest $request, CheckoutService $checkoutService): JsonResponse
    {
        $order = $checkoutService->checkout(
            $request->validated('items'),
            $request->validated('customer_name')
        );

        return (new OrderResource($order))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function show(Order $order): OrderResource
    {
        $order->load([
            'items:id,order_id,product_id,product_name,price,quantity,subtotal',
        ]);

        return new OrderResource($order);
    }
}
